# TeachBlog

TeachBlog is a full-stack blog platform built with FastAPI, PostgreSQL, React, Tailwind CSS, and JWT authentication. It includes a public blog, user accounts, comments with replies, reviews, reactions, contact and About pages, a full admin dashboard, Google sign-in, and a live AI assistant called `Snail Bot`.

This README is written as a full step-by-step setup guide so a new developer can install, run, test, and understand the project without guessing.

## 1. Project Overview

TeachBlog is split into two apps:

- `backend/`: FastAPI API, database models, auth, admin endpoints, uploads, and seed scripts
- `frontend/`: React app with the public website, profile pages, admin dashboard, Google auth UI, WhatsApp button, and `Snail Bot`

Main capabilities:

- User registration and login with JWT access and refresh tokens
- Google sign-in
- Public blog listing and blog detail pages
- Categories and tags
- Post comments with nested replies
- Post reviews with 1 to 5 stars
- Post reactions: `like`, `heart`, `dislike`
- Profile management with avatar upload
- About page and Contact form
- Admin dashboard for users, posts, taxonomy, moderation, messages, and About content
- Image upload support
- Seed data for a realistic demo database
- AI site assistant (`Snail Bot`) powered by DeepSeek through the backend
- Floating WhatsApp contact button

## 2. Tech Stack

### Backend

- FastAPI
- SQLAlchemy 2
- Alembic
- PostgreSQL
- Pydantic 2
- `python-jose` for JWT
- `passlib` and `bcrypt` for password hashing
- `python-multipart` for uploads
- `google-auth` for Google sign-in token verification
- OpenAI SDK configured against DeepSeek API

### Frontend

- React
- React Router
- Tailwind CSS
- Axios
- Zustand
- React Hook Form
- Zod
- Lucide React
- Vite

## 3. Project Structure

