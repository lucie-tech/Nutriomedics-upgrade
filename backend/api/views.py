"""
API views mirroring every Spring Boot endpoint, URL, and JSON response shape.
"""
import uuid
from datetime import datetime, timedelta

from django.conf import settings
from django.core.paginator import Paginator
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from . import email_service
from .auth import (
    IsAdminRole,
    IsAuthenticatedUser,
    check_password,
    generate_token,
    hash_password,
    login_rate_limiter,
)
from .models import (
    BlogPost,
    ContactMessage,
    Faq,
    HeroSlide,
    Partnership,
    Product,
    ResearchArea,
    Service,
    User,
)
from .serializers import (
    BlogPostSerializer,
    ContactMessageSerializer,
    FaqSerializer,
    HeroSlideSerializer,
    PartnershipSerializer,
    ProductSerializer,
    ResearchAreaSerializer,
    ServiceSerializer,
    UserSerializer,
)


def _now():
    return datetime.utcnow()


# ── HEALTH CHECK ─────────────────────────────────────────────────────────────

@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    return Response({"status": "ok"})


# ── AUTH & USERS (/api/users) ────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    email = (request.data.get("email") or "").strip()
    password = request.data.get("password") or ""

    if not email or not password:
        return Response({"error": "Email and password are required"}, status=status.HTTP_400_BAD_REQUEST)

    if "@" not in email or len(email) < 5:
        return Response({"error": "Invalid email or password"}, status=status.HTTP_401_UNAUTHORIZED)

    if not login_rate_limiter.is_allowed(email):
        return Response(
            {"error": "Too many login attempts. Please wait 1 minute."},
            status=status.HTTP_429_TOO_MANY_REQUESTS,
        )

    user = User.objects.filter(email=email).first()
    if user is None or not check_password(password, user.password or ""):
        login_rate_limiter.record_failure(email)
        return Response({"error": "Invalid email or password"}, status=status.HTTP_401_UNAUTHORIZED)

    login_rate_limiter.reset(email)
    token = generate_token(user.email, user.role or "user", user.id)
    return Response({
        "token": token,
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "createdAt": user.created_at.isoformat() if user.created_at else None,
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def forgot_password_view(request):
    email = (request.data.get("email") or "").strip()
    generic_ok = {"message": "If your email is registered, you will receive a reset link"}

    if email:
        user = User.objects.filter(email=email).first()
        if user:
            token = str(uuid.uuid4())
            user.reset_token = token
            user.reset_token_expiry = _now() + timedelta(hours=1)
            user.save(update_fields=["reset_token", "reset_token_expiry"])
            reset_link = f"{settings.SITE_URL}/reset-password?token={token}"
            email_service.send_password_reset_email(email, reset_link)

    return Response(generic_ok)


@api_view(["POST"])
@permission_classes([AllowAny])
def reset_password_view(request):
    token = (request.data.get("token") or "").strip()
    new_password = request.data.get("newPassword") or ""

    if len(new_password) < 8:
        return Response(
            {"error": "Password must be at least 8 characters"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = User.objects.filter(reset_token=token).first() if token else None
    if not user:
        return Response({"error": "Invalid or expired reset token"}, status=status.HTTP_400_BAD_REQUEST)

    if not user.reset_token_expiry or user.reset_token_expiry < _now():
        return Response({"error": "Reset token has expired"}, status=status.HTTP_400_BAD_REQUEST)

    user.password = hash_password(new_password)
    user.reset_token = None
    user.reset_token_expiry = None
    user.save(update_fields=["password", "reset_token", "reset_token_expiry"])
    return Response({"message": "Password reset successful! You can now login."})


@api_view(["POST"])
@permission_classes([IsAuthenticatedUser])
def change_password_view(request):
    current_user = request.user
    is_admin = current_user.is_admin or (
        isinstance(request.auth, dict) and (request.auth.get("role") or "").lower() == "admin"
    )

    raw_user_id = request.data.get("userId")
    if raw_user_id is not None:
        try:
            target_user_id = int(raw_user_id)
        except (TypeError, ValueError):
            return Response({"error": "Invalid userId"}, status=status.HTTP_400_BAD_REQUEST)
    else:
        target_user_id = current_user.id

    if target_user_id is None:
        return Response({"error": "userId is required"}, status=status.HTTP_400_BAD_REQUEST)

    # Security fix: non-admins may ONLY change their own password
    if not is_admin and current_user.id != target_user_id:
        return Response(
            {"error": "You can only change your own password"},
            status=status.HTTP_403_FORBIDDEN,
        )

    current_password = request.data.get("currentPassword")
    new_password = request.data.get("newPassword")
    if not current_password or not new_password:
        return Response(
            {"error": "Current password and new password are required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(str(new_password)) < 8:
        return Response(
            {"error": "New password must be at least 8 characters"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    target_user = User.objects.filter(id=target_user_id).first()
    if not target_user:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    if not check_password(str(current_password), target_user.password or ""):
        return Response(
            {"error": "Current password is incorrect"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    target_user.password = hash_password(str(new_password))
    target_user.save(update_fields=["password"])
    return Response({"message": "Password updated successfully"})


@api_view(["GET", "POST"])
@permission_classes([IsAdminRole])
def users_list_create(request):
    if request.method == "GET":
        return Response(UserSerializer(User.objects.all().order_by("id"), many=True).data)

    email = (request.data.get("email") or "").strip()
    if not email:
        return Response({"error": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)
    if User.objects.filter(email=email).exists():
        return Response({"error": "Email already exists"}, status=status.HTTP_400_BAD_REQUEST)

    password = request.data.get("password") or ""
    if len(password) < 8:
        return Response({"error": "Password must be at least 8 characters"}, status=status.HTTP_400_BAD_REQUEST)

    serializer = UserSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save(password=hash_password(password), created_at=_now())
    return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


@api_view(["GET", "PUT", "DELETE"])
@permission_classes([IsAdminRole])
def user_detail(request, pk: int):
    user = get_object_or_404(User, pk=pk)

    if request.method == "GET":
        return Response(UserSerializer(user).data)

    if request.method == "PUT":
        serializer = UserSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        new_pw = request.data.get("password")
        if new_pw:
            serializer.save(password=hash_password(new_pw))
        else:
            serializer.save(password=user.password)
        return Response(UserSerializer(user).data)

    user.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
@permission_classes([IsAdminRole])
def user_by_email(request, email: str):
    user = get_object_or_404(User, email=email)
    return Response(UserSerializer(user).data)


# ── PRODUCTS (/api/products) ─────────────────────────────────────────────────

@api_view(["GET", "POST"])
def products_list_create(request):
    if request.method == "GET":
        qs = Product.objects.select_related("user").order_by("id")
        return Response(ProductSerializer(qs, many=True).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    # URL/Cloudinary-only: reject multipart local disk uploads cleanly
    if request.content_type and "multipart/form-data" in request.content_type:
        return Response(
            {"error": "Local file uploads are disabled. Please send JSON with a Cloudinary imageUrl."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = ProductSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    now = _now()
    product = serializer.save(
        created_at=now,
        updated_at=now,
        status=serializer.validated_data.get("status") or "active",
        featured=bool(serializer.validated_data.get("featured", False)),
    )
    return Response(ProductSerializer(product).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([AllowAny])
def products_by_category(request, category: str):
    qs = Product.objects.select_related("user").filter(category=category).order_by("id")
    return Response(ProductSerializer(qs, many=True).data)


@api_view(["GET", "PUT", "DELETE"])
def product_detail(request, pk: int):
    product = get_object_or_404(Product.objects.select_related("user"), pk=pk)

    if request.method == "GET":
        return Response(ProductSerializer(product).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    if request.method == "PUT":
        serializer = ProductSerializer(product, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = serializer.save(updated_at=_now())
        return Response(ProductSerializer(updated).data)

    product.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ── SERVICES (/api/services) ─────────────────────────────────────────────────

@api_view(["GET", "POST"])
def services_list_create(request):
    if request.method == "GET":
        qs = Service.objects.all().order_by("display_order", "id")
        return Response(ServiceSerializer(qs, many=True).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    serializer = ServiceSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    now = _now()
    service = serializer.save(created_at=now, updated_at=now)
    return Response(ServiceSerializer(service).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([AllowAny])
def services_active(request):
    qs = Service.objects.filter(is_active=True).order_by("display_order", "id")
    return Response(ServiceSerializer(qs, many=True).data)


@api_view(["GET", "PUT", "DELETE"])
def service_detail(request, pk: int):
    service = get_object_or_404(Service, pk=pk)

    if request.method == "GET":
        return Response(ServiceSerializer(service).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    if request.method == "PUT":
        serializer = ServiceSerializer(service, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = serializer.save(updated_at=_now())
        return Response(ServiceSerializer(updated).data)

    service.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ── RESEARCH (/api/research) ─────────────────────────────────────────────────

@api_view(["GET", "POST"])
def research_list_create(request):
    if request.method == "GET":
        qs = ResearchArea.objects.all().order_by("display_order", "id")
        return Response(ResearchAreaSerializer(qs, many=True).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    serializer = ResearchAreaSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    now = _now()
    area = serializer.save(created_at=now, updated_at=now)
    return Response(ResearchAreaSerializer(area).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([AllowAny])
def research_active(request):
    qs = ResearchArea.objects.filter(is_active=True).order_by("display_order", "id")
    return Response(ResearchAreaSerializer(qs, many=True).data)


@api_view(["GET", "PUT", "DELETE"])
def research_detail(request, pk: int):
    area = get_object_or_404(ResearchArea, pk=pk)

    if request.method == "GET":
        return Response(ResearchAreaSerializer(area).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    if request.method == "PUT":
        serializer = ResearchAreaSerializer(area, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = serializer.save(updated_at=_now())
        return Response(ResearchAreaSerializer(updated).data)

    area.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ── PARTNERSHIPS (/api/partnerships) ─────────────────────────────────────────

@api_view(["GET", "POST"])
def partnerships_list_create(request):
    if request.method == "GET":
        qs = Partnership.objects.all().order_by("display_order", "id")
        return Response(PartnershipSerializer(qs, many=True).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    serializer = PartnershipSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    now = _now()
    partner = serializer.save(created_at=now, updated_at=now)
    return Response(PartnershipSerializer(partner).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([AllowAny])
def partnerships_active(request):
    qs = Partnership.objects.filter(is_active=True).order_by("display_order", "id")
    return Response(PartnershipSerializer(qs, many=True).data)


@api_view(["GET", "PUT", "DELETE"])
def partnership_detail(request, pk: int):
    partner = get_object_or_404(Partnership, pk=pk)

    if request.method == "GET":
        return Response(PartnershipSerializer(partner).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    if request.method == "PUT":
        serializer = PartnershipSerializer(partner, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = serializer.save(updated_at=_now())
        return Response(PartnershipSerializer(updated).data)

    partner.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ── BLOG (/api/blog) ─────────────────────────────────────────────────────────

@api_view(["GET", "POST"])
def blog_posts_list_create(request):
    if request.method == "GET":
        qs = BlogPost.objects.select_related("user").filter(status="published").order_by("-created_at", "-id")
        return Response(BlogPostSerializer(qs, many=True).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    serializer = BlogPostSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    now = _now()
    post = serializer.save(created_at=now, updated_at=now)
    return Response(BlogPostSerializer(post).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAdminRole])
def blog_posts_all(request):
    qs = BlogPost.objects.select_related("user").order_by("-created_at", "-id")
    return Response(BlogPostSerializer(qs, many=True).data)


@api_view(["GET", "PUT", "DELETE"])
def blog_post_detail(request, pk: int):
    post = get_object_or_404(BlogPost.objects.select_related("user"), pk=pk)

    if request.method == "GET":
        return Response(BlogPostSerializer(post).data)

    if not IsAdminRole().has_permission(request, None):
        return Response({"error": "Admin role required"}, status=status.HTTP_403_FORBIDDEN if request.user else status.HTTP_401_UNAUTHORIZED)

    if request.method == "PUT":
        serializer = BlogPostSerializer(post, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = serializer.save(updated_at=_now())
        return Response(BlogPostSerializer(updated).data)

    post.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST"])
@permission_classes([IsAdminRole])
def blog_post_attach_document(request, pk: int):
    post = get_object_or_404(BlogPost.objects.select_related("user"), pk=pk)
    post.document_url = request.data.get("documentUrl")
    post.document_name = request.data.get("documentName")
    post.updated_at = _now()
    post.save(update_fields=["document_url", "document_name", "updated_at"])
    return Response(BlogPostSerializer(post).data)


@api_view(["DELETE"])
@permission_classes([IsAdminRole])
def blog_post_remove_document(request, pk: int):
    post = get_object_or_404(BlogPost.objects.select_related("user"), pk=pk)
    post.document_url = None
    post.document_name = None
    post.updated_at = _now()
    post.save(update_fields=["document_url", "document_name", "updated_at"])
    return Response(BlogPostSerializer(post).data)


# ── CONTACT (/api/contact) ───────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([AllowAny])
def contact_submit(request):
    serializer = ContactMessageSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    msg = serializer.save(created_at=_now(), status="unread", message_type="general")

    # Best-effort email delivery (matches Spring Boot behavior)
    email_service.notify_company(msg.full_name, msg.email, msg.subject, msg.message)
    if msg.email:
        email_service.send_acknowledgment(msg.email, msg.full_name)

    return Response(
        {"message": "Your message has been sent successfully!", "status": "success"},
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([IsAdminRole])
def contact_messages_paginated(request):
    page = max(int(request.query_params.get("page", 0)), 0)
    size = min(max(int(request.query_params.get("size", 10)), 1), 100)
    search = (request.query_params.get("search") or "").strip()
    msg_status = (request.query_params.get("status") or "").strip()

    qs = ContactMessage.objects.all().order_by("-created_at", "-id")
    if search:
        qs = qs.filter(
            Q(full_name__icontains=search)
            | Q(email__icontains=search)
            | Q(subject__icontains=search)
            | Q(message__icontains=search)
        )
    if msg_status and msg_status.lower() != "all":
        qs = qs.filter(status=msg_status)

    paginator = Paginator(qs, size)
    page_obj = paginator.get_page(page + 1)  # Spring pages are 0-indexed

    return Response({
        "messages": ContactMessageSerializer(page_obj.object_list, many=True).data,
        "currentPage": page,
        "totalItems": paginator.count,
        "totalPages": paginator.num_pages,
        "unreadCount": ContactMessage.objects.filter(status="unread").count(),
        "readCount": ContactMessage.objects.filter(status="read").count(),
        "repliedCount": ContactMessage.objects.filter(status="replied").count(),
    })


@api_view(["GET"])
@permission_classes([IsAdminRole])
def contact_messages_unread(request):
    qs = ContactMessage.objects.filter(status="unread").order_by("-created_at", "-id")
    return Response(ContactMessageSerializer(qs, many=True).data)


@api_view(["GET"])
@permission_classes([IsAdminRole])
def contact_messages_all(request):
    qs = ContactMessage.objects.all().order_by("-created_at", "-id")
    return Response(ContactMessageSerializer(qs, many=True).data)


@api_view(["GET", "DELETE"])
@permission_classes([IsAdminRole])
def contact_message_detail(request, pk: int):
    msg = get_object_or_404(ContactMessage, pk=pk)
    if request.method == "GET":
        return Response(ContactMessageSerializer(msg).data)
    msg.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["PUT"])
@permission_classes([IsAdminRole])
def contact_message_mark_read(request, pk: int):
    msg = get_object_or_404(ContactMessage, pk=pk)
    msg.status = "read"
    msg.save(update_fields=["status"])
    return Response(ContactMessageSerializer(msg).data)


@api_view(["POST"])
@permission_classes([IsAdminRole])
def contact_message_reply(request, pk: int):
    msg = get_object_or_404(ContactMessage, pk=pk)
    reply_text = request.data.get("replyMessage") or ""
    msg.status = "replied"
    msg.reply_message = reply_text
    msg.replied_at = _now()
    msg.save(update_fields=["status", "reply_message", "replied_at"])

    if msg.email:
        email_service.send_reply(msg.email, msg.full_name, msg.subject, reply_text)

    return Response(ContactMessageSerializer(msg).data)


# ── HERO SLIDES (/api/hero-slides) ───────────────────────────────────────────

@api_view(["GET"])
@permission_classes([AllowAny])
def hero_slides_active(request):
    qs = HeroSlide.objects.filter(is_active=True).order_by("display_order", "id")
    return Response(HeroSlideSerializer(qs, many=True).data)


@api_view(["GET", "POST"])
@permission_classes([IsAdminRole])
def hero_slides_list_create(request):
    if request.method == "GET":
        qs = HeroSlide.objects.all().order_by("display_order", "id")
        return Response(HeroSlideSerializer(qs, many=True).data)

    serializer = HeroSlideSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    now = _now()
    slide = serializer.save(created_at=now, updated_at=now)
    return Response(HeroSlideSerializer(slide).data, status=status.HTTP_201_CREATED)


@api_view(["GET", "PUT", "DELETE"])
@permission_classes([IsAdminRole])
def hero_slide_detail(request, pk: int):
    slide = get_object_or_404(HeroSlide, pk=pk)
    if request.method == "GET":
        return Response(HeroSlideSerializer(slide).data)
    if request.method == "PUT":
        serializer = HeroSlideSerializer(slide, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = serializer.save(updated_at=_now())
        return Response(HeroSlideSerializer(updated).data)
    slide.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST"])
@permission_classes([IsAdminRole])
def hero_slides_upload_image_disabled(request):
    return Response(
        {"error": "Local disk image uploads are disabled on free hosting. Please provide a Cloudinary imageUrl."},
        status=status.HTTP_400_BAD_REQUEST,
    )


# ── FAQS (/api/faqs) ─────────────────────────────────────────────────────────

@api_view(["GET"])
@permission_classes([AllowAny])
def faqs_active(request):
    qs = Faq.objects.filter(is_active=True).order_by("display_order", "id")
    return Response(FaqSerializer(qs, many=True).data)


@api_view(["GET", "POST"])
@permission_classes([IsAdminRole])
def faqs_list_create(request):
    if request.method == "GET":
        qs = Faq.objects.all().order_by("display_order", "id")
        return Response(FaqSerializer(qs, many=True).data)

    serializer = FaqSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    now = _now()
    faq = serializer.save(created_at=now, updated_at=now)
    return Response(FaqSerializer(faq).data, status=status.HTTP_201_CREATED)


@api_view(["PUT", "DELETE"])
@permission_classes([IsAdminRole])
def faq_detail(request, pk: int):
    faq = get_object_or_404(Faq, pk=pk)
    if request.method == "PUT":
        serializer = FaqSerializer(faq, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = serializer.save(updated_at=_now())
        return Response(FaqSerializer(updated).data)
    faq.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
