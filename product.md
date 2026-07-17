# Product Specification: NIVARAN

**NIVARAN (AI-Powered Smart Grievance Management System for UP Police)** is an advanced, minimal, and secure public grievance and complaint management platform. Designed specifically for citizens and the Uttar Pradesh Police force, NIVARAN leverages Large Language Models (LLMs) and vector embeddings to streamline the lifecycle of complaints—from multi-modal submission to intelligent classification, routing, and final resolution.

---

## 1. Project Vision & Goals

*   **Citizen-First Portal**: Simple registration and multi-modal complaint filing (text, images, PDFs, voice).
*   **AI-Assisted Processing**: Automatic detail extraction, IPC section recommendations, classification, priority prediction, and sentiment analysis.
*   **Intelligent Operations**: Automated routing to jurisdiction/cells, duplicate complaint clustering, and an interactive AI assistant for officer analytics.
*   **Human-in-the-Loop Control**: Enforce strict manual review, editing, and approval over all AI-suggested fields.
*   **Operational Transparency**: Clear tracking of complaint statuses from "Draft" through to "Closed."

---

## 2. User Roles & Capabilities

The platform defines three core roles, sharing a unified sidebar layout and minimal grey visual theme.

```mermaid
graph TD
    Citizen[Citizen User] -->|Submit & Track| Complaints
    Officer[Police Officer] -->|Review & Investigate| Complaints
    Admin[Administrator] -->|Manage Users & System| System[Users, Reassignments, Analytics]
```

### 2.1. Citizen
*   **Registration**: Signed up via email, verified via a 6-digit OTP.
*   **Multi-Modal Submission**: Can submit text descriptions, upload images, upload scanned applications or PDFs, or upload voice recordings.
*   **Tracking**: View history, track status changes, and receive notifications/updates.
*   **Draft Modification**: Edit own complaints while in the `Draft` state.
*   **Limits**: Restricted to 5 uploads and 10 AI searches by default.

### 2.2. Officer (Police Personnel)
*   **Assigned Queue**: View complaints routed to their specific station, unit, or role (e.g., SHO, Cyber Cell).
*   **Status Management**: Advance complaints through the lifecycle (Under Review, Investigation, Resolved).
*   **Remarks & Notes**: Add manual investigation logs and remarks.
*   **Resolution**: Mark complaints as Resolved with final notes.
*   **AI Assistant**: Interact with an on-screen chatbot to query statistics, workload, and trends.

### 2.3. Admin (Supervisor / SSP / SSP Office)
*   **Universal Search**: Find any user by email or name.
*   **Limits Override**: Update default citizen limits (`upload_limit`, `search_limit`) to arbitrary values.
*   **Reassignment**: Manually override AI routing and assign complaints to different officers/cells.
*   **Analytics Access**: Deep dive into dashboards covering overall performance, category distributions, heatmaps, and officer workload.
*   **Category Configurations**: Adjust complaint classification parameters.

---

## 3. The 7-Stage Complaint Lifecycle

A complaint progresses sequentially through the following states, tracked in the database and displayed to the user:

```
[Draft] ➔ [Submitted] ➔ [AI Processed] ➔ [Assigned] ➔ [Under Review] ➔ [Investigation] ➔ [Resolved] ➔ [Closed]
```

1.  **Draft**: Created by the user. Supported by local storage autosave.
2.  **Submitted**: User submits the complaint, triggering file storage uploads.
3.  **AI Processed**: GPT-5.4-mini completes detail parsing, metadata creation, and similarity checks.
4.  **Assigned**: Automated smart routing rules assign the case to a specific desk or desk officer (SHO, Cyber Cell, etc.).
5.  **Under Review**: The assigned officer reviews the details and confirms/modifies AI-suggested categories and IPC tags.
6.  **Investigation**: Officer is actively investigating and updating remarks.
7.  **Resolved**: Complaint is marked as solved, pending user closure.
8.  **Closed**: Final resolution acknowledged; case marked closed.

---

## 4. Feature Specifications