```text
project-root/
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── seed/
│   │   └── main.py
│   ├── tests/
│   ├── .env.example
│   ├── alembic.ini
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── store/
│   │   └── utils/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 4. Features by Area

### Public Website

- Homepage with featured and latest posts
- Blog list with filtering and search support
- Blog detail page with:
  - full content
  - reactions
  - comments
  - nested replies
  - reviews
  - related posts
- About page
- Contact page

### Registered User Features

- Register and log in
- Google sign-in
- Update profile and avatar
- Post comments
- Reply to comments
- Edit or delete own comments
- Submit one review per post
- React to blog posts

### Admin Features

- Dashboard with totals and recent activity
- User management
- Post creation and editing
- Category and tag management
- Comment and review moderation
- Contact inbox
- About page content editor

### AI and Communication

- `Snail Bot` for blog-related questions
- Backend-proxied DeepSeek streaming responses
- WhatsApp floating contact button

## 5. Prerequisites

Install these before starting:

- Python `3.11+` recommended
- Node.js `20+` recommended
- npm
- PostgreSQL `15+` recommended
- Git

You should also have:

- a PostgreSQL user that can create a database
- an optional Google OAuth Web Client ID if you want Google sign-in
- an optional DeepSeek API key if you want `Snail Bot`

## 6. Quick Start

If you want the shortest path, follow these steps in order.

### Step 1. Open the Project

```powershell
cd G:\blog_website_fastapi
```

### Step 2. Create the PostgreSQL Database

Create a database named `teachblog`.

Example using `psql`:

```sql
CREATE DATABASE teachblog;
```

If your PostgreSQL username, password, host, or port are different, update the backend `.env` later.

### Step 3. Configure the Backend Environment

Copy the example file:

```powershell
Copy-Item backend\.env.example backend\.env
```

Update `backend/.env` with your real values, especially:

- `DATABASE_URL`
- `SECRET_KEY`
- `GOOGLE_CLIENT_ID` if using Google sign-in
- `DEEPSEEK_API_KEY` if using `Snail Bot`

### Step 4. Create a Virtual Environment

```powershell
cd backend
python -m venv .venv
```

Activate it on PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### Step 5. Install Backend Dependencies

```powershell
pip install -r requirements.txt
```

### Step 6. Run Database Migrations

From the `backend/` folder:

```powershell
alembic upgrade head
```

### Step 7. Seed the Database

From the `backend/` folder:

```powershell
python -m app.seed.seed_data
```

This creates realistic demo data including users, categories, tags, posts, comments, reviews, reactions, contact messages, and About page content.

### Step 8. Configure the Frontend Environment

Open a new terminal in the project root and copy the frontend env file:

```powershell
cd G:\blog_website_fastapi
Copy-Item frontend\.env.example frontend\.env
```

The default frontend API URL is already correct for local development:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

### Step 9. Install Frontend Dependencies

```powershell
cd frontend
npm install
```

### Step 10. Start the Backend Server

Open a terminal inside `backend/`, activate the virtual environment if needed, then run:

```powershell
uvicorn app.main:app --reload
```

Backend URLs:

- API root: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- API docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- Versioned API prefix: [http://127.0.0.1:8000/api/v1](http://127.0.0.1:8000/api/v1)

### Step 11. Start the Frontend Server

Open a terminal inside `frontend/` and run:

```powershell
npm run dev
```

Frontend URL:

- Website: [http://127.0.0.1:5151](http://127.0.0.1:5151)

### Step 12. Log In With Demo Accounts

Default seeded credentials:

- Admin
  - Email: `admin@teachblog.com`
  - Password: `Admin@12345`
- Normal user
  - Email: `user1@teachblog.com`
  - Password: `User@12345`

## 7. Step-by-Step Full Setup From Scratch

This is the full installation order for a new machine:

1. Install Python, Node.js, npm, and PostgreSQL.
2. Create the PostgreSQL database `teachblog`.
3. Copy `backend/.env.example` to `backend/.env`.
4. Set `DATABASE_URL` in `backend/.env`.
5. Create and activate the Python virtual environment.
6. Install backend packages with `pip install -r requirements.txt`.
7. Run `alembic upgrade head`.
8. Run `python -m app.seed.seed_data`.
9. Copy `frontend/.env.example` to `frontend/.env`.
10. Install frontend packages with `npm install`.
11. Run the backend with `uvicorn app.main:app --reload`.
12. Run the frontend with `npm run dev`.
13. Open [http://127.0.0.1:5151](http://127.0.0.1:5151).
14. Sign in with the seeded admin or user account.

## 8. Environment Variables

### Backend `.env`

Copy from `backend/.env.example`.

| Variable | Required | Description |
|---|---|---|
| `APP_NAME` | No | FastAPI app title |
| `DEBUG` | No | Enables debug mode |
| `SECRET_KEY` | Yes | JWT signing secret |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | Access token lifetime |
| `REFRESH_TOKEN_EXPIRE_DAYS` | No | Refresh token lifetime |
| `CORS_ORIGINS` | Yes | Allowed frontend origins, comma-separated |
| `UPLOAD_DIR` | No | Local uploads folder |
| `DEFAULT_ADMIN_EMAIL` | No | Seeded admin email |
| `DEFAULT_ADMIN_PASSWORD` | No | Seeded admin password |
| `DEEPSEEK_BASE_URL` | No | DeepSeek API base URL |
| `DEEPSEEK_API_KEY` | Optional | Required for `Snail Bot` |
| `DEEPSEEK_MODEL` | No | Model name for assistant |
| `ASSISTANT_NAME` | No | Display name for AI assistant |
| `WHATSAPP_NUMBER` | No | Floating WhatsApp button number |
| `GOOGLE_CLIENT_ID` | Optional | Required for Google sign-in |

### Frontend `.env`

Copy from `frontend/.env.example`.

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Yes | Backend API base URL |

## 9. Seed Data

The seed script is designed to give you a realistic demo instead of an empty project.

By default it targets a large dataset, including:

- default admin account
- multiple normal users
- categories
- tags
- About page content
- many blog posts with remote image URLs
- comments
- nested-ready discussion data
- reviews
- reactions
- contact messages

Important notes:

- On a fresh database, the script targets `300` seeded posts by default
- The post count can be changed with `TEACHBLOG_SEED_POST_COUNT`
- The seed script is meant for local development and demo use
- Uploaded local images live under `backend/uploads/`

Example custom seed count in PowerShell:

```powershell
$env:TEACHBLOG_SEED_POST_COUNT=100
python -m app.seed.seed_data
```

## 10. Available Local URLs

### Frontend

- Main site: [http://127.0.0.1:5151](http://127.0.0.1:5151)
- Login: [http://127.0.0.1:5151/login](http://127.0.0.1:5151/login)
- Register: [http://127.0.0.1:5151/register](http://127.0.0.1:5151/register)
- Admin: [http://127.0.0.1:5151/admin](http://127.0.0.1:5151/admin)

### Backend

- Root: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- Swagger docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- ReDoc: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

## 11. Main User Flows

### Visitor

1. Open the website.
2. Browse posts on the homepage or blog page.
3. Filter by category or tag.
4. Read About page and Contact page.
5. Open a blog detail page.

### Registered User

1. Register or sign in.
2. Update profile information.
3. Open a blog post.
4. React with `like`, `heart`, or `dislike`.
5. Add a comment.
6. Reply to another comment.
7. Edit or delete own comment.
8. Submit one review per post.

### Admin

1. Sign in with the admin account.
2. Open `/admin`.
3. Manage users.
4. Create or edit posts.
5. Manage categories and tags.
6. Moderate comments and reviews.
7. Review contact messages.
8. Update the About page.
9. Use the `View Site` action to jump back to the public website.

## 12. Google Sign-In Setup

Google sign-in works only when `GOOGLE_CLIENT_ID` is configured on the backend.

### What you need

- a Google Cloud OAuth 2.0 Web Client ID

### Backend setup

Add this to `backend/.env`:

```env
GOOGLE_CLIENT_ID=your-google-web-client-id
```

### Required Google Cloud Console settings

In your Google Cloud OAuth client, add these exact authorized JavaScript origins for local development:

- `http://127.0.0.1:5151`
- `http://localhost:5151`

