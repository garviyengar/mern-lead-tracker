# Lead Tracker — Full-Stack MERN CRM

A full-stack **Lead Tracker** application built with MongoDB Atlas, Express.js, React (Vite), and Node.js. It helps small teams and agencies capture client inquiries, track pipeline stages, filter by status, search leads in real time, and manage follow-ups from a single dashboard.

---

## 1. Project Overview

Managing incoming client inquiries across spreadsheets or chat threads makes it easy to lose track of follow-ups and deal status. **Lead Tracker** provides a lightweight, persistent CRM interface backed by MongoDB Atlas with full CRUD operations, live search, status filtering, and summary metrics.

---

## 2. Features & Functionality

- **Full CRUD Management:** Create, view, edit, and delete leads with real-time persistence in MongoDB Atlas.
- **Inline Pipeline Updates:** Change a lead's status (`New`, `Contacted`, `Proposal Sent`, `Closed`, `Lost`) directly from the list view.
- **Live Search & Filtering:** Search across contact name, business/institute name, and contact details, and filter by pipeline status.
- **Summary Stat Cards:** Real-time counts for **Total Leads**, **Active Pipeline**, and **Closed Won**.
- **Validation & Error Handling:** Server-side Mongoose schema validation, enum checks, invalid MongoDB `ObjectId` handling (`400`), missing-resource checks (`404`), and UI error banners.

---

## 3. Technologies Used

- **Frontend:** React.js, Vite, CSS3, Fetch API
- **Backend:** Node.js, Express.js, CORS, dotenv
- **Database:** MongoDB Atlas (Cloud), Mongoose ODM
- **Tooling:** VS Code, Git, GitHub, **CodeZero AI IDE** (`frigga.code0` v2.3.5) with GitHub Copilot CLI

---

## 4. Application Architecture

```text
friggo full stack/
├── backend/
│   ├── models/
│   │   └── Lead.js           # Mongoose schema & validation rules
│   ├── routes/
│   │   └── leadRoutes.js     # REST API CRUD & filter routes
│   ├── .env.example          # Safe environment variable template
│   ├── package.json
│   └── server.js             # Express app & MongoDB connection
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Dashboard UI, state, & API calls
│   │   └── App.css           # Responsive styling
│   └── package.json
├── screenshots/              # App & CodeZero verification screenshots
├── .gitignore
└── README.md
```

**Request Flow:** React (`frontend/src/App.jsx`) sends JSON requests via `fetch()` to `http://localhost:5000/api/leads`. Express (`backend/server.js`) parses JSON and enables CORS before forwarding requests to `backend/routes/leadRoutes.js`. Route handlers interact with MongoDB Atlas through the Mongoose `Lead` model (`backend/models/Lead.js`) and return JSON responses with appropriate HTTP status codes (`200`, `201`, `400`, `404`, `500`).

---

## 5. Setup & Installation

### Prerequisites
- Node.js (v18+ recommended)
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (or local MongoDB instance)

### Steps
1. **Clone the repository:**
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/mern-lead-tracker.git
   cd mern-lead-tracker
   ```

2. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

3. **Configure environment variables:**
   Create `backend/.env` using `backend/.env.example` as a template:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string_here
   ```

4. **Install frontend dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

---

## 6. Running the Application Locally

Start the backend and frontend in two separate terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd backend
npm run dev
```
Expected output: `Connected to MongoDB` and `Server running on http://localhost:5000`.  
Health check: `http://localhost:5000/api/health`

