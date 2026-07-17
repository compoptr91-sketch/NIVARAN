# System Architecture & Technical Specification: NIVARAN

This document details the engineering design, directory layouts, database schemas, and external API integrations for **NIVARAN**.

---

## 1. System Topology

NIVARAN is structured as a decoupled monorepo containing a React frontend and an Express backend.

```mermaid
graph LR
    Client[React 19 + Vite] <-->|HTTPS + Cookies| Server[Express 5 + ESM]
    Server <-->|SQL + pgvector| Database[(Supabase Postgres)]
    Server -->|Upload Files| Storage[Supabase Storage]
    Server -->|OTP Emails| Resend[Resend API]
    Server -->|Parse & Embed| OpenAI[OpenAI API]
```

*   **Frontend Port**: `6001` (Vite dev server)
*   **Backend Port**: `7001` (Express server)

---

## 2. Directory Layouts

To avoid dependency circularity and keep imports clear, **barrel files (`index.ts` files that export other files) are prohibited** in both directories.

### 2.1. Backend Directory Layout
```
/backend
├── src/
│   ├── apps/
│   │   ├── auth/
│   │   │   ├── controllers/      # Plain names only (e.g. signup.ts, login.ts)
│   │   │   ├── dtos/             # Input schema validation (Zod)
│   │   │   ├── services/         # Core business logic
│   │   │   └── route.ts          # Mounts all auth handlers
│   │   ├── complaints/
│   │   │   ├── controllers/      # parse.ts, create.ts, search.ts, etc.
│   │   │   ├── dtos/             # complaints.dto.ts
│   │   │   ├── services/
│   │   │   └── route.ts
│   │   └── admin/
│   │       ├── controllers/      # users.ts, limits.ts
│   │       ├── dtos/
│   │       ├── services/
│   │       └── route.ts
│   ├── config/
│   │   └── env.ts                # Loads and exports strongly typed process.env configurations
│   ├── constants/
│   │   └── index.ts              # System-wide enum constants (roles, levels, categories)
│   ├── utils/
│   │   ├── hash.util.ts          # bcrypt utilities
│   │   └── token.util.ts         # JWT sign/verify
│   ├── db/
│   │   ├── schema/
│   │   │   ├── users.schema.ts
│   │   │   ├── complaints.schema.ts
│   │   │   ├── embeddings.schema.ts
│   │   │   └── otps.schema.ts
│   │   ├── migrations/           # Auto-generated SQL migrations
│   │   ├── dal/                  # Data access layer interfaces
│   │   └── client.ts             # Drizzle instance connection
│   └── app.ts                    # Application entry point
├── package.json
├── tsconfig.json
├── .env
└── .env.example
```

### 2.2. Frontend Directory Layout
```
/frontend
├── src/
│   ├── APIs/
│   │   ├── auth.api.ts           # API handlers calling /api/auth
│   │   ├── complaints.api.ts     # API handlers calling /api/complaints
│   │   └── admin.api.ts          # API handlers calling /api/admin
│   ├── constants/
│   │   └── endpoints.ts          # Endpoints, routing paths, role configurations
│   ├── context/
│   │   ├── AuthContext.tsx       # Auth status state
│   │   └── ThemeContext.tsx      # Dark/Light mode theme state
│   ├── utils/
│   ├── lib/
│   │   └── axios.ts              # Shared Axios instance (withCredentials: true)
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Signup.tsx
│   │   ├── Verify.tsx
│   │   ├── ForgotPassword.tsx
│   │   ├── Home.tsx              # Complaint submission forms
│   │   ├── Complaints.tsx        # Searchable table dashboard
│   │   ├── ComplaintDetail.tsx   # Details and review panels
│   │   ├── Profile.tsx
│   │   ├── Settings.tsx
│   │   └── Admin.tsx
│   ├── components/
│   │   ├── ui/                   # SearchBox, Sidebar, Table, Dialog, etc.
│   │   └── form/                 # Input, Button, Textarea, Select, OTPInput
│   ├── App.tsx
│   └── main.tsx
├── vite.config.ts
├── tsconfig.json
├── package.json
├── .env
└── .env.example
```

