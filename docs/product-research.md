# Product Research — Initial Verified Candidates

Research date: 2026-12-02
These four researched candidates are imported into the local demo catalog by the repeatable management command. Local demo image assets are wired to the four products. Their reuse rights have not been independently cleared; do not treat the assets as approved for commercial redistribution. Prices are official US-market reference/list prices observed during research, not live synchronized prices. Availability is explicitly marked unverified.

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
Run migrations, then execute python manage.py import_researched_candidates. The command upserts the four records, stores a checked-at timestamp and price snapshot, attaches the corresponding local demo image, and keeps stock status as unknown. Do not treat this import as a stock feed or live price integration.


## Additional candidates — checked 2026-12-03

| Product | Demo reference price | Source | Data note |
| --- | ---: | --- | --- |
| Sony WH-1000XM6 | EUR 359.00 | https://www.sony.nl/store/ | Sony Netherlands listing observed at EUR 359; price can change by finish/promotions. |
| Samsung Galaxy S26 Ultra 256GB unlocked | USD 1,399.99 MSRP | https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/galaxy-s26-ultra-256gb-unlocked-sku-sm-s948ulbaxaa/ | Samsung US showed promotional pricing separately; the demo stores regular reference MSRP, not the temporary offer. |
| Apple iPad Air 11-inch M4 128GB Wi-Fi | USD 599.00 | https://www.apple.com/newsroom/2026/03/apple-introduces-the-new-ipad-air-powered-by-m4/ | Apple launch reference price for the 11-inch Wi-Fi model. |
| DJI Osmo Pocket 4 Standard Combo | EUR 499.00 | https://app-store.dji.com/nl/product/osmo-pocket-4 | DJI Netherlands listing, VAT included; combo contents are source-defined. |

These are reference snapshots, not live price feeds. Verify current price, tax, shipping, regional compatibility and availability before any real commercial offer. Product photography reuse rights remain unverified.
