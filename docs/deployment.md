# Deployment Reference

## Hosting layout

| Component | Provider | Project / service |
| --- | --- | --- |
| Frontend | Cloudflare Pages | `kaezonstorefront` |
| Backend | EthioDeploy | `kaezon-api` service |
| Database | EthioDeploy PostgreSQL | Production database |

Current observed origins:
- Frontend: `https://kaezon-storefront.pages.dev`
- Backend service hostname: `https://flagship-tech-commerce.ethiodeploy.app`

Confirm the active hostname in the provider dashboard before changing environment configuration. Do not assume a custom hostname is attached merely because it was entered in an environment variable.

## Cloudflare Pages

- Root directory: `frontend`
- Build command: `npm run build`
- Build output directory: `dist`
- Production variable:

```dotenv
VITE_API_BASE_URL=https://<active-backend-host>/api/v1
```

The value must include `/api/v1`, because the frontend API client appends endpoint paths such as `/products/` and `/auth/token/`.

## EthioDeploy

- Root directory: `backend`
- Runtime: Python 3.12
- Install command: `pip install -r requirements.txt`
- Start command:

```bash
gunicorn server_config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120
```

Run database migrations after provisioning the database and before serving application traffic:

```bash
python manage.py migrate
python manage.py collectstatic --noinput
```

Seed the demonstration catalog when required:

```bash
python manage.py import_researched_candidates
python manage.py import_expanded_catalog
```

## Backend environment variables

Set these in the hosting provider's secret/environment configuration. Do not commit actual values.

| Variable | Purpose |
| --- | --- |
| `DJANGO_SECRET_KEY` | Unique, high-entropy Django secret |
| `DJANGO_DEBUG` | `False` in production |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated active backend hostnames, without scheme |
| `DATABASE_URL` | PostgreSQL connection URL |
| `CORS_ALLOWED_ORIGINS` | Exact HTTPS frontend origin(s) |
| `CSRF_TRUSTED_ORIGINS` | Exact HTTPS trusted origin(s) |

## Verification

Check each layer independently:

1. `GET /api/v1/health/` should return HTTP 200 and report database connectivity.
2. `GET /api/v1/products/` should return HTTP 200 with a paginated JSON response.
3. `GET /api/v1/categories/` and `GET /api/v1/brands/` should return valid JSON.
4. The hosted frontend should load the catalog without CORS or API errors.
5. Verify login, token refresh, cart ownership and demo checkout with test accounts.
6. Review application logs for server errors after deployment.

A successful health check confirms basic service/database connectivity; it does not prove that migrations have been applied or that catalog records exist.

## Security notes

- Never store real secrets in Git, documentation, issue comments or screenshots.
- Keep production credentials in the hosting provider's environment settings.
- Use HTTPS origins and exact allowed hostnames.
- Do not expose real customer data in a public demo.
- Rotate any credential that has been accidentally disclosed.

## Demo boundaries

The application does not process real payments or connect to live inventory, shipping, tax or fulfilment providers. Product prices are reference snapshots. Product image licensing and brand/domain clearance must be reviewed before commercial use.
