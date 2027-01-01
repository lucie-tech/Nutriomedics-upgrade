"""
Automated API tests for the Nutriomedics Django + DRF backend.

Because our models use `managed = False` (to protect the existing PostgreSQL schema),
this test suite creates the exact tables inside the test-only in-memory SQLite database.
"""
from datetime import datetime, timedelta
from unittest.mock import patch

from django.db import connection
from django.test import TestCase
from rest_framework.test import APIClient

from .auth import generate_token, hash_password, login_rate_limiter
from .models import BlogPost, ContactMessage, Faq, HeroSlide, Partnership, Product, ResearchArea, Service, User

TEST_SCHEMA_SQL = [
    """
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        password VARCHAR(255),
        role VARCHAR(50),
        created_at DATETIME,
        reset_token VARCHAR(255),
        reset_token_expiry DATETIME
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title VARCHAR(255),
        description TEXT,
        slug VARCHAR(255),
        icon_key VARCHAR(255),
        display_order INTEGER,
        is_active BOOLEAN,
        created_at DATETIME,
        updated_at DATETIME,
        updated_by INTEGER
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS research_areas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title VARCHAR(255),
        description TEXT,
        focus_tag VARCHAR(255),
        display_order INTEGER,
        is_active BOOLEAN,
        created_at DATETIME,
        updated_at DATETIME,
        updated_by INTEGER
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name VARCHAR(100),
        description TEXT,
        category VARCHAR(50),
        slug VARCHAR(120),
        tagline VARCHAR(200),
        status VARCHAR(20),
        featured BOOLEAN,
        clinical_benefits TEXT,
        image_url VARCHAR(500),
        created_at DATETIME,
        updated_at DATETIME
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS partnerships (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        partner_type VARCHAR(255),
        organization_name VARCHAR(255),
        description TEXT,
        logo_url VARCHAR(255),
        website_url VARCHAR(255),
        display_order INTEGER,
        is_active BOOLEAN,
        created_at DATETIME,
        updated_at DATETIME,
        updated_by INTEGER
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS blog_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title VARCHAR(150),
        content TEXT,
        document_url VARCHAR(500),
        document_name VARCHAR(255),
        image_url VARCHAR(500),
        status VARCHAR(20),
        created_at DATETIME,
        updated_at DATETIME
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name VARCHAR(100),
        email VARCHAR(100),
        phone VARCHAR(30),
        subject VARCHAR(200),
        message TEXT,
        message_type VARCHAR(50),
        status VARCHAR(20),
        created_at DATETIME,
        replied_at DATETIME,
        reply_message TEXT,
        assigned_to INTEGER
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS hero_slides (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tag VARCHAR(255),
        title VARCHAR(255),
        description TEXT,
        image_url VARCHAR(500),
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME,
        updated_at DATETIME
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS faqs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question VARCHAR(500) NOT NULL,
        answer TEXT NOT NULL,
        additional_info TEXT,
        category VARCHAR(255) DEFAULT 'General',
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME,
        updated_at DATETIME
    )
    """,
]


