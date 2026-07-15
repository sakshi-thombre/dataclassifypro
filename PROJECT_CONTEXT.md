# DataClassifyPro

## Project Goal

DataClassifyPro is an AI-powered web application that helps users upload datasets, analyze them, clean them, detect missing values, duplicates, outliers, and later classify sensitive data using AI.

## Tech Stack

Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer

## Current Features

### Authentication
- User Registration
- User Login
- JWT Authentication
- Protected Routes

### File Upload
- Upload CSV
- Upload XLSX
- Upload JSON
- 10MB upload limit
- Stores uploaded files in uploads/
- Returns upload metadata

## Folder Structure

backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── uploads/
├── app.js
└── server.js

## Coding Rules

- Keep controllers thin.
- Put business logic inside services.
- Use async/await.
- Add comments where useful.
- Never break existing APIs.
- Explain every new file.
- Stop after completing the requested step.

## Next Task

Implement Step 8.1:
Dataset Parser.

Requirements:

- Parse CSV
- Parse XLSX
- Parse JSON
- Convert every format into one JavaScript array of objects
- Keep implementation modular