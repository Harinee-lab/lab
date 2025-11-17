# Helpdesk Ticket System

Full-stack helpdesk ticket system with:

- **Backend**: Node.js, Express, MongoDB, JWT auth, roles (`admin`, `agent`, `user`).
- **Frontend**: React + Vite, login/register, dashboard, ticket CRUD.

## 1. Prerequisites

- Node.js 18+
- MongoDB running locally or in the cloud

## 2. Backend setup

```bash
cd backend
cp .env.example .env   # on Windows: copy .env.example .env
# edit .env and set MONGO_URI, JWT_SECRET if needed
npm install
npm run dev
```

Backend runs by default on `http://localhost:5000`.

## 3. Frontend setup

```bash
cd frontend
npm install
# optional: set VITE_API_URL if backend URL is different
npm run dev
```

Frontend runs on `http://localhost:5173`.

## 4. Auth roles

- Choose role at registration: `user`, `agent`, or `admin`.
- **user**: can create and view their own tickets.
- **agent**: can see tickets they created or assigned to them, change status.
- **admin**: full control, including delete tickets.

## 5. API base URL

- Frontend uses `VITE_API_URL` env var.
- If not set, defaults to `http://localhost:5000`.
