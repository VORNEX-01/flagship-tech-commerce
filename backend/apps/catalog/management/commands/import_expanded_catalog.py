from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from apps.catalog.models import Brand, Category, Product, ProductImage, PriceSnapshot

CANDIDATES = [
    {
        "brand": "Sony", "category": "Audio", "name": "WH-1000XM6 Wireless Headphones",
        "model_number": "WH-1000XM6", "sku": "VNX-SNY-WH1000XM6",
        "summary": "Premium wireless noise-cancelling headphones with studio-focused sound and clear calls.",
        "description": "Sony WH-1000XM6 over-ear wireless headphones. The reference price is based on the Sony Netherlands product listing; confirm the selected finish and current local price before purchase.",
        "specifications": {"Model": "WH-1000XM6", "Noise cancelling": "Adaptive active noise cancelling", "Battery life": "Up to 30 hours", "Connectivity": "Bluetooth wireless"},
        "price": "359.00", "currency": "EUR", "price_basis": "retailer_observed",
        "source_url": "https://www.sony.nl/headphones/products/wh-1000xm6",
        "image": "/products/sony-wh1000xm6.png", "image_source": "https://forthemusic.electronics.sony.com/",
        "alt": "Sony WH-1000XM6 wireless noise cancelling headphones in midnight blue",
    },
    {
        "brand": "Samsung", "category": "Mobile", "name": "Galaxy S26 Ultra (256GB, unlocked)",
        "model_number": "SM-S948U1 / 256GB", "sku": "VNX-SAM-S26U-256-U",
        "summary": "Flagship Galaxy smartphone with a large display, advanced camera system and S Pen.",
        "description": "Samsung Galaxy S26 Ultra 256GB unlocked reference configuration. The listed reference price is the US manufacturer's suggested retail price; regional pricing, taxes and availability vary.",
        "specifications": {"Model": "Galaxy S26 Ultra", "Storage": "256GB", "Connectivity": "Unlocked", "S Pen": "Included"},
        "price": "1399.99", "currency": "USD", "price_basis": "manufacturer_list",
        "source_url": "https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/galaxy-s26-ultra-256gb-unlocked-sku-sm-s948ulbaxaa/",
        "image": "/products/samsung-galaxy-s26-ultra.jpg", "image_source": "https://www.dustin.be/",
        "alt": "Samsung Galaxy S26 Ultra smartphone shown from front and back with S Pen",
    },
    {
        "brand": "Apple", "category": "Computing", "name": "iPad Air 11-inch (M4, 128GB, Wi-Fi)",
        "model_number": "11-inch M4 / 128GB / Wi-Fi", "sku": "VNX-APL-IPADAIR-M4-11-128",
        "summary": "Thin and capable tablet powered by Apple M4 with a Liquid Retina display.",
        "description": "11-inch iPad Air with M4 and 128GB Wi-Fi configuration. The reference price reflects Apple's US launch pricing; confirm current availability and configuration before purchase.",
        "specifications": {"Chip": "Apple M4", "Display": "11-inch Liquid Retina", "Storage": "128GB", "Connectivity": "Wi-Fi", "Pencil support": "Apple Pencil Pro and USB-C"},
        "price": "599.00", "currency": "USD", "price_basis": "manufacturer_list",
        "source_url": "https://www.apple.com/newsroom/2026/03/apple-introduces-the-new-ipad-air-powered-by-m4/",
        "image": "/products/apple-ipad-air-m4.png", "image_source": "https://www.mediamarkt.nl/",
        "alt": "Apple iPad Air 11-inch M4 tablet shown from front and back",
    },
    {
        "brand": "DJI", "category": "Photography", "name": "Osmo Pocket 4 Standard Combo",
        "model_number": "Osmo Pocket 4 / Standard Combo", "sku": "VNX-DJI-OSMO-P4-STD",
        "summary": "Pocket gimbal camera with a 1-inch sensor, 4K slow-motion video and 3-axis stabilization.",
        "description": "DJI Osmo Pocket 4 Standard Combo reference listing from DJI's Netherlands store. Package contents and regional availability should be confirmed before purchase.",
        "specifications": {"Sensor": "1-inch CMOS", "Video": "Up to 4K/240fps", "Dynamic range": "14 stops", "Color": "10-bit D-Log", "Stabilization": "3-axis mechanical"},
        "price": "499.00", "currency": "EUR", "price_basis": "retailer_observed",
        "source_url": "https://app-store.dji.com/nl/product/osmo-pocket-4",
        "image": "/products/dji-osmo-pocket-4.jpg", "image_source": "https://photogear.co.nz/",
        "alt": "DJI Osmo Pocket 4 handheld 3-axis gimbal camera",
    },
]

class Command(BaseCommand):
    help = "Import four additional researched products and their local product images."

    @transaction.atomic
    def handle(self, *args, **options):
        checked_at = timezone.now()
        created = updated = 0
        for item in CANDIDATES:
            brand, _ = Brand.objects.get_or_create(name=item["brand"], defaults={"website": item["source_url"].split("/")[0] + "//" + item["source_url"].split("/")[2]})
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
            product, was_created = Product.objects.update_or_create(sku=item["sku"], defaults={"name": item["name"], **defaults})
            created += int(was_created)
            updated += int(not was_created)
            ProductImage.objects.update_or_create(
                product=product, image_url=item["image"],
                defaults={"alt_text": item["alt"], "source_url": item["image_source"], "is_primary": True, "sort_order": 0},
            )
            latest = product.price_history.first()
            if not latest or latest.amount != product.price or latest.currency != product.currency:
                PriceSnapshot.objects.create(product=product, amount=product.price, currency=product.currency, source_url=product.source_url, checked_at=checked_at)
        self.stdout.write(self.style.SUCCESS(f"Expanded catalog: {created} created, {updated} updated; image records saved; stock marked unknown."))
