# DataClassifyPro - Project Context

## Project Overview

**DataClassifyPro** is an AI-powered web application that helps users upload datasets and documents, analyze them for sensitive information, classify their risk level, and generate intelligent reports.

The platform supports structured datasets (CSV, XLSX, JSON) as well as unstructured documents (PDF, DOCX, Images). It combines backend data processing, AI analysis, and security mechanisms to provide meaningful insights before data is shared.

---

# Tech Stack

## Frontend

- React / Next.js
- Tailwind CSS
- Axios
- Chart.js / Recharts

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer

## AI & Processing

- Gemini API
- pdf-parse
- mammoth
- Tesseract OCR
- xlsx

---

# Current Backend Architecture

```
backend/

config/
controllers/
middleware/
models/
routes/
services/
uploads/

app.js
server.js
```

The backend follows a modular architecture.

- Controllers handle HTTP requests.
- Services contain business logic.
- Models manage MongoDB schemas.
- Middleware handles authentication and uploads.
- Routes expose REST APIs.

Business logic should remain inside service modules whenever possible.

---

# Backend Progress

### Authentication

- MongoDB Connection
- User Model
- JWT Authentication
- Register API
- Login API
- Protected Routes

---

### File Upload

- Multer Configuration
- CSV Upload
- XLSX Upload
- JSON Upload
- File Validation
- File Size Validation
- Upload API

---

### Database

Implemented Models

- User
- File
- Report

Implemented Services

- File Service
- Report Service

---

### Dataset Processing Engine

Implemented reusable backend services for

- Dataset Parser
- Dataset Summary
- Missing Value Detection
- Duplicate Detection
- Data Type Detection
- Statistics Engine

These services are production-ready and should be reused instead of recreated.

---

### Report Management

Implemented APIs

- GET /history
- GET /report/:id
- DELETE /report/:id

Additional improvements

- Ownership Validation
- Populated Report Queries
- Improved Error Handling
- Database Tests

---


## Member 1

Frontend Development

- UI
- Dashboard
- Upload Screen
- Report Screen
- History
- Charts
- AI Chat Interface

---

## Member 3

AI & Document Processing

Continue development using the existing dataset processing services.

Remaining tasks

- PDF Parsing
- DOCX Parsing
- OCR
- Regex Detection
- Gemini Integration
- Document Classification
- AI Recommendations
- Outlier Detection
- Cleaning Suggestions
- Dataset Cleaning

---

## Member 4

Security & Reports

Remaining tasks

- POST /askAI
- AI Integration
- Risk Engine
- PDF Report Generation
- Analytics
- AI Chat Backend
- Final Backend Integration

---

# Development Guidelines

## Architecture

- Keep controllers thin.
- Place business logic inside services.
- Follow the existing folder structure.
- Reuse existing services whenever possible.
- Avoid duplicate implementations.

---

## Coding Standards

- Use async/await.
- Follow REST API conventions.
- Return consistent JSON responses.
- Handle errors gracefully.
- Validate all incoming data.

---

## Testing

Every new feature should include testing.

Before pushing code:

- Verify existing functionality still works.
- Run all available backend tests.
- Test new APIs using Postman.

---

# API Status

## Completed APIs

Authentication

- POST /api/auth/register
- POST /api/auth/login

Upload

- POST /api/upload/file

Reports

- GET /api/history
- GET /api/report/:id
- DELETE /api/report/:id

---

# Notes For Future Development

The Dataset Processing Engine has already been implemented.

The following services already exist:

- parserService.js
- summaryService.js
- duplicateService.js
- statisticsService.js
- typeDetectionService.js

These services should be reused by the AI module instead of being recreated.

The remaining AI pipeline should extend the existing backend rather than replacing it.

---
