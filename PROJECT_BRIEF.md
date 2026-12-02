# Flagship Tech Commerce — Project Brief

## Product direction
A premium international consumer-electronics storefront with real commerce workflows, a production-minded Django API, and an admin workspace. The public brand name is intentionally pending trademark/domain screening.

## Visual direction
- Editorial, restrained, premium technology retail; not a generic AI-generated dashboard or neon-heavy template.
- Neutral porcelain/off-white surfaces, graphite typography, deep ink sections, and a controlled electric-blue accent.
- Strong product photography, consistent studio lighting, accurate proportions, restrained shadows, and generous whitespace.
- Avoid glassmorphism, gratuitous gradients, excessive glow, floating particles, fake counters, and decorative animation.

## Confirmed technical direction
- Frontend: React + TypeScript + Vite, Tailwind CSS v4, React Router and Zustand where shared state is justified.
- Backend: Django + Django REST Framework + SimpleJWT; PostgreSQL for deployed environments and SQLite for local bootstrap.
- API: versioned under `/api/v1/`, OpenAPI schema and Swagger UI.
- Backend hosting: EthioDeploy; frontend hosting: Cloudflare Pages.
- Languages: Persian, English, Arabic; correct RTL/LTR behavior.

## Implemented and verified — 2026-12-02
- [x] Local workspace created at `F:\Projects\flagship-tech-commerce`; root Git repository initialized (no commit or remote yet).
- [x] React + TypeScript + Vite frontend scaffolded; editorial landing page with responsive layout, search panel and category filtering.
- [x] Typed API client added; API base URL is configurable through `VITE_API_BASE_URL`.
- [x] ProductCatalog component fetches products from the Django API and handles loading, connection error and empty states.
- [x] Catalog cards include source link and checked-at date for every returned product.
- [x] Product detail route `/products/:slug` implemented with image gallery/fallback, product summary, price, stock status, source reference, checked date and specification table.
- [x] React Router wired for homepage and product detail routes; unknown product IDs return a clear not-found state with a return link.
- [x] Empty catalog state explicitly avoids fake product listings and unverified prices.
- [x] Frontend production build passed; Oxlint passed with zero warnings and zero errors.
- [x] Django backend scaffold created with environment-based configuration and health endpoint.
- [x] Catalog models: Brand, Category, Product, ProductImage and PriceSnapshot.
- [x] Public read-only API for brands, categories and products; search, category/brand, price range and stock filters.
- [x] Product serializers expose source URL and checked-at timestamp.
- [x] Django admin registrations created for catalog management.
- [x] OpenAPI schema validation passes with zero warnings and errors.
- [x] Django system checks pass.
- [x] CORS origin for local Vite host verified.
- [x] Customer registration endpoint creates a Customer profile and validates passwords using Django validators.
- [x] JWT authentication endpoints implemented: obtain token, refresh token and authenticated profile.
- [x] Access token lifetime is 15 minutes; refresh token lifetime is 7 days.
- [x] Customer role is assigned server-side; registration does not accept a client-selected role.
- [x] Staff/Admin permission classes and role model created; privileged roles are managed through trusted server-side operations.
- [x] Twelve backend tests pass, covering registration, login, token refresh, catalog, cart isolation, demo checkout and private order history.
- [x] Persian project guide added at `docs/راهنمای-فارسی.md`.
- [x] Initial product research added at docs/product-research.md; four candidate products imported through a repeatable management command with source timestamps, reference-price basis and unverified availability.
- [x] Product prices are explicitly labelled as manufacturer reference or observed US store listing; no live synchronization is claimed.
- [x] Authenticated cart, quantity updates, object-level cart ownership, demo checkout and customer-only order history implemented.
- [x] Frontend sign-in/register modal, session-scoped JWT storage, access-token refresh, cart drawer and account/order-history drawer implemented.
- [x] Storefront localization selector added for English, Persian and Arabic with RTL/LTR direction handling.
- [x] Cloudflare Pages SPA redirects/security headers and EthioDeploy deployment guide added.

## Not yet implemented
- Wishlist, coupon support, and expanded order lifecycle/admin workflows.
- Inventory movement and audit log.
- Product image rights clearance and approved real product photography; current cards intentionally use category-specific placeholders.
- Customer address book, wishlist, coupons and expanded order lifecycle.
- Bespoke storefront/admin management workspace beyond Django Admin; full catalog sorting and comparison.
- Full localization of all product content, policies and every remaining interface string.
- Admin workspace beyond Django admin.
- 3D viewers for selected products with licensed GLB assets.
- Browser-based end-to-end testing, final accessibility/mobile audit and production deployment.
- Private GitHub repository and remote push.

## Product data and demo rules
- Real product data must be sourced from reliable references and store source URL plus checked-at timestamp.
- Four researched candidate products are seeded in the local demo database through the documented import command; availability is unverified.
- Candidate prices are reference/list prices, not live synchronized prices.
- Product image permissions have not been verified; do not hotlink or copy manufacturer imagery without permission.
- Demo users, orders, stock scenarios and payment outcomes must be explicitly labelled as demo.
- Do not claim prices are live unless a real synchronization process exists.
- Do not use generated product images or unlicensed 3D models.

## Deployment and security
- Secrets stay in environment variables and never enter Git.
- Production requires DEBUG=False, secure cookies, correct ALLOWED_HOSTS, CSRF/CORS origins, PostgreSQL, static collection and HTTPS.
- Uploaded media must use persistent object storage rather than an ephemeral application filesystem.
- The GitHub repository must remain Private.

## Current caveats
- The storefront still uses a temporary FORM wordmark and temporary editorial/category imagery; neither represents the final brand or approved product catalog.
- The local demo database contains four researched candidate products; a new environment must run the documented import command. Test databases use synthetic fixtures.
- The Git repository is local only; it has no commit, remote, or GitHub repository yet.
- Backend and frontend local development servers remain running for the owner review; stop them after review and the final deployment QA.
