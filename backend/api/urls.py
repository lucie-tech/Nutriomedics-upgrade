from django.urls import path
from . import views

urlpatterns = [
    # Health
    path("health", views.health_check),

    # Users & Auth (matches Spring Boot /api/users/*)
    path("users/login", views.login_view),
    path("users/forgot-password", views.forgot_password_view),
    path("users/reset-password", views.reset_password_view),
    path("users/change-password", views.change_password_view),
    path("users/email/<str:email>", views.user_by_email),
    path("users/<int:pk>", views.user_detail),
    path("users", views.users_list_create),

    # Products
    path("products/category/<str:category>", views.products_by_category),
    path("products/<int:pk>", views.product_detail),
    path("products", views.products_list_create),

    # Services
    path("services/active", views.services_active),
    path("services/<int:pk>", views.service_detail),
    path("services", views.services_list_create),

    # Research
    path("research/active", views.research_active),
    path("research/<int:pk>", views.research_detail),
    path("research", views.research_list_create),

    # Partnerships
    path("partnerships/active", views.partnerships_active),
    path("partnerships/<int:pk>", views.partnership_detail),
    path("partnerships", views.partnerships_list_create),

    # Blog
    path("blog/posts/all", views.blog_posts_all),
    path("blog/posts/<int:pk>/document-url", views.blog_post_attach_document),
    path("blog/posts/<int:pk>/document", views.blog_post_remove_document),
    path("blog/posts/<int:pk>", views.blog_post_detail),
    path("blog/posts", views.blog_posts_list_create),

    # Contact
    path("contact/admin/messages/paginated", views.contact_messages_paginated),
    path("contact/admin/messages/unread", views.contact_messages_unread),
    path("contact/admin/messages/<int:pk>/read", views.contact_message_mark_read),
    path("contact/admin/messages/<int:pk>/reply", views.contact_message_reply),
    path("contact/admin/messages/<int:pk>", views.contact_message_detail),
    path("contact/admin/messages", views.contact_messages_all),
    path("contact", views.contact_submit),

    # Hero Slides
    path("hero-slides/active", views.hero_slides_active),
    path("hero-slides/upload-image", views.hero_slides_upload_image_disabled),
    path("hero-slides/<int:pk>", views.hero_slide_detail),
    path("hero-slides", views.hero_slides_list_create),

    # FAQs
    path("faqs/active", views.faqs_active),
    path("faqs/<int:pk>", views.faq_detail),
    path("faqs", views.faqs_list_create),
]
