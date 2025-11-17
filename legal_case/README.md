# Legal Case Management System

Full-stack legal case management system with multi-role authentication.

- Backend: Node.js + Express + MongoDB + JWT
- Frontend: React + Vite + React Router

## 1. Setup Backend

```bash
cd backend
npm install
cp .env.example .env   # On Windows, manually create .env from .env.example
# edit .env to set MONGO_URI, JWT_SECRET, CLIENT_ORIGIN
npm run dev            # or: npm start
```

Backend runs by default on `http://localhost:5000`.

## 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs by default on `http://localhost:5173`.

If backend URL is different, create `.env` in `frontend` with:

```bash
VITE_API_BASE=http://localhost:5000/api
```

## 3. Basic Flows

- Register a user with role `ADMIN`, `LAWYER`, `STAFF`, or `CLIENT`.
- Login to get a JWT stored in local storage.
- Access `/dashboard`:
  - `ADMIN` / `LAWYER` / `STAFF` can create and update cases.
  - `ADMIN` can delete cases.
  - `CLIENT` sees only their own cases.

This is a minimal working base; you can extend it with more fields, advanced permissions, and UI improvements.
