# KÆZØN — Project Brief

## Product direction
A premium international consumer-technology storefront and full-stack portfolio demonstration built by VORNEX. KÆZØN is a working brand name only; trademark and domain clearance have not been completed.

## Visual system
- Editorial premium retail design.
- Porcelain/off-white surfaces, graphite typography, deep ink sections and controlled lime accent.
- Large product photography and generous whitespace.
- Responsive desktop/mobile layout, compact sticky header, hero slideshow, category discovery, catalog and product detail pages.
- Avoid fake reviews, fabricated availability, invented product data and misleading checkout claims.

## Current implementation
- React + TypeScript + Vite frontend.
- Django + Django REST Framework + SimpleJWT backend.
- Versioned API, OpenAPI schema and Swagger UI.
- English-only storefront.
- Eight local demo products with source URLs, checked-at timestamps, reference-price basis and explicitly unverified inventory.
- Product catalog search/category filters/sorting; detail pages, image fallback, related products and source information.
- Demo customer sign-in, session-scoped JWT handling, cart quantity controls, multi-currency subtotal display, mixed-currency checkout guard, demo checkout and order history.
- Shared animated loading states for catalog, product detail, images, cart and order history.
- Cloudflare Pages SPA redirects/security headers and EthioDeploy Procfile/configuration.

## Explicit demo boundaries
- Registration is disabled in the storefront.
- Checkout creates a simulated demo order; no payment is processed.
- Prices are reference snapshots, not live synchronized.
- Product stock/availability is unverified.
- Product imagery is stored locally, but commercial reuse rights are not yet cleared.
- Brand and domain clearance remain pending.

## Catalog
Eight seeded candidates: Apple MacBook Air M5, Apple iPhone 17, Apple AirPods Pro 3, Apple iPad Air M4, Garmin Venu 4, Sony WH-1000XM6, Samsung Galaxy S26 Ultra and DJI Osmo Pocket 4.
Seed with:
- python manage.py import_researched_candidates
- python manage.py import_expanded_catalog

Research sources and caveats are documented in docs/product-research.md.

## Quality and current state
- Frontend lint and production build must pass.
- Django system checks and backend tests must pass.
- Browser QA is required for homepage, catalog, product details, authentication, cart, checkout and mobile breakpoints.
- Production configuration, image licensing, product verification and end-to-end deployment smoke tests remain release gates.

## Remaining production scope
- Private Git remote and push (remote URL has not yet been configured).
- Production secrets, PostgreSQL, persistent storage, domain, DNS, TLS and host-specific environment variables.
- Licensed product photography and final product data review.
- Real payment/shipping/tax/inventory/order fulfilment if this is to become a transactional store.
- Optional wishlist, customer address book, coupons, stock movement audit and custom admin workspace.

## Deployment targets
- Frontend: Cloudflare Pages.
- Backend: EthioDeploy.
- Database: PostgreSQL.

Keep the GitHub repository private. Never commit secrets, local databases or .env files.
