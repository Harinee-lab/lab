# Content Management System (Multi-Role)

Full-stack CMS with multi-role authentication.

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth
- **Frontend**: React + Vite, React Router, Axios
- **Roles**: `admin`, `editor`, `author`, `viewer`

## 1. Backend Setup

```bash
cd backend
npm install
```

Create `.env` in `backend` based on `.env.example`:

```env
MONGO_URI=mongodb://localhost:27017/cms_db
JWT_SECRET=your_jwt_secret_here
PORT=5000
```

Run backend in dev mode:

```bash
npm run dev
```

Backend will start on `http://localhost:5000`.

## 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will start on `http://localhost:5173`.
The Vite dev server proxies `/api` to `http://localhost:5000`.

## 3. API Summary

- `POST /api/auth/register` – register user `{ name, email, password, role }`
- `POST /api/auth/login` – login, returns `{ token, user }`
- `GET /api/articles` – list articles (author sees own, other roles see all)
- `POST /api/articles` – create article (admin/editor/author)
- `PUT /api/articles/:id` – update article (admin/editor, or owning author)
- `DELETE /api/articles/:id` – delete article (admin/editor)

Attach JWT via `Authorization: Bearer <token>` header.

## 4. Roles Behavior

- **admin**: full access to all articles, can create/update/delete
- **editor**: can create/update/delete any article
- **author**: can create and update only own articles, cannot delete
- **viewer**: can only view article list

## 5. Default Frontend Flows

- Register any role from `/register`
- Login from `/login`
- After login, navigate to `/articles` to manage articles
