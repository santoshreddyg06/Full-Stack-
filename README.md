# Sora & Clay — Decode Labs Full-Stack Development

Full-stack web application for **Sora & Clay**, an architectural interior and spatial design studio based in Bengaluru.

This repository contains both phases of the project:

| Project | Description | Guide |
|---|---|---|
| **Project 1** | Responsive frontend built with semantic HTML5, CSS3 (Grid, Flexbox, Container Queries), and Vanilla JavaScript | [Project - 1/README.md](./Project%20-%201/README.md) |
| **Project 2** | Complete Node.js, Express.js, MongoDB, and Mongoose backend seamlessly integrated with the existing Sora & Clay frontend | [Project - 2/README.md](./Project%20-%202/README.md) |

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Fetch API, accessible `<dialog>`, ARIA live feedback)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Configuration & Security:** `dotenv`, `cors`, server-side validation & sanitization, rate limiting, centralized error handling
- **Testing:** Node.js native test runner (`node --test`)

---

## Repository Structure

```text
.
├── Project - 1/          # Phase 1: Static responsive Sora & Clay frontend
│   ├── index.html
│   ├── styles/main.css
│   ├── scripts/app.js
│   ├── assets/images/
│   └── README.md
└── Project - 2/          # Phase 2: Full-stack app (Express API + MongoDB + integrated frontend)
    ├── public/           # Integrated Sora & Clay frontend
    ├── src/
    │   ├── config/       # Environment & MongoDB connection setup
    │   ├── controllers/  # Request handlers
    │   ├── middleware/   # Validation, rate limiting, error handling
    │   ├── models/       # Mongoose schemas (Project, Service, Material, Consultation, Contact)
    │   ├── routes/       # Express REST API routers
    │   ├── seeds/        # Idempotent database seed data
    │   ├── utils/        # ApiError, asyncHandler, sanitization helpers
    │   └── app.js
    ├── tests/            # Automated REST API & validation test suite
    ├── server.js
    ├── .env.example
    └── README.md
```

---

## Quick Start (Project 2 Full-Stack App)

1. **Navigate to Project 2 and install dependencies:**
   ```bash
   cd "Project - 2"
   npm install
   ```

2. **Configure environment variables:**
   Copy `Project - 2/.env.example` to `Project - 2/.env` and set `MONGODB_URI` (local MongoDB or MongoDB Atlas).

3. **Ensure MongoDB is running, then seed & start the server:**
   ```bash
   npm run seed
   npm start
   ```
   *(Initial seeding also runs automatically on server startup if collections are empty.)*

4. **Open in your browser:**
   ```text
   http://localhost:5000
   ```

5. **Run automated API tests:**
   ```bash
   npm test
   ```

---

## Core REST API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Server & MongoDB health check |
| `GET` | `/api/projects` | List portfolio projects (optional `?category=residential\|hospitality\|workspace`) |
| `GET` | `/api/projects/:id` | Retrieve full case study details by MongoDB ObjectId |
| `GET` | `/api/services` | Retrieve studio service tiers & estimator parameters |
| `GET` | `/api/materials` | Retrieve studio materiality library entries |
| `POST` | `/api/consultations` | Validate, deduplicate, and store consultation requests |
| `POST` | `/api/contact` | Validate, deduplicate, and store general studio inquiries |

For detailed request/response payloads, validation rules, database schemas, and Postman testing steps, see [Project - 2/README.md](./Project%20-%202/README.md).
