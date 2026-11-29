# Database Schema Specification

**Application:** TaskPulse  
**Database Engine:** SQLite (Native `node:sqlite` in Node.js)  
**Storage Path:** `./data/taskpulse.db`  
**Transaction Support:** ACID Compliant, WAL (Write-Ahead Logging) Mode enabled  

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    PROJECTS ||--o{ TASKS : "contains"

    PROJECTS {
        TEXT id PK "Primary Key (proj-xxxx)"
        TEXT title "Required, 3-100 characters"
        TEXT description "Project summary"
        TEXT status "PLANNING | ACTIVE | COMPLETED | ARCHIVED"
        TEXT created_at "ISO-8601 Timestamp"
        TEXT updated_at "ISO-8601 Timestamp"
    }

    TASKS {
        TEXT id PK "Primary Key (tsk-xxxx)"
        TEXT project_id FK "Foreign Key -> PROJECTS(id)"
        TEXT title "Required, 3-100 characters"
        TEXT description "Detailed task requirements"
        TEXT status "BACKLOG | IN_PROGRESS | IN_REVIEW | DONE"
        TEXT priority "LOW | MEDIUM | HIGH | CRITICAL"
        TEXT assignee "Assignee Name"
        TEXT due_date "ISO Date YYYY-MM-DD"
        REAL estimated_hours "Hours estimate (0 to 500)"
        TEXT created_at "ISO-8601 Timestamp"
        TEXT updated_at "ISO-8601 Timestamp"
    }
```

---

## 2. Table Definitions & Constraints

### 2.1 Table: `projects`

```sql
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' 
    CHECK(status IN ('PLANNING', 'ACTIVE', 'COMPLETED', 'ARCHIVED')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### 2.2 Table: `tasks`

```sql
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  project_id TEXT,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'BACKLOG' 
    CHECK(status IN ('BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE')),
  priority TEXT NOT NULL DEFAULT 'MEDIUM' 
    CHECK(priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  assignee TEXT,
  due_date TEXT,
  estimated_hours REAL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
```

---

## 3. Indexing Strategy

To guarantee query performance as records grow, the following B-Tree indexes are defined:

1. **`idx_tasks_project_id`**: Optimizes `JOIN` operations and queries filtering tasks by project (`WHERE project_id = ?`).
2. **`idx_tasks_status`**: Optimizes Kanban board column population (`WHERE status = 'IN_PROGRESS'`).
3. **`idx_tasks_priority`**: Accelerates priority sorting and critical bug filtering (`WHERE priority = 'CRITICAL'`).

```sql
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
```

---

## 4. Referential Integrity & Cascade Rules

- **Foreign Key Constraints:** Enforced via SQLite pragma `PRAGMA foreign_keys = ON;`.
- **Cascade Deletion:** If a project is deleted (`DELETE FROM projects WHERE id = ?`), all associated tasks are automatically purged through `ON DELETE CASCADE`.
- **Data Safety:** Write-Ahead Logging (`PRAGMA journal_mode = WAL;`) ensures non-blocking concurrent reads during write operations.
