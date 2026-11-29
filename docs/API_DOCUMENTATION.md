# TaskPulse API Specification & Endpoints

Base URL: `http://localhost:5000`

---

## 1. System Health

### `GET /health`
Returns system status, active database engine, and table record counts.

**Response (200 OK):**
```json
{
  "status": "healthy",
  "service": "SWYNEX Backend API",
  "database": {
    "engine": "SQLite (Native Node.js)",
    "status": "connected",
    "projects": 2,
    "tasks": 4
  },
  "uptimeSeconds": 142,
  "timestamp": "2026-11-29T05:30:00.000Z"
}
```

---

## 2. Tasks Resource (Complete CRUD + Validation)

### `POST /api/v1/tasks`
Create a new task with input validation.

**Request Body:**
```json
{
  "projectId": "proj-1",
  "title": "Implement rate limiting middleware",
  "description": "Protect public endpoints against DoS bursts",
  "status": "BACKLOG",
  "priority": "HIGH",
  "assignee": "Sujinitha",
  "dueDate": "2026-12-15",
  "estimatedHours": 6
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "tsk-a1b2c3d4",
    "project_id": "proj-1",
    "title": "Implement rate limiting middleware",
    "description": "Protect public endpoints against DoS bursts",
    "status": "BACKLOG",
    "priority": "HIGH",
    "assignee": "Sujinitha",
    "due_date": "2026-12-15",
    "estimated_hours": 6,
    "created_at": "2026-11-29T05:30:00.000Z",
    "updated_at": "2026-11-29T05:30:00.000Z"
  }
}
```

**Validation Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title is required and must be a string" },
    { "field": "priority", "message": "Priority must be one of: LOW, MEDIUM, HIGH, CRITICAL" }
  ]
}
```

---

### `GET /api/v1/tasks`
List all tasks with filtering and pagination/sorting.

**Query Parameters:**
- `status`: Filter by status (`BACKLOG`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`)
- `priority`: Filter by priority (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`)
- `projectId`: Filter by project ID
- `search`: Case-insensitive text match on title or description
- `sortBy`: Column to sort by (`title`, `status`, `priority`, `created_at`)
- `order`: Sort order (`ASC` or `DESC`)

**Example:** `GET /api/v1/tasks?priority=HIGH&status=IN_PROGRESS`

---

### `GET /api/v1/tasks/:id`
Retrieve a single task.

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": { "id": "tsk-101", "title": "..." }
}
```

**Not Found Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Task with ID 'tsk-999' was not found"
}
```

---

### `PUT /api/v1/tasks/:id`
Full task update with validation.

**Request Body:**
```json
{
  "title": "Updated Task Title",
  "priority": "CRITICAL",
  "estimatedHours": 10
}
```

---

### `PATCH /api/v1/tasks/:id/status`
Partial update to transition task status.

**Request Body:**
```json
{
  "status": "DONE"
}
```

---

### `DELETE /api/v1/tasks/:id`
Remove task from database.

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": { "id": "tsk-101", "title": "..." }
}
```
