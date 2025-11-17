# Hospital Management (MERN)

Simple multi-role hospital management app.

- Backend: Node + Express + MongoDB (Mongoose), JWT auth
- Frontend: React + Vite, React Router, Axios

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # On Windows, just create .env manually based on .env.example
```

Edit `.env` and set:

- `MONGO_URI` e.g. `mongodb://localhost:27017/hospital_db`
- `JWT_SECRET` any random string
- `PORT` (optional, default 5000)

Run backend:

```bash
npm run dev
```

API will be at `http://localhost:5000/api`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

## Main Flows

- Register user (admin/doctor/patient):
  - UI: Register page
  - API: `POST /api/auth/register`

- Login:
  - UI: Login page
  - API: `POST /api/auth/login`

- Admin dashboard:
  - Add doctor: `POST /api/doctors` (creates `User` with role `doctor` + `Doctor` profile)
  - View doctors: `GET /api/doctors`

- Patient dashboard:
  - List doctors: `GET /api/doctors`
  - Schedule appointment: `POST /api/appointments`
  - View own appointments: `GET /api/appointments/me`

- Doctor dashboard:
  - View own appointments (for now same endpoint filtered by backend logic): `GET /api/appointments/me`

Auth is via JWT stored in memory + `Authorization: Bearer <token>` header handled by Axios instance and `AuthContext`.