### 4.1. Multi-Modal Intake & Parsing
*   **Accepted Formats**: Text, images (JPG, PNG, WEBP), scanned documents (PDF), and voice recordings (MP3, WAV).
*   **Intelligent Extraction**: GPT-5.4-mini parses the content into a standard grievance form.
*   **Autosave**: While editing or reviewing a parsed draft, the frontend saves the state to `localStorage` to prevent data loss.

### 4.2. Standardized Complaint Schema
Every complaint preserves the following structured data model:

*   **Complainant Details**: Full Name, Mobile Number, Contact Address.
*   **Incident Details**: Incident Date, Incident Time, District, Police Station, Location.
*   **Suspect Details**: Name, Physical Description, Contact Info (if available).
*   **Grievance Details**: Detailed Description, Uploaded Evidence URLs, Recommended IPC Sections.
*   **AI Metadata**: Action-oriented Title (max 12 chars), Category, Priority, Sentiment Score, Duplicate Cluster ID, Embedding vector.

### 4.3. Core AI Modules
1.  **Complaint Parser**: Extracts entities, outputs descriptions and dates from voice transcripts, scanned files, or images.
2.  **IPC Recommendation Engine**: Recommends applicable Indian Penal Code (IPC) sections, rendered as editable tags (e.g., `IPC 323`, `IPC 354`). Built to eventually adapt to Bharatiya Nyaya Sanhita (BNS).
3.  **Category Classifier**: Classifies complaints into categories: *Women Safety, Cyber Crime, Theft, Fraud, Traffic, Property Dispute, Missing Person, Corruption, Domestic Violence, Public Disturbance, Drug Related, Child Protection, or Others*, and logs confidence scores.
4.  **Priority Predictor**: Analyzes severity, emergency keywords, repeat offender flags, and involvement of vulnerable groups (women/children) to label urgency: *Critical, High, Medium, or Low*.
5.  **Duplicate Detection**: Embeds the complaint text and checks for matching descriptions, locations, or timeframes. Groups matched items into clusters to prevent redundant police workloads.
6.  **Sentiment Analyzer**: Analyzes complaints for tone (Frustration, Urgency, Satisfaction) to produce an overall numerical score.
7.  **Smart Routing**: Matches category and jurisdiction to assign complaints to SHO, Circle Officer, Cyber Cell, Women Help Desk, Anti-Corruption Unit, or District SSP Office.
8.  **RAG AI Assistant**: An internal chat dashboard for officers to ask questions like: *"Which station has the highest pending complaints?"* or *"Summarize the recent cyber fraud trend."*

### 4.4. Dual-Mode Search
*   **Keyword Match (Default)**: Executes a standard database query (`ILIKE '%q%'`) matching terms in the Title, Description, and Summary fields. Free of cost.
*   **AI Semantic Search**: Converts the query into a vector and finds high-similarity records. Counts towards the user's `searches_used` limit.

### 4.5. Usage Limits
*   **Defaults**: Citizens receive **5 uploads** and **10 AI searches** upon registration.
*   **Enforcement**: Counters increment only on *successful* operations. Once a limit is reached, users receive a `403 Forbidden` error with `status: 'fail'` and a descriptive feedback message. Admins can update a user's limits at any time.

---

## 5. Analytics Dashboard & Reports

Administrators and senior officers gain access to interactive analytical views:

*   **Complaint KPIs**: Active counts of Total, Open, Closed, and Escalated cases, plus Average Resolution Time metrics.
*   **Category Metrics**: Visual distribution diagrams of top-reported categories and monthly volume trends.
*   **Geographic Mapping**: District-wise and Police Station-wise volume indicators and density heatmaps.
*   **Performance Tracking**: Monitor officer workload, caseload distribution, resolution rates, and overdue tasks.

---

## 6. Design & Aesthetic Guidelines

*   **Color Palette**: Modern greys and neutral light tones. No bright blue colors, ensuring a clean, institutional, and government-friendly appearance.
*   **Typography**: Clean sans-serif headings and structured tables.
*   **Accessibility**: High-contrast texts and intuitive form elements.
*   **Autosave**: Subtle UI indicators (e.g., "Draft saved locally") to show that draft edits are preserved.