Important:

- `127.0.0.1` and `localhost` are different origins
- do not include `/login` or `/register`
- if you see `Error 400: origin_mismatch`, this origin setup is the first thing to check

## 13. Snail Bot Setup

`Snail Bot` is a real streaming assistant powered from the backend through DeepSeek.

### To enable it

Add your DeepSeek key to `backend/.env`:

```env
DEEPSEEK_API_KEY=your-deepseek-key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat
ASSISTANT_NAME=Snail Bot
```

### What it does

- streams responses in real time
- stays fixed across the site
- answers only TeachBlog and blog-related questions
- starts fresh for new users

### Backend endpoint

- `GET /api/v1/assistant/config`
- `POST /api/v1/assistant/stream`

## 14. WhatsApp Button Setup

The floating WhatsApp button uses the backend-configured phone number.

Set this in `backend/.env`:

```env
WHATSAPP_NUMBER=923470983567
```

Use the full international format without spaces or `+` in the stored env value if you want the current setup behavior to remain consistent.

## 15. API Overview

Main route groups:

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/google`
- `GET /api/v1/auth/google/config`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

### Users

- `GET /api/v1/users/me`
- `PUT /api/v1/users/me`
- `PUT /api/v1/users/me/password`
- avatar upload support

### Posts

- `GET /api/v1/posts`
- `GET /api/v1/posts/{slug}`
- `POST /api/v1/posts`
- `PUT /api/v1/posts/{id}`
- `DELETE /api/v1/posts/{id}`

### Taxonomy

- `GET /api/v1/categories`
- `POST /api/v1/categories`
- `PUT /api/v1/categories/{id}`
- `DELETE /api/v1/categories/{id}`
- `GET /api/v1/tags`
- `POST /api/v1/tags`
- `PUT /api/v1/tags/{id}`
- `DELETE /api/v1/tags/{id}`

### Comments, Replies, Reviews, Reactions

- `GET /api/v1/posts/{post_id}/comments`
- `POST /api/v1/posts/{post_id}/comments`
- `PUT /api/v1/comments/{id}`
- `DELETE /api/v1/comments/{id}`
- `GET /api/v1/posts/{post_id}/reviews`
- `POST /api/v1/posts/{post_id}/reviews`
- `PUT /api/v1/reviews/{id}`
- `DELETE /api/v1/reviews/{id}`
- reaction endpoints for `like`, `heart`, and `dislike`

### Public Content

- `GET /api/v1/about`
- `POST /api/v1/contact`

### Admin

- `GET /api/v1/admin/dashboard`
- `GET /api/v1/admin/users`
- `POST /api/v1/admin/users`
- `PUT /api/v1/admin/users/{id}`
- `DELETE /api/v1/admin/users/{id}`
- `GET /api/v1/admin/posts`
- `GET /api/v1/admin/comments`
- `DELETE /api/v1/admin/comments/{id}`
- `GET /api/v1/admin/reviews`
- `DELETE /api/v1/admin/reviews/{id}`
- `GET /api/v1/admin/contact-messages`
- `PATCH /api/v1/admin/contact-messages/{id}/read`
- `DELETE /api/v1/admin/contact-messages/{id}`
- `PUT /api/v1/admin/about`

## 16. Commands Reference

### Backend

Install dependencies:

```powershell
pip install -r requirements.txt
```

Run migrations:

```powershell
alembic upgrade head
```

Seed database:

```powershell
python -m app.seed.seed_data
```

Run development server:

```powershell
uvicorn app.main:app --reload
```

### Frontend

Install dependencies:

```powershell
npm install
```

Run dev server:

```powershell
npm run dev
```

Build production bundle:

```powershell
npm run build
```

Preview production build:

```powershell
npm run preview
```

## 17. Troubleshooting

### Problem: frontend cannot reach backend

Check:

- backend is running on port `8000`
- frontend is using the correct `VITE_API_URL`
- `CORS_ORIGINS` includes `http://127.0.0.1:5151` and `http://localhost:5151`

