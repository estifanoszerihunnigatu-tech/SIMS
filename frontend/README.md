# Frontend (Next.js)

This folder contains a minimal Next.js frontend skeleton that calls the Laravel
API. The code is a starting point — extend UI, forms and validation per the
project document.

Quick start:

```bash
cd frontend
npm install
npm run dev
```

Default API base: `http://localhost:8000` (set `NEXT_PUBLIC_API_BASE` env var to override)

Seeded accounts and pages
- Use the backend seeded accounts (`admin@example.com`, `mentor@example.com`, `student@example.com` all with password `password`) to log in.
- Supervisor review page: `/supervisor/review`
- Mentor post page: `/mentor/post`
- Admin users page: `/admin/users`
