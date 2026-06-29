# Watahapath Backend API

REST API powering both the Watahapath web app (React) and the upcoming
Watahapath mobile app. Built with Node.js, Express, and MongoDB.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT authentication (works identically for web and mobile clients)
- bcryptjs for password hashing
- express-validator for input validation
- Cloudinary for image uploads (products, avatars)

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and fill in:
- `MONGO_URI` — your MongoDB connection string (local or MongoDB Atlas free tier)
- `JWT_SECRET` — any long random string (min 32 characters)
- `CLOUDINARY_*` — only needed once you add product image uploads

## Run

```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

Server starts on `http://localhost:5000` by default.
Health check: `GET http://localhost:5000/api/health`

## Create the first admin account

Since admins can't self-register through the API (by design — only
customers and producers can sign up themselves), run:

```bash
npm run seed
```

This creates:
```
Email:    admin@watahapath.lk
Password: Admin@12345
```

**Change this password immediately after your first login.**

## API Endpoints (Phase 1 — Auth)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register as customer or producer |
| POST | `/api/auth/login` | Public | Login, returns JWT + user |
| GET | `/api/auth/me` | Private | Get current logged-in user |
| PUT | `/api/auth/profile` | Private | Update name/phone/address/avatar |
| PUT | `/api/auth/change-password` | Private | Change password |

All endpoints are also available under `/api/v1/auth/...` (versioned).
The unversioned `/api/auth/...` path exists so the current React
frontend works without modification — remove it once the frontend
is updated to call the versioned routes.

## Response Shape

Every endpoint returns this consistent shape — relied on by both
web and mobile clients:

**Success:**
```json
{
  "success": true,
  "message": "ලියාපදිංචිය සාර්ථකයි",
  "data": { "token": "...", "user": { ... } }
}
```

**Error:**
```json
{
  "success": false,
  "message": "ඊමේල් හෝ මුරපදය වැරදිය",
  "errors": null
}
```

**Validation error (422):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "password", "message": "Password must be at least 6 characters" }
  ]
}
```

## Auth Flow Notes

- Producers default to `status: "pending"` on registration. They can
  log in and see their dashboard, but `requireApprovedProducer`
  middleware (in `middleware/roleCheck.js`) blocks them from creating
  products until an admin approves them.
- Customers and admins default to `status: "active"`.
- JWT contains `{ id, role }` and expires per `JWT_EXPIRE` (default 30 days).
- Every protected route re-fetches the user from the database on each
  request (see `middleware/auth.js`) rather than trusting stale token
  data — so an admin deactivating a user takes effect immediately,
  even with a still-valid token.

## What's Next

This is Phase 1 (Auth). Coming next: Product CRUD, Order management,
Admin user management, and Cloudinary image upload — following the
same controller → route → middleware pattern established here.
