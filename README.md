# KÆZØN — Technology, Considered

A full-stack technology storefront and portfolio demonstration built by **VORNEX**.

KÆZØN presents a curated consumer-technology catalog through a responsive React storefront backed by a Django REST API. The project demonstrates catalog modeling, API integration, authentication, user-specific cart and order flows, deployment configuration, and clear disclosure of demo-only commerce behavior.

## Project status

This repository contains a portfolio/demo implementation, not a production-ready retail business.

- The storefront and API are implemented separately.
- The catalog is API-backed; product prices are reference snapshots, not live price feeds.
- Inventory and fulfilment are not connected to a live provider.
- Checkout creates a simulated order. No payment is collected.
- Product image reuse rights have not been cleared for commercial use. Replace the assets or obtain appropriate licences before commercial use.
- The KÆZØN name and domain have not undergone trademark or legal clearance.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | Python, Django, Django REST Framework |
| Authentication | SimpleJWT |
| Database | SQLite for local development; PostgreSQL in hosted deployment |
| API documentation | OpenAPI, drf-spectacular, Swagger UI |
| Frontend hosting | Cloudflare Pages |
| Backend hosting | EthioDeploy |

## Main capabilities

- Responsive editorial storefront with category discovery and product search.
- API-backed product catalog with filtering, sorting, pagination, loading, error and empty states.
- Product detail pages with specifications, source references and price/availability disclosures.
- JWT-based customer authentication and token refresh.
- User-isolated shopping cart and order history.
- Demo checkout with explicit simulated-order behavior.
- Backend health endpoint and generated API schema.

## Repository layout

```text
backend/       Django project, API apps, migrations and tests
frontend/      React application and static assets
docs/          Project guide and deployment reference
README.md      Public project overview
PROJECT_BRIEF.md  Scope, architecture and implementation boundaries
```

## Local development

### Backend

Python 3.12 is recommended.

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py import_researched_candidates
python manage.py import_expanded_catalog
python manage.py runserver 127.0.0.1:8000
```

### Frontend

In a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev -- --host 127.0.0.1
```

Set `VITE_API_BASE_URL` to the versioned API root. The local default is `http://127.0.0.1:8000/api/v1`.

## Quality checks

Frontend:

```bash
npm run lint
npm run build
```

Backend:

```bash
python manage.py check
python manage.py test apps.catalog apps.commerce apps.accounts
```

## API surface

- `GET /api/v1/health/`
- `GET /api/v1/brands/`
- `GET /api/v1/categories/`
- `GET /api/v1/products/`
- `GET /api/v1/products/{slug}/`
- `POST /api/v1/auth/token/`
- `POST /api/v1/auth/token/refresh/`
- `GET /api/v1/auth/me/`
- `GET/POST /api/v1/cart/`
- `PATCH/DELETE /api/v1/cart/items/{id}/`
- `POST /api/v1/checkout/demo/`
- `GET /api/v1/orders/`
- `GET /api/docs/` and `GET /api/schema/`

## Configuration and security

Use environment variables for deployment-specific configuration. Never commit real `.env` files, database credentials, Django secret keys, access tokens, private keys or production data. The example environment files contain placeholders only.

See [Deployment reference](docs/deployment.md) for the hosting layout and required environment variable names. See [Project guide (Persian)](docs/project-guide-fa.md) for a detailed Persian explanation of the system and its scope.

## Product data and references

The catalog contains eight demonstration product entries. Each record stores a source URL, a checked timestamp, a price basis and an availability status. Values are research snapshots and may change; they must not be represented as live prices or verified stock.

Research notes are maintained in [product-research.md](docs/product-research.md). Verify exact model, regional variant, current price, tax and availability before using product data in a real commercial offer.
