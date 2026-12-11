# DataClassifyPro

A local prototype for reviewing files for possible sensitive information. It combines the existing Express/MongoDB backend with the React interface from the `portfolio-demo` branch.

## Current capabilities

- Register and sign in; upload CSV, XLSX, JSON, TXT, text-based PDF or DOCX files (up to 10 MB). Excel processing reads the first worksheet.
- Detect email addresses, possible Indian mobile numbers, PAN-shaped identifiers, Luhn-valid possible card numbers and AWS access key IDs using pattern matching.
- Suggest a classification based on the strongest matched category. Users can adjust category rules in the application; defaults are defined in `backend/config/detectionPolicy.json`. Rule changes apply only to future scans and observations. An unmatched file is marked **Needs review**, not Public.
- Save a report with counts and rationale and display the user's history; download or delete saved reports and delete observations. The application does not return or save matched values in these new reports.
- Process uploads in a temporary local directory and attempt to delete them after each request. Filenames, file metadata and scan summaries are retained in MongoDB. Files left by a crash or an earlier version need separate cleanup.

Detections are signals, not verified identities, actual disclosures, or proof that a file is safe. PAN patterns are not validated against an authoritative source; card checks only verify number structure. Nested JSON values are scanned, but object keys are not. Image-only PDFs, OCR, machine learning, and full incident tracking are not implemented. Optional monitoring is limited to the local folder watcher described below. Use synthetic data while evaluating this prototype; it has not been independently security audited or tested for detection accuracy. It is not hardened for public deployment: authentication throttling is in memory, file parsers handle untrusted content in the app process, and the dependency audit reports moderate-severity transitive advisories. Run `npm audit` and review dependencies before deployment.

## Run locally

Requires Node.js 22.13+ or 24+ and a running MongoDB instance.

1. In `backend`, run `npm ci`, copy `.env.example` to `.env`, and set `MONGO_URI` and a random `JWT_SECRET` of at least 32 bytes (for example, generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Run `npm start`.
2. In `frontend`, run `npm ci` and `npm run dev`. The frontend defaults to `http://localhost:5000` for the API. To change it, copy `.env.example` to `.env` and set `VITE_API_URL`.
3. Open the local Vite URL, register, sign in, and upload a synthetic file. A sample CSV is available in the app.

Registration requires a password of at least 10 characters and no more than 72 UTF-8 bytes. Login and registration have an in-memory rate limit suitable only for local use. The frontend keeps the login token in memory; signing out or refreshing clears the session. Scan reports persist in MongoDB. This is a local-development setup, not a production deployment configuration.

## Host the demo

### Railway

Create a Railway project from this GitHub repository's `main` branch. Keep the service root at the repository root so Railway finds the `Dockerfile`, which builds the React app and runs the Express server.

1. Add a MongoDB service to the same Railway project. In the app service's Variables tab, set `MONGO_URI` to a reference to the MongoDB service's private connection URI. Use the URI with the `.railway.internal` hostname so the app connects over Railway's private network.
2. In the app service, set `JWT_SECRET` to a random value of at least 32 bytes. Use the generator in the local setup instructions above.
3. In the app service's settings, set the health check path to `/healthz` and generate a public domain for the web service. Use synthetic files for the hosted demo.

### Render

The root `render.yaml` defines a Render web service that serves the React build and the API from the same HTTPS origin. Connect this repository's `main` branch as a Render Blueprint. Supply `MONGO_URI` in Render's environment settings for a dedicated demo database. The Blueprint generates `JWT_SECRET` for the service. If using MongoDB Atlas, allow the web service's outbound addresses in Atlas. Use synthetic files for the hosted demo.

The hosted app is served at `/`, and `/healthz` reports when the database connection is ready. For the optional local watcher, set `DCP_API_URL` to the hosted HTTPS origin.

## Checks

Run `node --test tests/*.test.js` and `node testParser.js` in `backend`; run `npm run build` and `npm run lint` in `frontend`. The default upload tests use mocked database models. To run the separate real-database workflow test, start a local MongoDB server, then from `backend` run `DCP_TEST_MONGO=mongodb://127.0.0.1:27017 node --test tests/integration/*.test.js`. It creates and deletes a randomly named test database; use a disposable local instance, not production.

## Optional local folder monitoring

This foreground watcher is opt-in and must run on the computer containing the folder; the browser itself does not monitor files. After starting the backend and creating an account:

1. In `backend`, run `node monitor/watch.js /absolute/path/to/folder` (on Windows use a path such as `node monitor/watch.js "C:\\Users\\Name\\Documents\\Review"`).
2. Enter your account email and password when prompted. The password is not echoed. The default server is `http://localhost:5000`; set `DCP_API_URL` to an HTTPS server URL for a remote backend.
3. Once it says monitoring started, add a synthetic CSV, XLSX, JSON, TXT, PDF, or DOCX file directly to that folder. Review any matching observations in the app and use Refresh. Stop the watcher with Ctrl+C.

The watcher polls every three seconds and waits for a file's size and modification time to remain stable across polls. It ignores existing files when started, subfolders, symbolic links, unsupported files and files larger than 10 MB. Dataset scans support up to 100,000 rows and 500 columns; document extraction is limited to two million characters. It only observes new filenames while running. It can miss transient events and changes to files already present, and it has no durable queue; failures are printed in the terminal and retried only while the file remains available and the watcher runs. It cannot see where a file came from, uploads, sharing, or a confirmed leak. Contents are parsed locally and are not sent by the watcher; filename, timestamp and counts of detected categories are sent to the configured server and stored as user-owned review observations. Priority reflects the user’s current category rules; review notes are stored as entered, so do not include sensitive values. A compromised local client can submit false events. The UI cannot tell whether the watcher is active.
