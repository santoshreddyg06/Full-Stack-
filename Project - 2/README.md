# Sora & Clay — Full-Stack Architectural Interior Studio Application

Full-stack web application for **Sora & Clay**, an architectural interior and spatial design studio based in Bengaluru. Built on top of the existing responsive HTML5, CSS3, and Vanilla JavaScript frontend (Project 1) with a **Node.js**, **Express.js**, **MongoDB**, and **Mongoose** backend API (Project 2).

---

## Table of Contents

- [Architecture & Project Structure](#architecture--project-structure)
- [Frontend-Backend Integration](#frontend-backend-integration)
- [Database Schemas](#database-schemas)
- [Environment Configuration](#environment-configuration)
- [Setup & Running Locally](#setup--running-locally)
- [API Documentation](#api-documentation)
- [Testing with Postman](#testing-with-postman)
- [Automated API Verification](#automated-api-verification)

---

## Architecture & Project Structure

```text
Project - 2/
├── public/                        # Existing Sora & Clay frontend (HTML5, CSS3, Vanilla JS)
│   ├── index.html
│   ├── styles/main.css
│   ├── scripts/app.js             # Integrated with REST APIs via Fetch API
│   └── assets/images/             # Architectural & material photography
├── src/
│   ├── config/
│   │   ├── env.js                 # Environment variable loading & parsing
│   │   └── db.js                  # Mongoose connection & lifecycle management
│   ├── controllers/
│   │   ├── projectController.js
│   │   ├── serviceController.js
│   │   ├── materialController.js
│   │   ├── consultationController.js
│   │   └── contactController.js
│   ├── middleware/
│   │   ├── errorHandler.js        # 404 & centralized error middleware
│   │   ├── rateLimiter.js         # IP-based fixed-window rate limiting (429)
│   │   └── validate.js            # Request sanitization, ObjectId & payload validation
│   ├── models/
│   │   ├── Project.js
│   │   ├── Service.js
│   │   ├── Material.js
│   │   ├── Consultation.js
│   │   └── Contact.js
│   ├── routes/
│   │   ├── index.js               # Mounts /api/health and resource routers
│   │   ├── projectRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── materialRoutes.js
│   │   ├── consultationRoutes.js
│   │   └── contactRoutes.js
│   ├── seeds/
│   │   ├── seedData.js            # Idempotent portfolio, service & material catalog
│   │   └── seed.js                # CLI database seed script
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   └── sanitize.js            # String sanitization, operator stripping & fingerprinting
│   └── app.js                     # Express app configuration, CORS, static hosting
├── tests/
│   └── api.test.js                # End-to-end REST API & validation test suite
├── server.js                      # Application entrypoint & graceful shutdown
├── .env.example
├── .gitignore
├── .prettierrc
└── package.json
```

---

## Frontend-Backend Integration

The existing Sora & Clay frontend (`public/`) preserves its exact visual design, palette, typography, and layout while communicating dynamically with the Express backend:

- **Selected Works (`#work`)**: Loads portfolio cards via `GET /api/projects`, queries `GET /api/projects?category=...` when filter buttons are clicked, and fetches individual case study details via `GET /api/projects/:id` when opening the `<dialog>` modal.
- **Materiality & Method (`#practice`)**: Hydrates studio finish tabs (`Mocha Clay & Oak`, `Ethereal Ceramic`, `Moonlit Limewash`) from `GET /api/materials`.
- **Space & Timeline Estimator (`#estimator`)**: Hydrates service scope tiers (`concept`, `full`, `turnkey`) and calculation parameters from `GET /api/services`.
- **Request a Consultation (`#consultation-form`)**: Submits validated inquiries to `POST /api/consultations`, disables the submit button during in-flight requests to prevent duplicate clicks, displays server-calculated timeline feedback on `201 Created`, and maps field-level `422` / duplicate `409` / rate-limit `429` responses directly into the form UI.

> **Note on Newsletter:** The existing Sora & Clay frontend does not include a newsletter subscription component, so no newsletter endpoint or UI widget was added. A general studio contact API (`POST /api/contact`) is provided alongside `POST /api/consultations` for general inquiries (`name`, `email`, `subject`, `message`).

---

## Database Schemas

| Collection | Key Fields & Constraints | Indexes |
|---|---|---|
| `projects` | `slug` (unique), `title`, `category` (`residential \| hospitality \| workspace`), `categoryLabel`, `summary`, `caseStudySummary`, `areaSqFt`, `areaDisplay`, `year`, `location`, `materials`, `image`, `imageAlt`, `featured`, `displayOrder` | `slug` (unique), `category + displayOrder`, `featured + displayOrder` |
| `services` | `key` (`concept \| full \| turnkey`, unique), `name`, `description`, `deliverables`, `baseWeeks`, `perThousandSqFt`, `idealFor`, `displayOrder`, `isActive` | `key` (unique), `isActive + displayOrder` |
| `materials` | `key` (unique), `tabLabel`, `swatchClass`, `title`, `description`, `application`, `finish`, `displayOrder` | `key` (unique), `displayOrder` |
| `consultations` | `name`, `email`, `projectType`, `area` (`200–25000`), `serviceScope`, `notes` (`15–400` chars), `estimatedWeeks`, `status`, `fingerprint` | `email + createdAt`, `fingerprint + createdAt`, `status + createdAt` |
| `contacts` | `name`, `email`, `subject`, `message` (`10–2000` chars), `status`, `fingerprint` | `email + createdAt`, `fingerprint + createdAt` |

All collections automatically track `createdAt` and `updatedAt` timestamps.

---

## Environment Configuration

Copy `.env.example` to `.env` and set your values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/sora_and_clay
CORS_ORIGINS=http://localhost:5000,http://127.0.0.1:5000,http://localhost:3000,http://127.0.0.1:3000,http://127.0.0.1:5500
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=15
```

Never commit `.env` or real database credentials to version control.

---

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Ensure MongoDB is running:**
   Start your local `mongod` instance (default port `27017`) or point `MONGODB_URI` in `.env` to a MongoDB Atlas cluster.

3. **Seed the database (optional—also runs automatically if collections are empty on server startup):**
   ```bash
   npm run seed
   ```

4. **Start the server:**
   ```bash
   npm start
   # or with automatic reload during development:
   npm run dev
   ```

5. **Open the application:**
   Visit `http://localhost:5000` in your browser.

---

## API Documentation

All endpoints return a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Descriptive status message.",
  "data": {}
}
```

### 1. Health Check
- **Method & Endpoint:** `GET /api/health`
- **Success (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Sora & Clay API is operational.",
    "data": {
      "status": "ok",
      "database": "connected",
      "timestamp": "2026-12-15T16:20:00.000Z"
    }
  }
  ```
- **Error (`503 Service Unavailable`):** Returned when MongoDB is disconnected.

---

### 2. List Projects
- **Method & Endpoint:** `GET /api/projects`
- **Query Parameters:**
  - `category` *(optional)* — `all`, `residential`, `hospitality`, or `workspace`
- **Success (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Projects retrieved successfully.",
    "count": 3,
    "data": [
      {
        "_id": "675f1a2b3c4d5e6f7a8b9c01",
        "slug": "vana-courtyard",
        "title": "Vana Courtyard House",
        "category": "residential",
        "categoryLabel": "Residential",
        "summary": "An inward-looking family home organized around a shaded limestone dining court...",
        "caseStudySummary": "Designed for a multi-generational household in Indiranagar...",
        "areaSqFt": 2850,
        "areaDisplay": "2,850 sq ft",
        "year": 2025,
        "location": "Indiranagar, Bengaluru",
        "materials": "Hand-troweled lime plaster, smoked white oak, matte terracotta",
        "image": "assets/images/project-courtyard.jpg",
        "imageAlt": "Contemporary courtyard dining room...",
        "featured": true,
        "displayOrder": 1
      }
    ]
  }
  ```
- **Error (`400 Bad Request`):** Invalid `category` query value.

---

### 3. Get Single Project Details
- **Method & Endpoint:** `GET /api/projects/:id` (or `GET /api/projects/slug/:slug`)
- **Path Parameters:**
  - `id` — Valid 24-character MongoDB ObjectId
- **Success (`200 OK`):** Returns `{ success: true, message: "Project details retrieved successfully.", data: { ... } }`
- **Errors:**
  - `400 Bad Request` — Invalid MongoDB ID format (`{ "success": false, "message": "Invalid id format. Expected a valid MongoDB ID." }`)
  - `404 Not Found` — Project with the specified ID does not exist.

---

### 4. List Services
- **Method & Endpoint:** `GET /api/services`
- **Success (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Services retrieved successfully.",
    "count": 3,
    "data": [
      {
        "_id": "675f1a2b3c4d5e6f7a8b9c10",
        "key": "concept",
        "name": "Concept & Material Direction",
        "description": "Early-stage spatial direction establishing architectural proportion...",
        "deliverables": "Concept narrative, spatial zoning plan, mood & material sample board.",
        "baseWeeks": 4,
        "perThousandSqFt": 1.5,
        "idealFor": "Clients seeking spatial clarity and material curation before execution.",
        "displayOrder": 1,
        "isActive": true
      }
    ]
  }
  ```

### 5. Get Single Service Details
- **Method & Endpoint:** `GET /api/services/:id`
- **Path Parameters:** `id` — Valid MongoDB ObjectId
- **Errors:** `400 Bad Request` (invalid ID), `404 Not Found` (not found)

---

### 6. List Studio Materials
- **Method & Endpoint:** `GET /api/materials`
- **Success (`200 OK`):** Returns the curated materiality items (`mocha`, `ethereal`, `moonlit`).

---

### 7. Submit Consultation Request
- **Method & Endpoint:** `POST /api/consultations`
- **Rate Limit:** 15 requests per 15 minutes per IP (configurable via `.env`)
- **Request Body (`application/json`):**
  ```json
  {
    "name": "Ananya Sharma",
    "email": "ananya@example.com",
    "projectType": "residential",
    "area": 1800,
    "serviceScope": "full",
    "notes": "Looking for full interior architecture for an 1,800 sq ft home in Indiranagar."
  }
  ```
- **Validation Rules:**
  - `name`: required string, `2–100` characters
  - `email`: required string, valid email format, max `150` characters
  - `projectType`: required string (`residential`, `hospitality`, or `workspace`)
  - `area`: required number, `200–25000`
  - `serviceScope`: optional string (`concept`, `full`, or `turnkey`; defaults to `full`)
  - `notes`: required string, `15–400` characters
- **Success (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Thank you, Ananya Sharma. Your residential brief (1,800 sq ft) has been recorded for studio review.",
    "data": {
      "id": "675f1a2b3c4d5e6f7a8b9c20",
      "name": "Ananya Sharma",
      "email": "ananya@example.com",
      "projectType": "residential",
      "area": 1800,
      "serviceScope": "full",
      "estimatedWeeks": "12–14 weeks",
      "status": "pending",
      "createdAt": "2026-12-15T16:22:00.000Z"
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request` — Missing request body or malformed JSON
  - `409 Conflict` — Identical consultation submission detected within 24 hours
  - `422 Unprocessable Entity` — Validation errors (`errors: [{ field, message }]`)
  - `429 Too Many Requests` — Rate limit exceeded

---

### 8. Submit Studio Contact Message
- **Method & Endpoint:** `POST /api/contact`
- **Rate Limit:** 15 requests per 15 minutes per IP
- **Request Body (`application/json`):**
  ```json
  {
    "name": "Rohan Verma",
    "email": "rohan@example.com",
    "subject": "Material Library Visit",
    "message": "We would like to schedule a visit to view limewash and oak samples next Tuesday."
  }
  ```
- **Validation Rules:**
  - `name`: required string, `2–100` characters
  - `email`: required string, valid email format
  - `subject`: required string, `3–150` characters
  - `message`: required string, `10–2000` characters
- **Success (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Thank you, Rohan Verma. Your message has been received by Sora & Clay.",
    "data": {
      "id": "675f1a2b3c4d5e6f7a8b9c30",
      "name": "Rohan Verma",
      "email": "rohan@example.com",
      "subject": "Material Library Visit",
      "status": "new",
      "createdAt": "2026-12-15T16:23:00.000Z"
    }
  }
  ```
- **Error Responses:** `400`, `409`, `422`, `429`

---

## Testing with Postman

1. Start the backend server (`npm start`).
2. Create a Postman collection with base URL `http://localhost:5000`.
3. **Verify `GET` endpoints:**
   - `GET http://localhost:5000/api/health` -> expect `200 OK`
   - `GET http://localhost:5000/api/projects` -> copy an `_id` from the response
   - `GET http://localhost:5000/api/projects?category=residential` -> expect filtered list (`200 OK`)
   - `GET http://localhost:5000/api/projects/<copied_id>` -> expect `200 OK`
   - `GET http://localhost:5000/api/projects/invalid-id` -> expect `400 Bad Request`
   - `GET http://localhost:5000/api/projects/675f1a2b3c4d5e6f7a8b9999` -> expect `404 Not Found`
   - `GET http://localhost:5000/api/services` -> expect `200 OK`
   - `GET http://localhost:5000/api/materials` -> expect `200 OK`
4. **Verify `POST` endpoints:**
   - Set **Headers**: `Content-Type: application/json`
   - `POST http://localhost:5000/api/consultations` with a valid JSON body -> expect `201 Created`
   - Send the exact same request again -> expect `409 Conflict`
   - Send invalid data (e.g. `"area": "large"`, `"email": "bad"`) -> expect `422 Unprocessable Entity`
   - Send malformed JSON `{bad` -> expect `400 Bad Request`
   - `POST http://localhost:5000/api/contact` with `name`, `email`, `subject`, `message` -> expect `201 Created`
5. **Verify Rate Limiting & Error Handling:**
   - Send `GET http://localhost:5000/api/unknown` -> expect `404 Not Found`
   - Repeat `POST /api/consultations` > 15 times within 15 minutes -> expect `429 Too Many Requests`

---

## Automated API Verification

Run the built-in test suite (uses Node.js native test runner against a dedicated `sora_and_clay_test` MongoDB database):

```bash
npm test
```
