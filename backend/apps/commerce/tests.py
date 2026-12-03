from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from apps.accounts.models import UserProfile
from apps.catalog.models import Brand, Category, Product
from .models import CartItem, Order

User = get_user_model()

class DemoCommerceApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="buyer_one", password="Strong-Password-9876!")
        UserProfile.objects.create(user=self.user, role=UserProfile.Role.CUSTOMER)
        self.other = User.objects.create_user(username="buyer_two", password="Strong-Password-9876!")
        UserProfile.objects.create(user=self.other, role=UserProfile.Role.CUSTOMER)
        brand = Brand.objects.create(name="Test Devices")
        category = Category.objects.create(name="Test Category")
        self.product = Product.objects.create(
            name="Demo Device", brand=brand, category=category, sku="DEMO-001",
            price="100.00", currency="USD", stock_status=Product.StockStatus.DEMO,
            source_url="https://example.test/device", source_checked_at=timezone.now(),
        )
        self.client.force_authenticate(user=self.user)

    def test_cart_requires_authentication(self):
        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get("/api/v1/cart/").status_code, 401)

    def test_user_can_add_and_view_own_cart(self):
        added = self.client.post("/api/v1/cart/", {"product_slug": self.product.slug, "quantity": 2}, format="json")
        self.assertEqual(added.status_code, 201)
        self.assertEqual(added.data["items"][0]["quantity"], 2)
        self.client.force_authenticate(user=self.other)
        other_cart = self.client.get("/api/v1/cart/")
        self.assertEqual(other_cart.status_code, 200)
        self.assertEqual(other_cart.data["items"], [])

    def test_user_cannot_modify_another_users_cart_item(self):
        self.client.post("/api/v1/cart/", {"product_slug": self.product.slug, "quantity": 1}, format="json")
        item = CartItem.objects.get(cart__user=self.user)
        self.client.force_authenticate(user=self.other)
        response = self.client.patch(f"/api/v1/cart/items/{item.id}/", {"quantity": 10}, format="json")
        self.assertEqual(response.status_code, 404)

    def test_demo_checkout_creates_demo_order_and_clears_cart(self):
        self.client.post("/api/v1/cart/", {"product_slug": self.product.slug, "quantity": 1}, format="json")
        response = self.client.post("/api/v1/checkout/demo/", {}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data["order"]["is_demo"])
        self.assertEqual(response.data["order"]["status"], Order.Status.DEMO_PLACED)
        self.assertIn("no payment was processed", response.data["notice"])
        self.assertEqual(self.client.get("/api/v1/cart/").data["items"], [])
        self.assertEqual(self.client.get("/api/v1/orders/").data[0]["reference"], str(response.data["order"]["reference"]))

    def test_demo_checkout_rejects_mixed_currency_cart_without_clearing_it(self):
        self.client.post("/api/v1/cart/", {"product_slug": self.product.slug, "quantity": 1}, format="json")
        euro_product = Product.objects.create(
            name="Euro Demo Device", brand=self.product.brand, category=self.product.category,
            sku="DEMO-EUR-001", price="50.00", currency="EUR",
            stock_status=Product.StockStatus.DEMO,
            source_url="https://example.test/euro-device", source_checked_at=timezone.now(),
        )
        self.client.post("/api/v1/cart/", {"product_slug": euro_product.slug, "quantity": 1}, format="json")
        response = self.client.post("/api/v1/checkout/demo/", {}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("one currency", response.data["detail"])
        self.assertEqual(len(self.client.get("/api/v1/cart/").data["items"]), 2)

    def test_order_history_is_private_to_the_customer(self):
        self.client.post("/api/v1/cart/", {"product_slug": self.product.slug, "quantity": 1}, format="json")
        self.client.post("/api/v1/checkout/demo/", {}, format="json")
        self.client.force_authenticate(user=self.other)
        self.assertEqual(self.client.get("/api/v1/orders/").data, [])
