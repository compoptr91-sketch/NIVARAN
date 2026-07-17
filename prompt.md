# NIVARAN

## AI-Powered Smart Grievance Management System for UP Police

Build **NIVARAN**, an AI-driven complaint and public grievance management platform for UP Police. The platform should help citizens submit complaints easily while enabling police departments to classify, prioritize, route, monitor, and resolve grievances efficiently using Artificial Intelligence.Generate `product.md` + `architecture.md` first, then the code. Keep everything minimal, clean, and functional.

# Project Vision

NIVARAN aims to transform public grievance handling by using AI to automate complaint processing, improve response times, detect recurring issues, assist officers, and provide actionable insights for law enforcement agencies.

The platform should focus on:

* Citizen-first complaint registration
* AI-assisted complaint understanding
* Intelligent routing and escalation
* Transparent grievance tracking
* Data-driven policing insights
* Human review and control over AI outputs
---
# Core Features

## Citizen Complaint Portal

Citizens can:

* Register/Login 
* Verify account through OTP
* Submit complaints
* Upload images
* Upload scanned applications
* Upload PDFs
* Submit voice complaints
* Track complaint status
* View complaint history
* Receive updates

---

## AI Complaint Processing

AI automatically extracts information from:

* Images
* Handwritten applications
* PDFs
* Typed complaints
* Voice transcripts

The extracted information is converted into a structured grievance form.

Human reviewers can edit all AI-generated data before final submission.

---

# Standard Complaint Structure

Every complaint should be stored using:

## Complainant Information

* Name
* Mobile Number
* Address

## Incident Information

* Date of Incident
* Time of Incident
* District
* Police Station
* Location

## Suspect Information

* Name
* Description
* Contact Details (optional)

## Complaint Information

* Detailed Description
* Evidence URLs
* IPC Sections

## AI Metadata

* AI Generated Title
* Complaint Category
* Priority Level
* Sentiment Score
* Duplicate Complaint Cluster
* Complaint Embedding

---

# AI Capabilities

## 1. Complaint Parsing

Use OpenAI GPT-5.4-mini.

Input:

* Image
* PDF
* Text
* Voice Transcript

Output:

* Structured Complaint
* Complaint Summary
* Extracted Entities
* Suggested Category
* Suggested IPC Sections
* Short Action-Oriented Title

The title must be:

* Maximum 12 characters
* Human readable
* Action oriented

Examples:

* Cyber Fraud
* Theft Case
* Missing Girl
* Property Row
* Road Block

---

## 2. IPC Recommendation Engine

AI suggests IPC sections based on complaint description.

Display as editable tags:

IPC 323

IPC 354

IPC 420

Officers may add, remove, or edit sections before approval.

Future support:

* Bharatiya Nyaya Sanhita (BNS)

---

## 3. Complaint Classification

AI classifies complaints into categories:

* Women Safety
* Cyber Crime
* Theft
* Fraud
* Traffic
* Property Dispute
* Missing Person
* Corruption
* Domestic Violence
* Public Disturbance
* Drug Related
* Child Protection
* Others

Store confidence score.

---

## 4. Priority Prediction

AI assigns priority based on:

* Severity
* Threat Indicators
* Violence Indicators
* Women/Child Involvement
* Repeat Offenses
* Emergency Keywords

Priority Levels:

* Critical
* High
* Medium
* Low

Critical complaints should be highlighted for immediate attention.

---

## 5. Duplicate Complaint Detection

Generate embeddings for complaint content.

Detect complaints that:

* Describe the same incident
* Reference the same location
* Occurred in a similar timeframe

Group duplicates into clusters.

Example:

Multiple complaints regarding the same fraud operation.

---

## 6. Semantic AI Search

Search Modes:

### Keyword Search (Default)

Search fields:

* Title
* Description
* Summary

Using SQL ILIKE.

### AI Search

Semantic vector search using embeddings.

Example:

Search:

"online money scam"

Should match:

"UPI fraud through fake payment link"

even without exact keywords.

---

## 7. Sentiment Analysis

Measure:

* Frustration
* Urgency
* Satisfaction

Generate sentiment score.

Enable administrators to identify unresolved public concerns.

