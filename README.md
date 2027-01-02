# Nutriomedics Upgrade

Monorepo for the upgraded Nutriomedics platform:
- `frontend/` — React + Vite (deployed on Cloudflare Pages)
- `backend/` — Django + Django REST Framework (deployed on Render)
- Database — PostgreSQL on Neon (preserving existing schema & data)

## Local development

Run the Django API on port `8001` (port `8000` is commonly occupied):

```bash
cd backend
python manage.py runserver 8001
```

In another terminal, run the frontend with `cd frontend && npm run dev`. The frontend's
default API URL is `http://localhost:8001`; set `VITE_API_URL` in `frontend/.env` to
override it. The Render `Procfile` continues to use the platform-provided `PORT`.

## Migration Status
- [x] Phase 1: Project analysis & urgent security fixes in legacy backend
- [ ] Phase 2: Visual mockups (in review)
- [ ] Phase 3: Django + DRF API & tests
- [ ] Phase 4: React + Vite frontend & offline fallback mode
- [ ] Phase 5: End-to-end & backend-off testing
- [ ] Phase 6: Deployment & full README