**Terminal 2 — Frontend UI (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173/` in your browser.

---

## 7. Screenshots

| View | Screenshot |
| --- | --- |
| Main Dashboard | ![Lead Tracker Dashboard](./Screenshots/dashboard.png) |
| Leads List | ![Leads List](./Screenshots/leads.png) |
| Edit Lead Mode | ![Edit Leads](./Screenshots/edit-leads.png) |
| Search & Filter | ![Search and Filter](./Screenshots/search-filter.png) |
| CodeZero — Architecture Trace | ![CodeZero Architecture](./Screenshots/code0-architecture.png) |
| CodeZero — Backend Review | ![CodeZero Backend Review](./Screenshots/code0-review.png) |
| CodeZero — Refactor Plan | ![CodeZero Refactor Plan](./Screenshots/code0-refactor.png) |
| CodeZero — Edge-Case Tests | ![CodeZero API Tests](./Screenshots/code0-tests.png) |

---

## 8. AI Development Experience (CodeZero)

I used the **CodeZero AI IDE** extension (`frigga.code0` v2.3.5) inside VS Code to analyze, review, plan refactors, and design API edge-case tests against my live codebase. CodeZero accurately mapped file paths, line numbers, schema enums, and Express routes without hallucinating nonexistent files. One initial setup hurdle was a protocol mismatch between an older GitHub Copilot CLI (protocol 3) and CodeZero (protocol 4), which was resolved by updating Copilot CLI to the latest version and reloading VS Code.

---

## 9. Specific CodeZero Tasks Performed

### Task 1 — Architecture & Data-Flow Trace
- **Prompt:** *"Explain how data flows from `frontend/src/App.jsx` through `backend/routes/leadRoutes.js` to MongoDB, listing every API endpoint."*
- **How CodeZero Helped:** Traced the full request lifecycle from React state and `fetch()` calls through Express middleware and Mongoose to MongoDB, and generated an accurate endpoint table (`GET /api/health`, `GET/POST /api/leads`, `GET/PUT/DELETE /api/leads/:id`) noting which routes are used by the frontend.
- **Verification:** Confirmed every file path, line number (`API_URL` at line 4), schema field, and status code (`400`, `404`, `500`) directly against the source files.
- **Outcome:** Validated the end-to-end architecture and used the endpoint mapping for documentation.

### Task 2 — Backend Validation & Edge-Case Review
- **Prompt:** *"Review `backend/routes/leadRoutes.js` and `backend/models/Lead.js` for missing validation, error-handling gaps, or edge-case bugs."*
- **How CodeZero Helped:** Flagged 5 concrete issues by severity:
  - **High (`leadRoutes.js:12-17`):** `search` accepted unvalidated types and raw regex syntax (`?search[]=a` or `[` can throw a `500`).
  - **Medium (`leadRoutes.js:59-68`):** `PUT` passed raw `req.body` instead of whitelisting allowed fields.
  - **Medium (`leadRoutes.js:10-15`):** Arbitrary `?status=` filter values silently returned empty arrays instead of `400`.
  - **Medium (`Lead.js:4-41`):** Missing `maxlength` limits and phone/email format validation on `contact`.
  - **Low (`leadRoutes.js:18-22`):** `GET /api/leads` lacked pagination or a result limit.
- **Verification:** Checked each line reference in `leadRoutes.js` and `Lead.js` and confirmed `new RegExp(search.trim(), 'i')` throws on invalid regex characters.
- **Outcome:** Documented the findings for hardening and identified the `escapeRegex` / type check as the top priority fix.

### Task 3 — Frontend Component Refactor Plan
- **Prompt:** *"How can I refactor `frontend/src/App.jsx` into smaller components without breaking edit mode or filtering?"*
- **How CodeZero Helped:** Proposed keeping API calls and shared state (`leads`, `form`, `editingId`, `statusFilter`, `search`, `loading`, `error`) inside `App`, and extracting `LeadForm`, `LeadFilters`, `LeadStats`, and `LeadList` as focused child components.
- **Verification:** Confirmed every referenced state variable and handler name matched `App.jsx` verbatim and that keeping `editingId` in `App` preserves edit cancellation and submit mode detection.
- **Outcome:** Kept the single-file `App.jsx` structure for the current MVP scope and documented the component split as the recommended next step as the UI grows.

### Task 4 — Edge-Case API Test Generation
- **Prompt:** *"Give me 5 edge-case API tests to run against `/api/leads` to verify error handling."*
- **How CodeZero Helped:** Generated copy-pasteable PowerShell `curl.exe` commands targeting `http://localhost:5000` for invalid ObjectIds (`GET /api/leads/not-an-id`), missing required fields, invalid enum values (`Unknown`), and a non-existent valid ObjectId (`PUT /api/leads/507f1f77bcf86cd799439011`).
- **Verification:** Checked the test payloads against `Lead.js` enum definitions and verified the error responses against the running backend server.
- **Outcome:** Confirmed the API returns clean `400` and `404` JSON responses rather than crashing on malformed inputs.

---

## Known Limitations

- No user authentication or role-based access control (single-user workspace).
- `API_URL` in `frontend/src/App.jsx` is configured for local development (`http://localhost:5000/api/leads`).
- `GET /api/leads` does not yet implement pagination.
