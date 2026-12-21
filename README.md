# TaskFlow

TaskFlow is a task management web app. A user registers, logs in and manages only their own tasks: create, edit, delete, prioritise, set due dates, search and filter, and track progress on a dashboard.

The backend is a Django REST API and the frontend is a React (Vite) single-page app. They run as two separate programs and talk over HTTP using JSON.

I built TaskFlow as my SDE internship screening assignment. My goal was a real, working full-stack application rather than a simple to-do list, so I focused on user-specific data, validation, a clean API and a responsive interface. I set up and ran the project, tested every feature and customised the UI. I used AI assistants (Claude and GitHub Copilot) for parts of the code, and I reviewed the code and understand how it works.

## Features

- Register, log in and log out (token authentication)
- Create, view, edit and delete tasks
- Status: Pending, In Progress or Completed; complete a task with one click
- Priority (High / Medium / Low) and optional due date, with overdue highlighting
- Search by title; filter by status and priority
- Dashboard with total, pending, in progress, completed and overdue counts, task distribution, upcoming deadlines, priority tasks and recent activity
- Responsive layout (desktop, tablet, mobile)
- Loading, empty and error states
- Each user can only see and change their own tasks

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Python, Django 5.2, Django REST Framework, Token Authentication |
| Database | SQLite |
| Frontend | React, Vite, React Router, Axios, CSS |
| Tools | Git, GitHub, VS Code, Postman |

## How it works

```
React (Vite)  --HTTP + JSON, Authorization: Token <key>-->  Django + DRF  -->  SQLite
```

Example, creating a task:

1. The user submits the task form in React.
2. The API service sends `POST /api/tasks/` with the token in the header.
3. Django routes the request to `TaskViewSet` and DRF identifies the user from the token.
4. `TaskSerializer` validates the data.
5. The task is saved with `owner = request.user`. The owner is never taken from the request body.
6. The API returns `201 Created` and React refreshes the list.

Users can only reach their own tasks because `get_queryset()` always filters by `owner=request.user`. Another user's task returns `404`.

## Project structure

```
taskflow/
├── backend/
│   ├── config/      settings, root urls, error handler
│   ├── accounts/    register, login, logout, current user
│   └── tasks/       Task model, serializer, viewset, tests
├── frontend/
│   └── src/
│       ├── api/         axios client and services
│       ├── components/  reusable UI components
│       ├── context/     auth and toast state
│       ├── hooks/       useAuth, useTasks, useDebounce
│       ├── pages/       Login, Register, Dashboard, Tasks
│       ├── utils/       constants and helpers
│       └── styles/      CSS
└── docs/screenshots/
```

## Setup

Requirements: Python 3.10+, Node.js 18+, Git.

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env         # macOS/Linux: cp .env.example .env
python manage.py migrate
```

### Frontend

```bash
cd frontend
npm install
copy .env.example .env         # macOS/Linux: cp .env.example .env
```

## Run

Use two terminals.

```bash
# Terminal 1: API on http://localhost:8000
cd backend
python manage.py runserver

# Terminal 2: app on http://localhost:5173
cd frontend
npm run dev
```

Open http://localhost:5173 and create an account.

## Tests

```bash
cd backend
python manage.py test
```

37 tests cover task create, update, delete and completion, search and filtering, validation, authentication, and access control between users.

## API

Base URL: `http://localhost:8000/api`. Every endpoint except register and login needs the header `Authorization: Token <key>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register/` | Create an account, returns `{token, user}` |
| POST | `/auth/login/` | Log in, returns `{token, user}` |
| POST | `/auth/logout/` | Invalidate the token |
| GET | `/auth/me/` | Current user |
| GET | `/tasks/` | List own tasks. Query params: `search`, `status`, `priority` |
| POST | `/tasks/` | Create a task |
| GET | `/tasks/{id}/` | Get one task |
| PUT / PATCH | `/tasks/{id}/` | Update a task |
| DELETE | `/tasks/{id}/` | Delete a task |
| PATCH | `/tasks/{id}/toggle/` | Toggle completed / pending |
| GET | `/tasks/stats/` | `{total, pending, in_progress, completed}` |

Task fields: `title` (required, max 200 characters), `description`, `priority` (`high`, `medium`, `low`), `status` (`pending`, `in_progress`, `completed`), `due_date` (`YYYY-MM-DD`). The server sets `completed_at` when a task is completed and clears it if the task is reopened.

Errors always look like this, with status `400`, `401` or `404`:

```json
{ "message": "Validation failed.", "errors": { "title": ["This field may not be blank."] } }
```


## Screenshots

### Mobile

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-login.png" width="200" alt="Login" /><br />Login</td>
    <td align="center"><img src="docs/screenshots/mobile-register.png" width="200" alt="Register" /><br />Register</td>
    <td align="center"><img src="docs/screenshots/mobile-dashboard.png" width="200" alt="Dashboard" /><br />Dashboard</td>
    <td align="center"><img src="docs/screenshots/mobile-menu.png" width="200" alt="Menu" /><br />Menu</td>
  </tr>
</table>
## Author

YOUR NAME · https://github.com/Swapnilanuse111/taskflow
