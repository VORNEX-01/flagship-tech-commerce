from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.catalog.models import Brand, Category, Product, ProductImage, PriceSnapshot


CANDIDATES = [
    {
        "brand": "Apple", "category": "Computing", "name": "MacBook Air 13-inch (M5)",
        "model_number": "13-inch M5 / 16GB / 512GB", "sku": "VNX-APL-MBA-M5-13",
        "summary": "Apple silicon laptop with a 13.6-inch display and a standard 512GB storage configuration.",
        "description": "A 13-inch MacBook Air powered by Apple M5. This catalog entry represents a reference configuration; confirm regional availability and exact configuration before purchase.",
        "specifications": {"Chip": "Apple M5", "Display": "13.6-inch", "Memory": "16GB", "Storage": "512GB", "Wireless": "Wi-Fi 7"},
        "price": "1099.00", "currency": "USD", "price_basis": "manufacturer_list",
        "source_url": "https://www.apple.com/newsroom/2026/03/apple-introduces-the-new-macbook-air-with-m5/",
        "image": "/products/macbook-air-m5.png", "alt": "Apple MacBook Air M5 laptop",
    },
    {
        "brand": "Apple", "category": "Mobile", "name": "iPhone 17 (256GB, unlocked)",
        "model_number": "iPhone 17 / 256GB / Unlocked", "sku": "VNX-APL-IP17-256-U",
        "summary": "6.3-inch iPhone with A19 chip and a 48MP dual-camera system.",
        "description": "Unlocked 256GB reference configuration from Apple's US store listing. Confirm current listing and regional compatibility before purchase.",
        "specifications": {"Display": "6.3-inch OLED", "Chip": "A19", "Storage": "256GB", "Main camera": "48MP dual camera", "Water resistance": "IP68"},
        "price": "929.00", "currency": "USD", "price_basis": "retailer_observed",
        "source_url": "https://www.apple.com/shop/buy-iphone/iphone-17",
        "image": "/products/iphone-17.png", "alt": "Apple iPhone 17 smartphone",
    },
    {
        "brand": "Apple", "category": "Audio", "name": "AirPods Pro 3",
        "model_number": "AirPods Pro 3", "sku": "VNX-APL-APP3",
        "summary": "Wireless earbuds with active noise cancellation and an H2 chip.",
        "description": "Apple AirPods Pro 3 reference product. Confirm regional package contents and current price before purchase.",
        "specifications": {"Chip": "Apple H2", "Water and dust resistance": "IP57", "Bluetooth": "5.3", "Listening time with ANC": "Up to 8 hours"},
        "price": "249.00", "currency": "USD", "price_basis": "manufacturer_list",
        "source_url": "https://www.apple.com/shop/buy-airpods/airpods-pro-3",
        "image": "/products/airpods-pro-3.png", "alt": "Apple AirPods Pro 3 wireless earbuds",
    },
    {
        "brand": "Garmin", "category": "Wearables", "name": "Venu 4 (41 mm)",
        "model_number": "Venu 4 / 41 mm", "sku": "VNX-GAR-VENU4-41",
        "summary": "AMOLED smartwatch with health, fitness and multi-band GPS features.",
        "description": "Garmin Venu 4 in the 41 mm size. Confirm color, regional SKU and current availability before purchase.",
        "specifications": {"Case size": "41 mm", "Display": "AMOLED", "GPS": "Multi-band GPS", "Health": "ECG app", "Additional feature": "LED flashlight"},
        "price": "549.99", "currency": "USD", "price_basis": "manufacturer_list",
        "source_url": "https://www.garmin.com/en-US/newsroom/press-release/wearables-health/take-steps-towards-a-healthier-lifestyle-with-the-venu-4-from-garmin/",
        "image": "/products/garmin-venu-4-41.jpg", "alt": "Garmin Venu 4 41 mm smartwatch",
    },
]


class Command(BaseCommand):
    help = "Import researched product candidates with reference prices, local demo images, and unverified-stock labels."

    @transaction.atomic
    def handle(self, *args, **options):
        checked_at = timezone.now()
        created_count = updated_count = 0
        for item in CANDIDATES:
            brand, _ = Brand.objects.get_or_create(
                name=item["brand"],
                defaults={"website": "https://www.apple.com/" if item["brand"] == "Apple" else "https://www.garmin.com/"},
            )
            category, _ = Category.objects.get_or_create(name=item["category"])
            defaults = {
                "brand": brand, "category": category, "model_number": item["model_number"],
                "summary": item["summary"], "description": item["description"],
                "specifications": item["specifications"], "price": Decimal(item["price"]),
                "currency": item["currency"], "price_basis": item["price_basis"],
                "stock_status": Product.StockStatus.UNKNOWN, "stock_quantity": 0,
                "source_url": item["source_url"], "source_checked_at": checked_at,
                "is_active": True, "is_featured": True,
            }
            product, created = Product.objects.update_or_create(
                sku=item["sku"], defaults={"name": item["name"], **defaults}
            )
            if created:
                created_count += 1
            else:
                updated_count += 1
            ProductImage.objects.update_or_create(
                product=product, image_url=item["image"],
                defaults={"alt_text": item["alt"], "is_primary": True, "sort_order": 0},
            )
            latest = product.price_history.first()
            if not latest or latest.amount != product.price or latest.currency != product.currency:
                PriceSnapshot.objects.create(
                    product=product, amount=product.price, currency=product.currency,
                    source_url=product.source_url, checked_at=checked_at,
                )
        self.stdout.write(self.style.SUCCESS(
            f"Catalog candidates imported: {created_count} created, {updated_count} updated; primary local image records saved; stock marked unknown."
        ))
