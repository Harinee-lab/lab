# Car Rental Service API

## Setup
- Copy `.env.example` to `.env` and fill values.
- Install deps: `npm install`
- Run dev: `npm run dev`
- Seed admin: `npm run seed:admin`

## Roles
- admin, manager, agent, customer

## Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/cars` public
- `POST /api/cars` admin/manager
- `PUT /api/cars/:id` admin/manager
- `DELETE /api/cars/:id` admin/manager
- `GET /api/bookings` auth (admin/manager see all)
- `POST /api/bookings` auth
- `PUT /api/bookings/:id/status` admin/manager/agent
- `GET /api/admin/users` admin
- `PUT /api/admin/users/:id/role` admin
- `DELETE /api/admin/users/:id` admin
