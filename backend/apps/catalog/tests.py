from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from .models import Brand, Category, Product


class PublicCatalogApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.brand = Brand.objects.create(name="Example Audio")
        self.category = Category.objects.create(name="Headphones")
        self.product = Product.objects.create(
            name="Studio Headphones",
            brand=self.brand,
            category=self.category,
            sku="EX-AUD-001",
            price="199.00",
            currency="USD",
            source_url="https://example.com/product",
            source_checked_at=timezone.now(),
        )

    def test_product_list_is_public_and_includes_verifiable_source(self):
        response = self.client.get("/api/v1/products/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        item = response.data["results"][0]
        self.assertEqual(item["sku"], "EX-AUD-001")
        self.assertEqual(item["source_url"], "https://example.com/product")
        self.assertIsNotNone(item["source_checked_at"])

    def test_product_detail_contains_specifications_and_source_timestamp(self):
        response = self.client.get(f"/api/v1/products/{self.product.slug}/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("source_checked_at", response.data)
        self.assertIn("specifications", response.data)

    def test_search_filters_products(self):
        response = self.client.get("/api/v1/products/?search=Studio")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        response = self.client.get("/api/v1/products/?search=Nonexistent")
        self.assertEqual(response.data["count"], 0)
