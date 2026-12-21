from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

User = get_user_model()


class AuthTests(APITestCase):
    def register_payload(self, **overrides):
        payload = {
            "username": "alice",
            "email": "alice@example.com",
            "password": "StrongPass123",
        }
        payload.update(overrides)
        return payload

    def test_register_returns_token_and_user(self):
        response = self.client.post(
            reverse("register"), self.register_payload(), format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("token", response.data)
        self.assertEqual(response.data["user"]["username"], "alice")
        self.assertNotIn("password", response.data["user"])
        # Password must be stored hashed, never as plain text.
        self.assertNotEqual(User.objects.get(username="alice").password, "StrongPass123")

    def test_register_duplicate_username_rejected(self):
        User.objects.create_user("alice", "other@example.com", "StrongPass123")
        response = self.client.post(
            reverse("register"), self.register_payload(), format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("username", response.data["errors"])

    def test_register_duplicate_email_rejected(self):
        User.objects.create_user("bob", "alice@example.com", "StrongPass123")
        response = self.client.post(
            reverse("register"), self.register_payload(), format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("email", response.data["errors"])

    def test_register_weak_password_rejected(self):
        for password in ("short", "password", "12345678"):
            response = self.client.post(
                reverse("register"),
                self.register_payload(password=password),
                format="json",
            )
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST, password)

    def test_login_success(self):
        User.objects.create_user("alice", "alice@example.com", "StrongPass123")
        response = self.client.post(
            reverse("login"),
            {"username": "alice", "password": "StrongPass123"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("token", response.data)

    def test_login_wrong_password(self):
        User.objects.create_user("alice", "alice@example.com", "StrongPass123")
        response = self.client.post(
            reverse("login"),
            {"username": "alice", "password": "wrong"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_me_requires_token(self):
        self.assertEqual(
            self.client.get(reverse("me")).status_code, status.HTTP_401_UNAUTHORIZED
        )

    def test_me_with_token(self):
        user = User.objects.create_user("alice", "alice@example.com", "StrongPass123")
        token = Token.objects.create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        response = self.client.get(reverse("me"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["username"], "alice")

    def test_logout_invalidates_token(self):
        user = User.objects.create_user("alice", "alice@example.com", "StrongPass123")
        token = Token.objects.create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        self.assertEqual(
            self.client.post(reverse("logout")).status_code,
            status.HTTP_204_NO_CONTENT,
        )
        self.assertEqual(
            self.client.get(reverse("me")).status_code, status.HTTP_401_UNAUTHORIZED
        )
