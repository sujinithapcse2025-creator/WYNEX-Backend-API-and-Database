# SWYNEX Technologies Internship - Task 2: Backend API and Database

[![SWYNEX Internship](https://img.shields.io/badge/SWYNEX-Task%202%20Submission-blue.svg)](https://swynex.com)
[![Status](https://img.shields.io/badge/Status-Completed-success.svg)]()
[![Database](https://img.shields.io/badge/Database-SQLite%20(Native%20WAL)-blue.svg)]()
[![Tests](https://img.shields.io/badge/Tests-12%2F12%20Passing-brightgreen.svg)]()

Welcome to the **SWYNEX Backend API and Database** repository, developed for **Task 2: Backend API and Database** of the SWYNEX Technologies Full-Stack Internship.

---

## 📌 Task Overview

- **Task Name:** Task 2 – Backend API and Database
- **Objective:** Implement the backend and persistence layer for the planned application (TaskPulse). Include at least one complete resource with full input validation, error handling, and database persistence.
- **Repository URL:** `https://github.com/sujinithapcse2025-creator/WYNEX-Backend-API-and-Database`
- **Key Deliverables:**
  1. Relational database persistence layer with foreign keys, indexing, and WAL mode.
  2. Complete CRUD resource (`Tasks`) with comprehensive multi-layer validation.
  3. Relational resource (`Projects`) with cascade deletes.
  4. Automated integration test suite covering positive and negative validation scenarios (12/12 passing).
  5. API documentation and Postman collection.

---

## 🏗️ System Architecture & Database Design

TaskPulse uses an event-driven Express.js REST API with a zero-configuration SQLite persistence layer powered by native `node:sqlite`.

### Entity Relationship Model

```mermaid
erDiagram
    PROJECTS ||--o{ TASKS : "contains"

    PROJECTS {
        TEXT id PK
        TEXT title
        TEXT description
        TEXT status "PLANNING | ACTIVE | COMPLETED | ARCHIVED"
        TEXT created_at
        TEXT updated_at
    }

    TASKS {
        TEXT id PK
        TEXT project_id FK
        TEXT title
        TEXT description
        TEXT status "BACKLOG | IN_PROGRESS | IN_REVIEW | DONE"
        TEXT priority "LOW | MEDIUM | HIGH | CRITICAL"
        TEXT assignee
        TEXT due_date
        REAL estimated_hours
        TEXT created_at
        TEXT updated_at
    }
```

*For complete schema definitions and indexing strategies, see [`docs/DATABASE_SCHEMA.md`](./docs/DATABASE_SCHEMA.md).*

---

## 🛡️ Input Validation Layer

The `Tasks` resource features strict validation middleware (`src/middleware/validator.js`) enforcing:

| Field | Rule | Error Condition | Status Code |
| :--- | :--- | :--- | :---: |
| **`title`** | Required string, 3 to 100 characters | Missing, non-string, or length outside boundary | `400 Bad Request` |
| **`status`** | Enum: `['BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']` | Non-matching status string | `400 Bad Request` |
| **`priority`** | Enum: `['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']` | Non-matching priority string | `400 Bad Request` |
| **`dueDate`** | ISO-8601 Date format (`YYYY-MM-DD`) | Invalid regex match or non-existent date | `400 Bad Request` |
| **`estimatedHours`**| Number between `0` and `500` | Non-numeric or out-of-range value | `400 Bad Request` |
| **`projectId`** | Foreign Key constraint | References non-existent project ID | `404 Not Found` |

### Sample Validation Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title must be at least 3 characters long" },
    { "field": "priority", "message": "Priority must be one of: LOW, MEDIUM, HIGH, CRITICAL" }
  ]
}
```

---

## 📡 REST API Route Table

| Method | Endpoint | Description | Validation |
| :--- | :--- | :--- | :---: |
| `GET` | `/health` | Server health and database connection stats | N/A |
| `GET` | `/api/v1/tasks` | List tasks (supports `?status=&priority=&search=&sortBy=`) | Query Sanitization |
| `POST` | `/api/v1/tasks` | Create a new task | Full Validation |
| `GET` | `/api/v1/tasks/:id` | Fetch task by ID | ID Lookup (404 on miss) |
| `PUT` | `/api/v1/tasks/:id` | Update entire task record | Full Validation |
| `PATCH`| `/api/v1/tasks/:id/status` | Update task status | Status Enum Validation |
| `DELETE`| `/api/v1/tasks/:id` | Delete task from database | ID Lookup (404 on miss) |
| `GET` | `/api/v1/projects` | List all projects with task counts | N/A |
| `POST` | `/api/v1/projects` | Create a project | Title Validation |
| `DELETE`| `/api/v1/projects/:id` | Delete project + cascade child tasks | Foreign Key Cascade |

*See [`docs/API_DOCUMENTATION.md`](./docs/API_DOCUMENTATION.md) for full cURL examples and payload schemas.*

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher; Node 22/24 recommended for native SQLite)
- npm or pnpm

### 1. Installation
```bash
git clone https://github.com/sujinithapcse2025-creator/WYNEX-Backend-API-and-Database.git
cd WYNEX-Backend-API-and-Database
npm install
```

### 2. Seed Database
Populate initial demo projects and tasks:
```bash
npm run seed
```

### 3. Start the Server
```bash
# Start in production mode
npm start

# Or start in live-reload development mode
npm run dev
```
The server will boot at `http://localhost:5000`.

### 4. Run Automated Integration Tests
Verify all endpoints and validation scenarios:
```bash
npm test
```

**Test Execution Output:**
```text
=======================================================
🧪 Starting TaskPulse API & Validation Integration Tests
=======================================================

  ✅ PASS: GET /health returns 200 and healthy DB connection
  ✅ PASS: POST /api/v1/projects creates a project
  ✅ PASS: POST /api/v1/tasks rejects missing title with 400 Bad Request
  ✅ PASS: POST /api/v1/tasks rejects invalid priority enum with 400 Bad Request
  ✅ PASS: POST /api/v1/tasks rejects non-ISO date format with 400 Bad Request
  ✅ PASS: POST /api/v1/tasks creates valid task with 201 Created
  ✅ PASS: GET /api/v1/tasks/:id retrieves the persisted task
  ✅ PASS: GET /api/v1/tasks successfully filters by status & priority
  ✅ PASS: PUT /api/v1/tasks/:id updates task details
  ✅ PASS: PATCH /api/v1/tasks/:id/status transitions status to DONE
  ✅ PASS: DELETE /api/v1/tasks/:id removes the task
  ✅ PASS: GET /api/v1/tasks/:id returns 404 after deletion

=======================================================
📊 Test Summary: 12 Passed, 0 Failed
=======================================================
```

---

## 📂 Project Structure

```
SWYNEX-Backend-API-and-Database/
├── .env.example
├── .gitignore
├── README.md
├── package.json
├── data/                    # Persistent SQLite database store
│   └── taskpulse.db
├── docs/
│   ├── API_DOCUMENTATION.md # Complete endpoints guide
│   ├── DATABASE_SCHEMA.md   # SQL schema & ER diagrams
│   └── postman_collection.json # Ready-to-import Postman collection
├── src/
│   ├── server.js            # Express server entrypoint
│   ├── controllers/
│   │   ├── projectController.js
│   │   └── taskController.js # Complete resource CRUD
│   ├── database/
│   │   ├── db.js            # Native SQLite connection & migrations
│   │   └── seed.js          # Sample data seeder
│   ├── middleware/
│   │   └── validator.js     # Request validation rules
│   └── routes/
│       ├── healthRoutes.js
│       ├── projectRoutes.js
│       └── taskRoutes.js
└── test/
    └── api.test.js          # Automated end-to-end integration tests
```

---

## 👤 Author & Acknowledgements
- **Author:** Sujinitha (SWYNEX Full-Stack Intern)
- **Repository:** `sujinithapcse2025-creator/WYNEX-Backend-API-and-Database`
- **Internship Host:** [SWYNEX Technologies](https://www.linkedin.com/company/swynex-technologies)
- **Task:** Task 2 – Backend API and Database
