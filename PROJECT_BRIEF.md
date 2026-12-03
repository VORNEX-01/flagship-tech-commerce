# KÆZØN — Project Brief

## Overview

KÆZØN is a curated consumer-technology storefront built as a full-stack portfolio demonstration by VORNEX. The implementation separates the React customer-facing application from a versioned Django REST API.

## Product experience

- Editorial landing page and responsive navigation.
- Category discovery, search and API-backed product listing.
- Product detail pages with specifications, source references, reference pricing and availability disclosures.
- Customer authentication, session-scoped JWT handling and token refresh.
- User-specific cart operations and order history.
- Simulated checkout that creates a demo order without collecting payment.

## Architecture

- Frontend: React, TypeScript and Vite.
- Backend: Django and Django REST Framework.
- Authentication: SimpleJWT.
- Data: PostgreSQL in hosted deployment; SQLite supported for local development.
- API documentation: OpenAPI and Swagger UI.
- Hosting: Cloudflare Pages for the frontend and EthioDeploy for the backend.

## Data integrity and demo boundaries

- Product prices are dated reference snapshots, not live synchronized prices.
- Inventory is not connected to a live stock provider.
- Payment processing, shipping, tax calculation and fulfilment are not implemented.
- Checkout is explicitly simulated.
- Product photography reuse rights have not been cleared for commercial use.
- KÆZØN brand and domain clearance have not been completed.

## Engineering principles

- Keep secrets and environment-specific configuration outside source control.
- Enforce authorization and ownership checks on the backend.
- Do not imply live inventory, live pricing or real payment processing.
- Keep API behavior documented and covered by automated tests.
- Validate the production deployment independently of local test results.

## Release validation

Before presenting the hosted demo as fully operational, verify:
1. The production health endpoint returns a successful response.
2. Catalog and product-detail endpoints return valid data from the production database.
3. The frontend loads the production catalog without API errors.
4. Authentication, cart ownership and demo checkout work end to end.
5. Responsive layouts and accessibility have been checked on desktop and mobile.
6. Product assets have suitable reuse rights for the intended distribution.
