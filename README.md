# KÆZØN — Technology, Considered

A premium, English-only consumer technology storefront built as a full-stack portfolio demonstration by VORNEX.

DEMO BOUNDARY: registration is closed. Sign-in, cart and checkout use a demo customer account. Checkout creates a simulated order only; no payment gateway, fulfilment or live inventory is connected.

## Technology
- Frontend: React 19, TypeScript, Vite, React Router
- Backend: Django, Django REST Framework, SimpleJWT
- Data: SQLite locally; PostgreSQL-ready configuration
- API docs: OpenAPI and Swagger UI
- Hosting target: Cloudflare Pages and EthioDeploy

## Local development

Backend (Windows PowerShell):
    cd backend
    py -3.12 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Copy-Item .env.example .env
    python manage.py migrate
    python manage.py import_researched_candidates
    python manage.py import_expanded_catalog
    python manage.py runserver 127.0.0.1:8000

Frontend:
    cd frontend
    npm install
    Copy-Item .env.example .env
    npm run dev -- --host 127.0.0.1

Set VITE_API_BASE_URL to the versioned API root. The local default is http://127.0.0.1:8000/api/v1.

## Storefront capabilities
- Editorial landing page with responsive navigation, hero slideshow, category discovery and search.
- API-backed product catalog with category filtering, search, price/name sorting, loading/error/empty states and responsive cards.
- Product detail pages with image gallery/fallback, reference price, availability disclosure, source/check date, specifications and related products.
- Customer demo sign-in, session-scoped JWT handling and token refresh.
- Authenticated cart with quantity controls, removal, mixed-currency checkout guard and multi-currency subtotal display.
- Demo checkout and customer-only order history.
- English-only storefront.
- Focus styling, reduced-motion support and image loading/failure states.

## Catalog data and accuracy
Eight products are seeded by two repeatable management commands. Each includes a source URL, checked timestamp, reference-price basis and availability status. Prices are snapshots/reference values, not live-synced prices. Inventory is unverified unless explicitly stated.

Product images are stored locally under frontend/public/products/. The right to reuse manufacturer/retailer photography in a public commercial storefront has NOT been cleared. Obtain licences or replace the images before commercial launch.

The candidate set includes Apple MacBook Air M5, iPhone 17, AirPods Pro 3, iPad Air M4, Garmin Venu 4, Sony WH-1000XM6, Samsung Galaxy S26 Ultra and DJI Osmo Pocket 4. See docs/product-research.md.

## API
- GET /api/v1/health/
- GET /api/v1/brands/ and /api/v1/categories/
- GET /api/v1/products/ and /api/v1/products/{slug}/
- POST /api/v1/auth/token/, POST /api/v1/auth/token/refresh/, GET /api/v1/auth/me/
- POST /api/v1/auth/register/ (closed in storefront UI)
- GET/POST/DELETE /api/v1/cart/
- PATCH/DELETE /api/v1/cart/items/{id}/
- POST /api/v1/checkout/demo/
- GET /api/v1/orders/
- GET /api/docs/ and /api/schema/

## Production checklist
1. Create a private remote repository and configure its URL.
2. Configure production environment variables and a strong secret key outside Git.
3. Set DEBUG=False, exact ALLOWED_HOSTS, HTTPS origins, CORS and CSRF trusted origins.
4. Configure PostgreSQL, persistent media/object storage, backups and monitoring.
5. Set the production VITE_API_BASE_URL and verify CORS/CSRF against the final domain.
6. Replace demo authentication/checkout with intended production workflows, or keep the demo boundary explicit.
7. Clear image reuse rights, verify product prices/specifications and inventory, and confirm the brand/domain legally.
8. Run production checks, end-to-end tests, accessibility/mobile QA and a final deployment smoke test.

Never commit .env, database files, local media, access tokens or production secrets. The repository should remain private.

## Quality checks
    cd frontend
    npm run lint
    npm run build
    cd ..ackend
    .\.venv\Scripts\python.exe manage.py check
    .\.venv\Scripts\python.exe manage.py test apps.catalog apps.commerce apps.accounts
