"""
Authentication helpers matching Spring Boot's BCrypt + stateless HS256 JWT setup.

Existing users in PostgreSQL have raw `$2a$` / `$2b$` BCrypt hashes in `users.password`.
Verifying directly with `bcrypt` lets every existing user log in with ZERO database changes.
"""
import threading
import time
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from django.conf import settings
from rest_framework import authentication, exceptions, permissions

from .models import User


# ── BCrypt password helpers ──────────────────────────────────────────────────

def hash_password(raw_password: str) -> str:
    hashed = bcrypt.hashpw(raw_password.encode("utf-8"), bcrypt.gensalt(rounds=10))
    return hashed.decode("utf-8")


def check_password(raw_password: str, encoded_password: str) -> bool:
    if not raw_password or not encoded_password:
        return False
    if not encoded_password.startswith(("$2a$", "$2b$", "$2y$")):
        return False
    try:
        return bcrypt.checkpw(
            raw_password.encode("utf-8"),
            encoded_password.encode("utf-8"),
        )
    except ValueError:
        return False


# ── JWT helpers ──────────────────────────────────────────────────────────────

def generate_token(email: str, role: str, user_id: int) -> str:
    now = datetime.now(timezone.utc)
    exp = now + timedelta(milliseconds=settings.JWT_EXPIRATION_MS)
    payload = {
        "sub": email,
        "role": role,
        "userId": user_id,
        "iat": int(now.timestamp()),
        "exp": int(exp.timestamp()),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")


def decode_token(token: str) -> dict:
    return jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])


# ── DRF Authentication & Permissions ─────────────────────────────────────────

class JWTAuthentication(authentication.BaseAuthentication):
    """Reads `Authorization: Bearer <token>` and attaches the matching User (or None)."""

    def authenticate(self, request):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return None

        token = auth_header[7:].strip()
        if not token:
            return None

        try:
            payload = decode_token(token)
        except jwt.PyJWTError:
            raise exceptions.AuthenticationFailed("Invalid or expired token")

        email = payload.get("sub")
        user_id = payload.get("userId")
        role = payload.get("role")

        if not email:
            raise exceptions.AuthenticationFailed("Invalid token payload")

        user = User.objects.filter(email=email).first()
        if user is None:
            # Keep a lightweight principal matching Spring JwtFilter if token is valid
            user = User(id=user_id, email=email, role=role)

        return (user, payload)


class IsAuthenticatedUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, "is_authenticated", False))


class IsAdminRole(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not getattr(request.user, "is_authenticated", False):
            return False
        token_role = ""
        if isinstance(request.auth, dict):
            token_role = (request.auth.get("role") or "").strip().lower()
        return request.user.is_admin or token_role == "admin"


# ── In-memory login rate limiter (matches Spring RateLimiterService) ─────────

class LoginRateLimiter:
    def __init__(self, max_attempts: int = 5, lockout_seconds: int = 60):
        self.max_attempts = max_attempts
        self.lockout_seconds = lockout_seconds
        self._lock = threading.Lock()
        self._attempts: dict[str, dict] = {}

    def is_allowed(self, email: str) -> bool:
        key = (email or "").lower()
        now = time.time()
        with self._lock:
            record = self._attempts.get(key)
            if not record:
                return True
            if record["lockout_until"] and now < record["lockout_until"]:
                return False
            if record["lockout_until"] and now >= record["lockout_until"]:
                del self._attempts[key]
                return True
            return record["count"] < self.max_attempts

    def record_failure(self, email: str) -> None:
        key = (email or "").lower()
        now = time.time()
        with self._lock:
            record = self._attempts.get(key)
            if not record or (record["lockout_until"] and now >= record["lockout_until"]):
                record = {"count": 0, "lockout_until": None}
            record["count"] += 1
            if record["count"] >= self.max_attempts:
                record["lockout_until"] = now + self.lockout_seconds
            self._attempts[key] = record

    def reset(self, email: str) -> None:
        key = (email or "").lower()
        with self._lock:
            self._attempts.pop(key, None)


login_rate_limiter = LoginRateLimiter()