### Problem: PostgreSQL connection fails

Check:

- PostgreSQL service is running
- database `teachblog` exists
- `DATABASE_URL` is correct
- username and password in `DATABASE_URL` are valid

### Problem: Google sign-in shows `origin_mismatch`

Check:

- `GOOGLE_CLIENT_ID` is set in `backend/.env`
- Google Cloud Console has:
  - `http://127.0.0.1:5151`
  - `http://localhost:5151`

### Problem: Snail Bot is disabled

Check:

- `DEEPSEEK_API_KEY` is set in `backend/.env`
- backend has been restarted after editing `.env`

### Problem: no demo content appears

Run again:

```powershell
cd backend
python -m app.seed.seed_data
```

### Problem: uploads do not show

Check:

- backend is running
- the file exists under `backend/uploads/`
- the saved image path is reachable through `/uploads/...`

## 18. Production Notes

Before deploying:

- replace `SECRET_KEY`
- use a production PostgreSQL database
- set `DEBUG=false`
- set the real production frontend origin in `CORS_ORIGINS`
- use a real Google OAuth client configured for the production domain
- keep the DeepSeek key only on the backend
- place uploads on persistent storage if needed
- build the frontend with `npm run build`
- use a proper ASGI process manager for FastAPI in production

## 19. Suggested First Test After Setup

After both servers are running:

1. Open [http://127.0.0.1:5151](http://127.0.0.1:5151)
2. Browse the homepage and open a blog post
3. Sign in with `user1@teachblog.com`
4. Add a comment and reply to another comment
5. Add a review and a reaction
6. Open `/profile` and update your profile
7. Sign in as `admin@teachblog.com`
8. Open `/admin`
9. Create or edit a post
10. Check moderation, taxonomy, and messages

## 20. Summary

If you want the project running with the least friction:

1. Create the PostgreSQL database.
2. Configure `backend/.env`.
3. Install backend packages.
4. Run migrations.
5. Seed the database.
6. Configure `frontend/.env`.
7. Install frontend packages.
8. Start backend and frontend.
9. Sign in with the seeded credentials.

That is enough to use the full TeachBlog project locally.
