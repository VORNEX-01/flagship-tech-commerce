from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from .models import UserProfile

User = get_user_model()

class AccountApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_registration_is_disabled_for_demo_storefront(self):
        response = self.client.post("/api/v1/auth/register/", {
            "username": "sample_customer",
            "email": "customer@example.test",
            "password": "Safe-Unique-Password-9482!",
        }, format="json")
        self.assertEqual(response.status_code, 403)
        self.assertFalse(User.objects.filter(username="sample_customer").exists())

    def test_registration_rejects_all_attempts_with_demo_message(self):
        response = self.client.post("/api/v1/auth/register/", {
            "username": "blocked_signup",
            "email": "blocked@example.test",
            "password": "123",
        }, format="json")
        self.assertEqual(response.status_code, 403)
        self.assertIn("disabled", response.data["detail"].lower())

    def test_login_returns_access_and_refresh_tokens(self):
        User.objects.create_user(username="login_user", password="Strong-Login-Password-987!")
        response = self.client.post("/api/v1/auth/token/", {"username": "login_user", "password": "Strong-Login-Password-987!"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_refresh_returns_new_access_token(self):
        user = User.objects.create_user(username="refresh_user", password="Strong-Refresh-Password-987!")
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = str(RefreshToken.for_user(user))
        response = self.client.post("/api/v1/auth/token/refresh/", {"refresh": refresh}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