class NutriomedicsApiTests(TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        with connection.cursor() as cursor:
            for ddl in TEST_SCHEMA_SQL:
                cursor.execute(ddl)

    def setUp(self):
        self.client = APIClient()
        login_rate_limiter._attempts.clear()

        self.admin = User.objects.create(
            name="Admin User",
            email="admin@test.com",
            password=hash_password("adminPass123"),
            role="admin",
            created_at=datetime.utcnow(),
            reset_token="secret-reset-tok",
            reset_token_expiry=datetime.utcnow() + timedelta(hours=1),
        )
        self.regular_user = User.objects.create(
            name="Staff User",
            email="staff@test.com",
            password=hash_password("staffPass123"),
            role="user",
            created_at=datetime.utcnow(),
        )
        self.admin_token = generate_token(self.admin.email, self.admin.role, self.admin.id)
        self.user_token = generate_token(self.regular_user.email, self.regular_user.role, self.regular_user.id)

    def auth_headers(self, token):
        return {"HTTP_AUTHORIZATION": f"Bearer {token}"}

    # ── Health ───────────────────────────────────────────────────────────────

    def test_health_endpoint(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {"status": "ok"})

    # ── Login (BCrypt compatible with Spring Boot) ───────────────────────────

    def test_login_with_bcrypt_password_returns_token_without_secrets(self):
        res = self.client.post(
            "/api/users/login",
            {"email": "admin@test.com", "password": "adminPass123"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("token", data)
        self.assertEqual(data["email"], "admin@test.com")
        self.assertNotIn("password", data)
        self.assertNotIn("resetToken", data)
        self.assertNotIn("resetTokenExpiry", data)

    def test_login_rate_limits_after_five_failures(self):
        for _ in range(5):
            res = self.client.post(
                "/api/users/login",
                {"email": "admin@test.com", "password": "wrong"},
                format="json",
            )
            self.assertEqual(res.status_code, 401)
        res = self.client.post(
            "/api/users/login",
            {"email": "admin@test.com", "password": "adminPass123"},
            format="json",
        )
        self.assertEqual(res.status_code, 429)

    # ── Security Fix 1: Never expose password / resetToken / resetTokenExpiry ─

    def test_public_products_and_blogs_never_expose_user_secrets(self):
        Product.objects.create(
            user=self.admin,
            name="Diabro",
            description="Clinical nutrition formula",
            category="Metabolic",
            status="active",
            featured=True,
        )
        BlogPost.objects.create(
            user=self.admin,
            title="Nutrition Update",
            content="Published article",
            status="published",
        )

        for url in ("/api/products", "/api/blog/posts"):
            res = self.client.get(url)
            self.assertEqual(res.status_code, 200)
            body = res.content.decode()
            self.assertNotIn("password", body)
            self.assertNotIn("resetToken", body)
            self.assertNotIn("secret-reset-tok", body)
            self.assertNotIn("resetTokenExpiry", body)

    # ── Security Fix 2: change-password ownership enforcement ────────────────

    def test_change_password_non_admin_cannot_change_other_user(self):
        res = self.client.post(
            "/api/users/change-password",
            {
                "userId": self.admin.id,
                "currentPassword": "adminPass123",
                "newPassword": "newPassword99",
            },
            format="json",
            **self.auth_headers(self.user_token),
        )
        self.assertEqual(res.status_code, 403)

    def test_change_password_non_admin_can_change_own_password(self):
        res = self.client.post(
            "/api/users/change-password",
            {
                "userId": self.regular_user.id,
                "currentPassword": "staffPass123",
                "newPassword": "newStaffPassword99",
            },
            format="json",
            **self.auth_headers(self.user_token),
        )
        self.assertEqual(res.status_code, 200)

    def test_change_password_admin_can_change_other_user(self):
        res = self.client.post(
            "/api/users/change-password",
            {
                "userId": self.regular_user.id,
                "currentPassword": "staffPass123",
                "newPassword": "adminResetStaff99",
            },
            format="json",
            **self.auth_headers(self.admin_token),
        )
        self.assertEqual(res.status_code, 200)

    # ── Forgot & Reset Password ──────────────────────────────────────────────

    @patch("api.views.email_service.send_password_reset_email", return_value=True)
    def test_forgot_and_reset_password_flow(self, mock_send):
        res = self.client.post(
            "/api/users/forgot-password",
            {"email": "staff@test.com"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.regular_user.refresh_from_db()
        token = self.regular_user.reset_token
        self.assertIsNotNone(token)
        self.assertNotIn(token, res.content.decode())
        mock_send.assert_called_once()

        reset_res = self.client.post(
            "/api/users/reset-password",
            {"token": token, "newPassword": "brandNewPassword1"},
            format="json",
        )
        self.assertEqual(reset_res.status_code, 200)

    # ── URL/Cloudinary-only image policy ─────────────────────────────────────

    def test_hero_slide_local_upload_is_rejected(self):
        res = self.client.post(
            "/api/hero-slides/upload-image",
            {},
            **self.auth_headers(self.admin_token),
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn("Cloudinary", res.json()["error"])

    # ── Contact Submit & Admin Pagination ────────────────────────────────────

    @patch("api.views.email_service.send_acknowledgment", return_value=True)
    @patch("api.views.email_service.notify_company", return_value=True)
    def test_contact_submit_and_admin_pagination(self, mock_notify, mock_ack):
        res = self.client.post(
            "/api/contact",
            {
                "fullName": "Jane Doe",
                "email": "jane@example.com",
                "subject": "Hospital inquiry",
                "message": "Hello Nutriomedics",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.json()["status"], "success")
        mock_notify.assert_called_once()
        mock_ack.assert_called_once()

        list_res = self.client.get(
            "/api/contact/admin/messages/paginated?page=0&size=10&search=Hospital&status=unread",
            **self.auth_headers(self.admin_token),
        )
        self.assertEqual(list_res.status_code, 200)
        data = list_res.json()
        self.assertEqual(data["totalItems"], 1)
        self.assertEqual(data["unreadCount"], 1)
        self.assertEqual(data["messages"][0]["fullName"], "Jane Doe")

    # ── Public active endpoints & Admin CRUD ─────────────────────────────────

    def test_services_research_partnerships_faqs_hero_slides_active(self):
        Service.objects.create(title="Consultancy", is_active=True, display_order=1)
        Service.objects.create(title="Hidden", is_active=False, display_order=2)
        ResearchArea.objects.create(title="Diabetes", focus_tag="Chronic", is_active=True, display_order=1)
        Partnership.objects.create(organization_name="Partner A", is_active=True, display_order=1)
        Faq.objects.create(question="Q1?", answer="A1", is_active=True, display_order=1)
        HeroSlide.objects.create(tag="Tag", title="Slide 1", image_url="https://res.cloudinary.com/demo/s.jpg", is_active=True, display_order=1)

        self.assertEqual(len(self.client.get("/api/services/active").json()), 1)
        self.assertEqual(len(self.client.get("/api/research/active").json()), 1)
        self.assertEqual(len(self.client.get("/api/partnerships/active").json()), 1)
        self.assertEqual(len(self.client.get("/api/faqs/active").json()), 1)
        self.assertEqual(len(self.client.get("/api/hero-slides/active").json()), 1)

        # Admin-only endpoints reject unauthenticated callers
        self.assertEqual(self.client.get("/api/users").status_code, 403)
        self.assertEqual(self.client.get("/api/contact/admin/messages").status_code, 403)
