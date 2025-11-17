# Donation Management Platform (MERN)

Separate folders for backend (Express + MongoDB) and frontend (React + Vite). Includes role-based auth (JWT), validation (Joi), and centralized error handling.

## Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)

## Setup

### 1) Backend
```
cd backend
npm install
cp .env.example .env   # On Windows: copy .env.example .env
# Edit .env to set MONGO_URI and JWT_SECRET
npm run dev
```
API will run at http://localhost:5000

### 2) Frontend
```
cd frontend
npm install
cp .env.example .env   # On Windows: copy .env.example .env
npm run dev
```
UI will run at http://localhost:5173

## API Overview
- POST /api/auth/register
- POST /api/auth/login
- GET  /api/auth/me  (Bearer token)
- POST /api/donations  (roles: donor, org, admin)
- GET  /api/donations/me
- GET  /api/donations    (roles: admin, org)

## Roles
- donor
- org
- admin

## Notes
- CORS allows frontend origin from CORS_ORIGIN in backend .env
- Validation errors return HTTP 400 with details
- Unauthorized/Forbidden: 401/403
- Central error handler returns JSON { message, details? }
