# Collaborative To-Do List — Full Stack

A starter full-stack task manager built with React + Vite, Express, MongoDB, and JWT authentication in an HttpOnly cookie.

## Requirements
- Node.js 18+
- MongoDB local service or MongoDB Atlas connection string

## 1. Backend setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Edit `backend/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.

Backend runs at `http://localhost:5000`.

## 2. Frontend setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL, normally `http://localhost:5173`.

## Demo workflow
1. Register a new account.
2. Log in.
3. Add, edit, complete, filter, and delete tasks.
4. Log out and log back in to verify that tasks persist in MongoDB.

## API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/health`

All task routes require a valid login cookie and only return or modify tasks owned by the signed-in user.

## Important security notes
- Passwords are hashed with bcryptjs.
- The JWT is stored in an HttpOnly cookie, not localStorage.
- The backend verifies authentication and task ownership on every protected request.
- For production, use HTTPS, set `COOKIE_SECURE=true`, use a strong unique `JWT_SECRET`, configure an exact frontend origin, and consider CSRF protection appropriate to your deployment.
- This project is an educational starter. Review and harden it before public deployment.
