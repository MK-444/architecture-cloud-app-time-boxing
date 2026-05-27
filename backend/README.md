# Time Planner — Backend

Node.js + Express backend for the Time Planner application.  
Two data entities: **TimeBlock** and **Task** (Task belongs to TimeBlock).

## Getting started

```bash
npm install
npm start        # production
npm run dev      # development with nodemon
```

Server runs on `http://localhost:3000`.

---

## Data entities

### TimeBlock
| Field | Type | Required | Description |
|---|---|---|---|
| id | string (UUID) | auto | Unique identifier |
| title | string | ✅ | Name of the time block |
| date | string (YYYY-MM-DD) | ✅ | Date of the block |
| start_time | string (HH:MM) | ✅ | Start time |
| end_time | string (HH:MM) | ✅ | End time |
| description | string | ❌ | Optional notes |

### Task
| Field | Type | Required | Description |
|---|---|---|---|
| id | string (UUID) | auto | Unique identifier |
| timeblock_id | string (UUID) | ✅ | FK → TimeBlock.id |
| title | string | ✅ | Task name |
| priority | string (low/medium/high) | ❌ | Default: "medium" |
| estimated_minutes | number | ❌ | Estimated duration |
| is_done | boolean | ❌ | Default: false |

---

## API Endpoints

### TimeBlock

| Method | URL | Description |
|---|---|---|
| POST | /timeBlock/create | Create a new time block |
| GET  | /timeBlock/get?id= | Get a time block by id |
| GET  | /timeBlock/list | List time blocks (optionally filter by date) |
| POST | /timeBlock/update | Update a time block |
| POST | /timeBlock/delete | Delete a time block and its tasks |

### Task

| Method | URL | Description |
|---|---|---|
| POST | /task/create | Create a task linked to a time block |
| GET  | /task/get?id= | Get a task by id |
| GET  | /task/list | List tasks (optionally filter by timeblock_id) |
| POST | /task/update | Update a task |
| POST | /task/delete | Delete a task |

---

## Example requests

### Create a TimeBlock
```http
POST /timeBlock/create
Content-Type: application/json

{
  "title": "Morning Focus",
  "date": "2024-06-01",
  "start_time": "09:00",
  "end_time": "11:00",
  "description": "Deep work session"
}
```

### Create a Task
```http
POST /task/create
Content-Type: application/json

{
  "timeblock_id": "<timeblock-uuid>",
  "title": "Write report",
  "priority": "high",
  "estimated_minutes": 60
}
```

### List tasks for a TimeBlock
```http
GET /task/list?timeblock_id=<uuid>&pageIndex=0&pageSize=20
```

### Mark task as done
```http
POST /task/update
Content-Type: application/json

{
  "id": "<task-uuid>",
  "is_done": true
}
```