---

## 8. Smart Routing Engine

Automatically assign complaints to:

* SHO
* Circle Officer
* Cyber Cell
* Women Help Desk
* Anti-Corruption Unit
* District SSP Office

Assignment should be based on category and jurisdiction.

Manual reassignment must always be available.

---

## 9. AI Assistant for Officers

Provide an internal AI assistant capable of answering:

* Complaint summaries
* Case trends
* Category statistics
* District reports
* Workload distribution

Use Retrieval-Augmented Generation (RAG) on complaint records.

AI should never modify records directly.

---

# Complaint Lifecycle

Draft

↓

Submitted

↓

AI Processed

↓

Assigned

↓

Under Review

↓

Investigation

↓

Resolved

↓

Closed

---

# User Roles

## Citizen

Can:

* Submit complaints
* Edit own complaints
* View own complaints
* Track status

---

## Officer

Can:

* View assigned complaints
* Update complaint status
* Add investigation remarks
* Resolve complaints

---

## Admin

Can:

* View all complaints
* Search all users
* Manage limits
* Reassign complaints
* Access analytics
* Configure categories

Admin should be implemented as a normal user whose role is updated in the database.

---

# Limits Management

Default Citizen Limits:

Uploads:
5

AI Searches:
10

Track:

upload_limit

search_limit

uploads_used

searches_used

Only successful actions should consume limits.

Administrators can increase limits.

---

# Analytics Dashboard

## Complaint Analytics

Show:

* Total Complaints
* Open Complaints
* Closed Complaints
* Escalated Complaints
* Average Resolution Time

---

## Category Analytics

Show:

* Category Distribution
* Top Complaint Categories
* Monthly Trends

---

## Geographic Analytics

Show:

* District Wise Complaints
* Police Station Wise Complaints
* Complaint Density Heatmaps

---

## Performance Analytics

Show:

* Officer Workload
* Resolution Rates
* Pending Complaints

---

# Authentication

Email and Password Authentication 

OTP Verification

Forgot Password

Password Reset

JWT Authentication

Store JWT in:

authorization=<jwt>

Cookie Settings:

httpOnly: true

secure: true

sameSite: none

No refresh token.

Frontend should bootstrap using:

GET /auth/me

---

# Storage

Store original files in Supabase Storage.

Supported Formats:

* JPG
* PNG
* WEBP
* PDF
* MP3
* WAV

Store file URLs in database.

---

# AI Stack

OpenAI

## GPT-5.4-mini

Tasks:

* Complaint Parsing
* Categorization
* Summarization
* IPC Suggestions
* Title Generation

---

## text-embedding-3-small

Generate embeddings for:

Description + IPC Sections

Vector Dimension:

1536

Store using pgvector.

---

# Technology Stack

Frontend

* React 19
* TypeScript
* Vite
* Tailwind CSS v4
* shadcn/ui

Backend

* Express 5
* TypeScript
* Drizzle ORM

Database

* Supabase PostgreSQL
* pgvector

Storage

* Supabase Storage

Email

* Resend

AI

* OpenAI

Deployment

Frontend:
Vercel

Backend:
Render / Railway

Database:
Supabase

---

# Security Requirements

* Role Based Access Control
* Secure File Upload Validation
* JWT Authentication
* Password Hashing using bcrypt
* OTP Expiration
* Input Validation
* Rate Limiting
* Audit Logs
* Secure HTTP Cookies
* CORS Protection

---

# Future Enhancements

* WhatsApp Complaint Submission
* Hindi Voice Complaints
* Regional Language Support
* Geo-tagged Complaints
* Crime Hotspot Prediction
* Officer Performance Intelligence
* Citizen Satisfaction Index
* Integration with Jansunwai
* Integration with CCTNS
* BNS Legal Framework Support
* AI Investigation Assistant

---

# Design Principles

* Citizen First
* Human Oversight Over AI
* Transparency
* Explainability
* Accountability
* Scalability
* Accessibility
* Government-Friendly User Experience

The final platform should function as a complete AI-powered public grievance ecosystem that improves complaint registration, processing, routing, monitoring, and resolution for UP Police while maintaining trust, fairness, and transparency.
