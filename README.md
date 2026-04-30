# ☀️ Summer Checklist

A collaborative bucket list app for tracking summer activities with photos and videos.

## Features

- 📋 Shared checklist of summer activities
- 📸 Photo and video uploads per activity (via Cloudinary)
- ✅ Mark activities as complete with a date
- 🗂️ Year switching to reuse the app every summer
- 🔒 Admin key to restrict editing to authorized users
- 👀 Public view for anyone with the link

## Tech Stack

**Frontend**

- React 18 + TypeScript
- Vite
- CSS

**Backend**

- Node.js + Express + TypeScript
- Prisma ORM
- PostgreSQL (Railway)

**Storage**

- Cloudinary (photos and videos)

**Deployment**

- Vercel (frontend)
- Railway (backend + database)

## Getting Started

### Prerequisites

- Node.js
- PostgreSQL database (or Railway account)
- Cloudinary account

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:
DATABASE_URL="your-postgresql-url"
ADMIN_KEY="your-secret-key"
PORT=3001

Run migrations and start:

```bash
npx prisma migrate dev
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file:
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
VITE_API_URL=http://localhost:3001

Start the dev server:

```bash
npm run dev
```

## Deployment

- Frontend: Deploy to [Vercel](https://vercel.com)
- Backend: Deploy to [Railway](https://railway.app)
- Update `VITE_API_URL` in frontend `.env` to your Railway backend URL

## Usage

- Visit the site to view the checklist (public)
- Click the 🔒 icon and enter the admin key to unlock editing
- Add activities, upload photos, and mark them complete
- Switch years to start fresh each summer

## Author

Made by [Phil](https://github.com/phl1m17)
