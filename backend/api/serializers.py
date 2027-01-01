"""
DRF serializers preserving Spring Boot's exact camelCase JSON keys while reading/writing
the existing snake_case PostgreSQL columns.

Security fix: `UserSerializer` NEVER exposes password, resetToken, or resetTokenExpiry
in API responses (write-only for password input only).
"""
from rest_framework import serializers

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


class UserSerializer(serializers.ModelSerializer):
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    # Write-only: accepted on create/update requests, NEVER returned in responses
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ["id", "name", "email", "role", "createdAt", "password"]
        read_only_fields = ["id", "createdAt"]


class PublicUserSummarySerializer(serializers.ModelSerializer):
    """Safe nested user shape for Product and BlogPost responses (no secrets ever)."""
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = User
        fields = ["id", "name", "email", "role", "createdAt"]


class ServiceSerializer(serializers.ModelSerializer):
    userId = serializers.IntegerField(source="user_id", required=False, allow_null=True)
    iconKey = serializers.CharField(source="icon_key", required=False, allow_blank=True, allow_null=True)
    displayOrder = serializers.IntegerField(source="display_order", required=False, allow_null=True)
    isActive = serializers.BooleanField(source="is_active", required=False, allow_null=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = Service
        fields = [
            "id", "userId", "title", "description", "slug",
            "iconKey", "displayOrder", "isActive", "createdAt", "updatedAt",
        ]
        read_only_fields = ["id", "createdAt", "updatedAt"]


class ResearchAreaSerializer(serializers.ModelSerializer):
    userId = serializers.IntegerField(source="user_id", required=False, allow_null=True)
    focusTag = serializers.CharField(source="focus_tag", required=False, allow_blank=True, allow_null=True)
    displayOrder = serializers.IntegerField(source="display_order", required=False, allow_null=True)
    isActive = serializers.BooleanField(source="is_active", required=False, allow_null=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = ResearchArea
        fields = [
            "id", "userId", "title", "description", "focusTag",
            "displayOrder", "isActive", "createdAt", "updatedAt",
        ]
        read_only_fields = ["id", "createdAt", "updatedAt"]


class ProductSerializer(serializers.ModelSerializer):
    clinicalBenefits = serializers.CharField(
        source="clinical_benefits", required=False, allow_blank=True, allow_null=True
    )
    imageUrl = serializers.CharField(
        source="image_url", required=False, allow_blank=True, allow_null=True
    )
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    user = PublicUserSummarySerializer(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "user", "name", "description", "category", "slug",
            "tagline", "status", "featured", "clinicalBenefits",
            "imageUrl", "createdAt", "updatedAt",
        ]
        read_only_fields = ["id", "user", "createdAt", "updatedAt"]


class PartnershipSerializer(serializers.ModelSerializer):
    userId = serializers.IntegerField(source="user_id", required=False, allow_null=True)
    partnerType = serializers.CharField(source="partner_type", required=False, allow_blank=True, allow_null=True)
    organizationName = serializers.CharField(
        source="organization_name", required=False, allow_blank=True, allow_null=True
    )
    logoUrl = serializers.CharField(source="logo_url", required=False, allow_blank=True, allow_null=True)
    websiteUrl = serializers.CharField(source="website_url", required=False, allow_blank=True, allow_null=True)
    displayOrder = serializers.IntegerField(source="display_order", required=False, allow_null=True)
    isActive = serializers.BooleanField(source="is_active", required=False, allow_null=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = Partnership
        fields = [
            "id", "userId", "partnerType", "organizationName", "description",
            "logoUrl", "websiteUrl", "displayOrder", "isActive", "createdAt", "updatedAt",
        ]
        read_only_fields = ["id", "createdAt", "updatedAt"]


class BlogPostSerializer(serializers.ModelSerializer):
    documentUrl = serializers.CharField(
        source="document_url", required=False, allow_blank=True, allow_null=True
    )
    documentName = serializers.CharField(
        source="document_name", required=False, allow_blank=True, allow_null=True
    )
    imageUrl = serializers.CharField(
        source="image_url", required=False, allow_blank=True, allow_null=True
    )
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    user = PublicUserSummarySerializer(read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            "id", "user", "title", "content", "documentUrl", "documentName",
            "imageUrl", "status", "createdAt", "updatedAt",
        ]
        read_only_fields = ["id", "user", "createdAt", "updatedAt"]


class ContactMessageSerializer(serializers.ModelSerializer):
    fullName = serializers.CharField(source="full_name", required=False, allow_blank=True, allow_null=True)
    messageType = serializers.CharField(source="message_type", required=False, allow_blank=True, allow_null=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    repliedAt = serializers.DateTimeField(source="replied_at", read_only=True)
    replyMessage = serializers.CharField(
        source="reply_message", required=False, allow_blank=True, allow_null=True
    )

    class Meta:
        model = ContactMessage
        fields = [
            "id", "fullName", "email", "phone", "subject", "message",
            "messageType", "status", "createdAt", "repliedAt", "replyMessage",
        ]
        read_only_fields = ["id", "createdAt", "repliedAt"]


class HeroSlideSerializer(serializers.ModelSerializer):
    imageUrl = serializers.CharField(source="image_url", required=False, allow_blank=True, allow_null=True)
    displayOrder = serializers.IntegerField(source="display_order", required=False)
    isActive = serializers.BooleanField(source="is_active", required=False)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = HeroSlide
        fields = [
            "id", "tag", "title", "description", "imageUrl",
            "displayOrder", "isActive", "createdAt", "updatedAt",
        ]
        read_only_fields = ["id", "createdAt", "updatedAt"]


class FaqSerializer(serializers.ModelSerializer):
    additionalInfo = serializers.CharField(
        source="additional_info", required=False, allow_blank=True, allow_null=True
    )
    displayOrder = serializers.IntegerField(source="display_order", required=False)
    isActive = serializers.BooleanField(source="is_active", required=False)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = Faq
        fields = [
            "id", "question", "answer", "additionalInfo", "category",
            "displayOrder", "isActive", "createdAt", "updatedAt",
        ]
        read_only_fields = ["id", "createdAt", "updatedAt"]
