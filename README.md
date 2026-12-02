# Flagship Commerce

Premium international technology storefront — full-stack demonstration project.

## Stack
- Frontend: React, TypeScript, Vite, Tailwind CSS v4
- Backend: Django, Django REST Framework, SimpleJWT
- Database: SQLite locally; PostgreSQL for deployment
- API documentation: OpenAPI + Swagger UI

## Local development

### Backend (Windows PowerShell)
```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py runserver
```

The backend defaults to SQLite for local development. Update `backend/.env` for custom settings. Never commit `.env`.

### Frontend
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to the versioned API root. The default local URL is `http://127.0.0.1:8000/api/v1`.

## API endpoints
- `GET /api/v1/health/` — service and database health
- `POST /api/v1/auth/register/` — customer registration; returns JWT pair
- `POST /api/v1/auth/token/` — obtain JWT pair using username/password
- `POST /api/v1/auth/token/refresh/` — refresh access token
- `GET /api/v1/auth/me/` — authenticated user profile and effective role
- `GET /api/v1/brands/` — active brands
- `GET /api/v1/categories/` — active categories
- `GET /api/v1/products/` — paginated product catalog
- `GET /api/v1/products/{slug}/` — product details
- `GET /api/v1/cart/` — authenticated customer cart
- `POST /api/v1/cart/` — add a product to the authenticated cart
- `PATCH/DELETE /api/v1/cart/items/{id}/` — update or remove an owned cart item
- `POST /api/v1/checkout/demo/` — create a demo-only order; never processes payment
- `GET /api/v1/orders/` — authenticated customer order history
- `GET /api/docs/` — Swagger UI
- `GET /api/schema/` — OpenAPI schema

Send authenticated requests with `Authorization: Bearer <access-token>`. Access tokens expire after 15 minutes; refresh tokens after 7 days. Registration always creates a Customer profile; clients cannot self-assign staff/admin roles. Staff privileges are controlled by trusted server-side Django admin operations.

Product listing supports DRF search plus category, brand, min_price, max_price and stock query filters.

## Product data integrity
Every catalog product requires a source URL and checked-at timestamp. No product should be added with invented specifications, unverified prices, generated product imagery or unlicensed 3D assets. Demo inventory must be labelled as demo. Candidate research and the repeatable import command are documented in docs/product-research.md and backend/apps/catalog/management/commands/import_researched_candidates.py. Run python manage.py import_researched_candidates after migrations to populate a new environment.

## Current implementation boundary
The frontend landing page, API-backed catalog, product detail route, customer authentication UI, session-scoped JWT handling, cart drawer, demo checkout and account/order-history drawer are implemented. The local demo catalog contains four researched products with source links, checked-at timestamps, reference-price basis and explicitly unverified availability. Product photography remains placeholder-only until image rights are cleared. English, Persian and Arabic storefront localization is implemented for the main interface; remaining product content and policy copy still need full translation. The admin interface currently uses Django Admin; a bespoke admin workspace, wishlist, addresses, coupons, inventory audit and 3D product viewers remain future scope.


## Documentation
- Persian operator guide: docs/راهنمای-فارسی.md
- Persian deployment checklist: docs/راهنمای-استقرار.md
- Product source research: `docs/product-research.md`
- Current project scope and status: `PROJECT_BRIEF.md`

## Deployment targets
- Frontend: Cloudflare Pages
- Backend: EthioDeploy
- Production database: PostgreSQL

Keep the GitHub repository private. Configure production secrets and allowed origins in the deployment environment, not in source control.
