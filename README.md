# DataClassifyPro

A prototype for reviewing structured datasets for possible sensitive information. It combines the existing Express/MongoDB backend with the React interface from the `portfolio-demo` branch.

## Current capabilities

- Register and sign in; upload CSV, XLSX or JSON datasets (up to 10 MB). Excel processing reads the first worksheet.
- Detect email addresses, possible Indian mobile numbers, PAN-shaped identifiers and Luhn-valid possible card numbers using pattern matching.
- Suggest a classification based on the strongest matched category. Rules are defined in `backend/config/detectionPolicy.json`. An unmatched file is marked **Needs review**, not Public.
- Save a report with counts and rationale and display the user's history. The application does not return or save matched values in these new reports.
- Process uploads in a temporary local directory and attempt to delete them after each request. Filenames, file metadata and scan summaries are retained in MongoDB. Files left by a crash or an earlier version need separate cleanup.

Detections are signals, not verified identities, actual disclosures, or proof that a file is safe. PAN patterns are not validated against an authoritative source; card checks only verify number structure. Nested JSON values are scanned, but object keys are not. Scanned image PDFs, documents, OCR, machine learning, policy editing in the UI, incident tracking and background monitoring are not implemented. Use synthetic data while evaluating this prototype; it has not been independently security audited or tested for detection accuracy.

## Run locally

Requires Node.js (20.19+ or 22.12+) and a running MongoDB instance.

1. In `backend`, run `npm ci`, copy `.env.example` to `.env`, and set `MONGO_URI` and a strong `JWT_SECRET`. Run `npm start`.
2. In `frontend`, run `npm ci` and `npm run dev`. The frontend defaults to `http://localhost:5000` for the API. To change it, copy `.env.example` to `.env` and set `VITE_API_URL`.
3. Open the local Vite URL, register, sign in, and upload a synthetic dataset.

The frontend keeps the login token in memory; signing out or refreshing clears the session. Scan reports persist in MongoDB. This is a local-development setup, not a production deployment configuration.

## Checks

Run `node --test tests/*.test.js` and `node testParser.js` in `backend`; run `npm run build` and `npm run lint` in `frontend`. The upload integration test uses mocked database models, not a live MongoDB server.
