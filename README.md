# TaskFlow – Scalable REST API + React Frontend

> Full-stack task management app with JWT authentication, role-based access control, and a polished React UI.

---

## 🗂️ Project Structure

```
taskflow/
├── backend/           # Node.js + Express + PostgreSQL API
│   ├── src/
│   │   ├── app.js             # Express app entry point
│   │   ├── config/
│   │   │   ├── db.js          # PostgreSQL pool
│   │   │   └── migrate.js     # DB schema + seed
│   │   ├── controllers/       # Route logic
│   │   ├── middleware/        # Auth, error handling, validation
│   │   ├── models/            # DB query abstractions
│   │   ├── routes/            # API route definitions
│   │   ├── utils/             # JWT, logger, response helpers
│   │   └── validators/        # express-validator rules
│   ├── .env.example
│   └── package.json
├── frontend/          # React.js SPA
│   ├── src/
│   │   ├── pages/             # Login, Register, Dashboard, Tasks, Admin
│   │   ├── components/        # Layout (sidebar + nav)
│   │   ├── context/           # AuthContext (JWT state)
│   │   └── services/          # Axios API client
│   ├── public/
│   └── package.json
├── docker-compose.yml
├── POSTMAN_COLLECTION.json
└── SCALABILITY.md
```

---

## ⚙️ Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

---

## 🚀 Quick Start

### 1. Clone & Setup Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials
npm install
```

### 2. Create Database & Run Migration

```bash
# Create DB in psql
psql -U postgres -c "CREATE DATABASE taskflow_db;"

# Run migration (creates tables + seeds admin user)
npm run migrate
```

### 3. Start Backend

```bash
npm run dev      # Development (nodemon)
npm start        # Production
```

Backend runs at: `http://localhost:5000`
Swagger docs: `http://localhost:5000/api-docs`

### 4. Setup & Start Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🐳 Docker (Optional)

```bash
# From project root
docker-compose up --build
```

This starts: PostgreSQL + Backend + Frontend

---

## 🔐 Default Credentials

| Role  | Email                  | Password   |
|-------|------------------------|------------|
| Admin | admin@taskflow.com     | Admin@123  |

---

## 📡 API Endpoints

### Auth (`/api/v1/auth`)

| Method | Endpoint      | Auth | Description         |
|--------|---------------|------|---------------------|
| POST   | /register     | ✗    | Register new user   |
| POST   | /login        | ✗    | Login, get tokens   |
| POST   | /refresh      | ✗    | Refresh access token|
| POST   | /logout       | ✓    | Logout              |
| GET    | /profile      | ✓    | Get own profile     |

### Tasks (`/api/v1/tasks`)

| Method | Endpoint      | Auth | Description              |
|--------|---------------|------|--------------------------|
| GET    | /             | ✓    | List tasks (paginated)   |
| POST   | /             | ✓    | Create task              |
| GET    | /:id          | ✓    | Get single task          |
| PUT    | /:id          | ✓    | Update task              |
| DELETE | /:id          | ✓    | Delete task              |
| GET    | /stats        | ✓    | Task statistics          |

### Admin (`/api/v1/admin`) — Admin only

| Method | Endpoint      | Auth | Description              |
|--------|---------------|------|--------------------------|
| GET    | /stats        | ✓    | Dashboard stats          |
| GET    | /users        | ✓    | List all users           |
| GET    | /users/:id    | ✓    | Get user by ID           |
| PUT    | /users/:id    | ✓    | Update user              |
| DELETE | /users/:id    | ✓    | Delete user              |

---

## 🔒 Security Features

- **bcryptjs** password hashing (12 salt rounds)
- **JWT** access tokens (7d) + refresh tokens (30d) stored in DB
- **Helmet** for HTTP security headers
- **express-rate-limit** — 100 req/15min general, 20 req/15min on auth routes
- **express-validator** for all input validation and sanitization
- **CORS** restricted to configured client URL
- Request body size limited to 10kb

---

## 🗄️ Database Schema

```sql
users
  id UUID PK, name, email (unique), password (hashed),
  role (user|admin), is_active, created_at, updated_at

refresh_tokens
  id UUID PK, user_id FK→users, token, expires_at, created_at

tasks
  id UUID PK, title, description, status (todo|in_progress|done),
  priority (low|medium|high), due_date, user_id FK→users,
  created_at, updated_at
```

---

## 🛠️ Tech Stack

**Backend:** Node.js, Express.js, PostgreSQL, JWT, bcryptjs, Winston, Swagger UI  
**Frontend:** React.js, React Router v6, Axios, Context API  
**DevOps:** Docker, docker-compose