---

## 3. Database Schema

The database utilizes serial integer primary keys and requires the `pgvector` extension.

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### 3.1. `users` Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'USER' NOT NULL, -- 'USER' | 'OFFICER' | 'ADMIN'
    verified BOOLEAN DEFAULT FALSE NOT NULL,
    upload_limit INT DEFAULT 5 NOT NULL,
    search_limit INT DEFAULT 10 NOT NULL,
    uploads_used INT DEFAULT 0 NOT NULL,
    searches_used INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

### 3.2. `otps` Table
```sql
CREATE TABLE otps (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    purpose VARCHAR(50) NOT NULL, -- 'signup' | 'reset'
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

### 3.3. `complaints` Table
Tracks the standard grievance details.
```sql
CREATE TABLE complaints (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(12) NOT NULL, -- AI-generated max 12 characters action-phrase
    complainant_name VARCHAR(255) NOT NULL,
    complainant_mobile VARCHAR(20) NOT NULL,
    complainant_address TEXT NOT NULL,
    incident_date DATE NOT NULL,
    incident_time TIME NOT NULL,
    district VARCHAR(100) NOT NULL,
    police_station VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL,
    accused_name VARCHAR(255) NOT NULL,
    accused_description TEXT NOT NULL,
    accused_contact VARCHAR(100),
    description TEXT NOT NULL,
    evidence_urls TEXT[] NOT NULL DEFAULT '{}', -- URLs to uploaded images, PDFs, or audio
    ipc_sections TEXT[] NOT NULL DEFAULT '{}',  -- Recommended & modified IPC sections
    status VARCHAR(50) DEFAULT 'Draft' NOT NULL, -- Draft, Submitted, AI Processed, Assigned, Under Review, Investigation, Resolved, Closed
    assigned_to VARCHAR(100), -- SHO, Circle Officer, Cyber Cell, Women Help Desk, etc.
    
    -- AI Generated Metadata
    category VARCHAR(100) NOT NULL,
    category_confidence REAL NOT NULL,
    priority VARCHAR(50) DEFAULT 'Medium' NOT NULL, -- Critical, High, Medium, Low
    sentiment_score REAL NOT NULL,
    duplicate_cluster_id INT, -- Identifies overlapping complaint groups
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

### 3.4. `complaint_embeddings` Table
Maintains vectorized representations of complaints.
```sql
CREATE TABLE complaint_embeddings (
    id SERIAL PRIMARY KEY,
    complaint_id INT REFERENCES complaints(id) ON DELETE CASCADE NOT NULL,
    embedding VECTOR(1536) NOT NULL, -- output dimensions of text-embedding-3-small
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

---

## 4. Security & Access Control

*   **Bcrypt Hashing**: All passwords and OTP tokens are hashed with a cost factor of `12`.
*   **Cookie Authentication**: Session management uses a `JWT` token set in the response cookie:
    *   **Name**: `authorization`
    *   **Attributes**: `httpOnly: true`, `secure: true`, `sameSite: 'none'`
    *   **TTL**: 1 day. No refresh token logic is implemented.
*   **CORS Policies**:
    *   Origins strictly allowed: `http://localhost:6001`, `http://127.0.0.1:6001`, and the production domain (`<DOMAIN_PLACEHOLDER>` hardcoded in the configuration module; never loaded dynamically from environment variables).
    *   `credentials: true` must be enabled in CORS.
*   **Validation**: Every route payload is validated via Zod schemas. Any invalid input yields a `400 Bad Request` before calling services.

---

## 5. AI Pipelines & Integrations

### 5.1. File Parsing via GPT-5.4-mini (Responses API)
1.  Uploaded files (JPG, PNG, WEBP, PDF, MP3, WAV) are uploaded to Supabase Storage.
2.  Text or base64 documents/audio are passed to GPT-5.4-mini using the Responses API model structure.
3.  The LLM processes the content and returns a structured JSON payload for initial parsing:
```typescript
const response = await client.responses.create({
  model: 'gpt-5.4-mini',
  input: [
    {
      role: 'user',
      content: [
        {
          type: 'input_text',
          text: `Extract the details into the following JSON shape. Summarize, categorize, suggest IPC sections, generate an action title of max 12 characters, and analyze sentiment.`
        },
        {
          type: 'input_image', // Or text containing audio transcripts / pdf content
          image_url: `data:${mimeType};base64,${base64String}`
        }
      ]
    }
  ]
});
```

### 5.2. Semantic Search and Clustering
1.  Whenever a complaint is created, finalized, or edited, the backend gathers `(description + " " + ipc_sections.join(", "))`.
2.  The combined text is sent to the OpenAI embedding endpoint using the `text-embedding-3-small` model.
3.  The resulting `1536`-dimension vector is stored in the `complaint_embeddings` table.
4.  **AI Semantic Search**: The user query is vectorized, and cosine distance comparison is executed in SQL:
    ```sql
    SELECT *, (embedding <=> :queryEmbedding) AS similarity 
    FROM complaint_embeddings JOIN complaints ON complaints.id = complaint_id 
    ORDER BY similarity ASC LIMIT 10;
    ```
5.  **Duplicate Detection**: Compares candidate complaint embeddings against existing embeddings. If the similarity score is above `0.85`, it links the new complaint to the existing `duplicate_cluster_id`.

---

## 6. API Routing & Envelope

All API endpoints reside under `/api` and return the standardized envelope:
```typescript
interface ApiResponse<T = any> {
  status: 'success' | 'fail';
  message: string;
  data?: T;
  error?: any;
}
```

### 6.1. Auth Modules (`/api/auth`)
*   `POST /signup`: Register user account and dispatch 6-digit verification code.
*   `POST /verify-otp`: Match verification code. Flip `verified` to `true`.
*   `POST /resend-otp`: Create new OTP code with 5-minute expiration threshold.
*   `POST /login`: Standard password verification. Returns HTTP cookie.
*   `POST /forgot-password`: Send email containing password-reset OTP.
*   `POST /reset-password`: Update password after OTP verification.
*   `GET /me`: Bootstrapping endpoint. Validates session cookie and returns user profile + remaining quotas.
*   `POST /logout`: Clears the authentication cookie.

### 6.2. Complaints Modules (`/api/complaints`)
*   `POST /parse`: Multi-modal file parser. Accepts file payload, stores in Supabase Storage, calls GPT-5.4-mini, and returns the draft. Consumes 1 upload limit count.
*   `POST /`: Creates a finalized complaint record and its associated embedding vector.
*   `GET /`: Fetches list of grievances. Citizens see only their own complaints; Officers see complaints assigned to their units; Admins see all complaints.
*   `GET /:id`: Fetch detailed record of specific complaint.
*   `PATCH /:id`: Update fields or status. Trigger embedding update if description or IPC sections are changed.
*   `DELETE /:id`: Deletes complaint record and vector embeddings.
*   `GET /search`:
    *   Query parameters: `q: string`, `ai: boolean`.
    *   `ai=true` counts as 1 semantic search under quotas.

### 6.3. Admin & Officer Assistants (`/api/admin`)
*   `GET /users`: Search users using keyword filtering on email and names.
*   `PATCH /users/:id/limits`: Adjust absolute lifetime limit parameters (`uploadLimit`, `searchLimit`).
*   `POST /assistant`: RAG engine processing natural language queries on complaints.

---

## 7. Environment Variables Configuration

Both applications require specific environment variables configured:

### 7.1. Backend Environment Variables (`/backend/.env`)
```env
PORT=7001
DATABASE_URL=postgresql://<user>:<password>@<host>/postgres
SUPABASE_URL=https://<id>.supabase.co
SUPABASE_SERVICE_KEY=<secret-service-key>
SUPABASE_STORAGE_BUCKET=complaints-evidence
JWT_SECRET=super-secret-jwt-signing-key
OPENAI_API_KEY=sk-proj-...
RESEND_API_KEY=re_...
EMAIL_FROM=NIVARAN UP Police <noreply@nivaran.gov.in>
```

### 7.2. Frontend Environment Variables (`/frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:7001
```
