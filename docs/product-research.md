# Product Research — Initial Verified Candidates

Research date: 2026-12-02
These four researched candidates are imported into the local demo catalog by the repeatable management command. No product images are approved for reuse, so image slots intentionally remain placeholders. Prices are official US-market reference/list prices observed during research, not live synchronized prices. Availability is explicitly marked unverified.

## Apple MacBook Air M5 — 13-inch
- Reference starting price: USD 1,099 (US)
- Official announcement: https://www.apple.com/newsroom/2026/03/apple-introduces-the-new-macbook-air-with-m5/
- Shop: https://www.apple.com/shop/buy-mac/macbook-air
- Verify exact configuration, storage, memory, SKU and regional price before import.

## Apple iPhone 17
- Official US starting price observed: USD 899; 256GB unlocked listing observed at USD 929.
- Shop: https://www.apple.com/shop/buy-iphone/iphone-17
- Technical specifications: https://support.apple.com/en-us/125089
- Capacity and carrier/unlocked configuration must be separate variants.

## Apple AirPods Pro 3
- Official US price observed: USD 249
- Shop: https://www.apple.com/shop/buy-airpods/airpods-pro-3
- Specifications: https://www.apple.com/airpods-pro/specs/
- Confirm regional SKU and package before import.

## Garmin Venu 4 — 41 mm
- Official US starting price observed: USD 549.99
- Product comparison: https://www.garmin.com/en-US/compare/?compareProduct=1613801&compareProduct=777655
- Announcement: https://www.garmin.com/en-US/newsroom/press-release/wearables-health/take-steps-towards-a-healthier-lifestyle-with-the-venu-4-from-garmin/
- Verify size, color, regional SKU and current price before import.

## Import acceptance checklist
1. Exact product identity and variant confirmed.
2. Manufacturer or authorized seller source recorded.
3. Price basis explicit (MSRP, list price or observed retailer price), with currency and checked timestamp.
4. Image rights/terms reviewed; no image hotlinking or copying without permission.
5. SKU/part number and specifications checked against the exact variant.
6. Stock status supported by a reliable source or marked unknown/demo.
7. No claim of live price or stock sync unless that system is implemented and monitored.


## Import into a new environment
Run migrations, then execute python manage.py import_researched_candidates. The command upserts the four records, stores a checked-at timestamp and price snapshot, and keeps stock status as unknown. Do not treat this import as a stock feed or live price integration.
