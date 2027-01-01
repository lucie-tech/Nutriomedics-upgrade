"""
Resend email client using `requests` with HTML escaping for all visitor inputs.
"""
import html
import logging
import requests
from django.conf import settings

logger = logging.getLogger(__name__)
RESEND_URL = "https://api.resend.com/emails"


def _send_email(to_email: str, subject: str, html_content: str, reply_to: str | None = None) -> bool:
    if not settings.RESEND_API_KEY:
        logger.warning("RESEND_API_KEY not configured; skipping email to %s", to_email)
        return False

    payload = {
        "from": settings.FROM_EMAIL,
        "to": [to_email],
        "subject": subject,
        "html": html_content,
    }
    if reply_to:
        payload["reply_to"] = reply_to

    try:
        resp = requests.post(
            RESEND_URL,
            json=payload,
            headers={
                "Authorization": f"Bearer {settings.RESEND_API_KEY}",
                "Content-Type": "application/json",
            },
            timeout=10,
        )
        resp.raise_for_status()
        return True
    except requests.RequestException as exc:
        logger.error("Failed to send email via Resend to %s: %s", to_email, exc)
        return False


def notify_company(visitor_name: str, visitor_email: str, subject: str, message: str) -> bool:
    safe_name = html.escape(visitor_name or "Visitor")
    safe_email = html.escape(visitor_email or "")
    safe_subject = html.escape(subject or "No Subject")
    safe_message = html.escape(message or "")
    body = (
        '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">'
        '<h2 style="color:#0F6E56;">New Website Contact Message</h2>'
        f"<p><strong>From:</strong> {safe_name}<br>"
        f"<strong>Email:</strong> {safe_email}<br>"
        f"<strong>Subject:</strong> {safe_subject}</p>"
        f'<div style="background:#f7f9f8;padding:15px;border-left:4px solid #0F6E56;white-space:pre-wrap;">{safe_message}</div>'
        "</div>"
    )
    return _send_email(
        settings.COMPANY_EMAIL,
        f"New Contact Message: {subject or 'Website Inquiry'}",
        body,
        reply_to=visitor_email,
    )


def send_acknowledgment(visitor_email: str, visitor_name: str) -> bool:
    safe_name = html.escape(visitor_name or "Valued Visitor")
    safe_company_email = html.escape(settings.COMPANY_EMAIL)
    body = (
        '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;">'
        '<h2 style="color:#0F6E56;">Thank you for reaching out!</h2>'
        f"<p>Dear {safe_name},</p>"
        "<p>We have received your message and our team at Nutriomedics will respond within 1–2 business days.</p>"
        f'<p>For urgent matters, email <a href="mailto:{safe_company_email}">{safe_company_email}</a>.</p>'
        "<p><strong>Nutriomedics Team</strong><br>Dodoma, Tanzania</p></div>"
    )
    return _send_email(
        visitor_email,
        f"We've received your message - {settings.COMPANY_NAME}",
        body,
        reply_to=settings.COMPANY_EMAIL,
    )


def send_reply(visitor_email: str, visitor_name: str, original_subject: str, reply_message: str) -> bool:
    safe_name = html.escape(visitor_name or "Valued Visitor")
    safe_reply = html.escape(reply_message or "")
    safe_company_email = html.escape(settings.COMPANY_EMAIL)
    body = (
        '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;">'
        f"<p>Dear {safe_name},</p>"
        "<p>Thank you for contacting Nutriomedics. Here is our response to your inquiry:</p>"
        f'<div style="background:#f7f9f8;padding:18px;border-left:4px solid #0F6E56;white-space:pre-wrap;">{safe_reply}</div>'
        f'<p>Feel free to reply or reach us at <a href="mailto:{safe_company_email}">{safe_company_email}</a>.</p>'
        "<p><strong>Nutriomedics Company Limited</strong><br>Dodoma, Tanzania</p></div>"
    )
    return _send_email(
        visitor_email,
        f"Re: {original_subject or 'Your Inquiry'} - {settings.COMPANY_NAME}",
        body,
        reply_to=settings.COMPANY_EMAIL,
    )


def send_password_reset_email(to_email: str, reset_link: str) -> bool:
    safe_link = html.escape(reset_link, quote=True)
    body = (
        '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;">'
        '<h2 style="color:#0F6E56;">Password Reset Request</h2>'
        "<p>We received a request to reset the password for your Nutriomedics admin account.</p>"
        f'<p style="margin:24px 0;"><a href="{safe_link}" style="background:#0F6E56;color:#fff;padding:12px 24px;'
        'text-decoration:none;border-radius:6px;font-weight:bold;">Reset Password</a></p>'
        f'<p style="font-size:0.9em;color:#555;">Or copy this link:<br><a href="{safe_link}">{safe_link}</a></p>'
        "<p style=\"font-size:0.9em;color:#777;\">If you didn't request this, you can safely ignore this email.</p></div>"
    )
    return _send_email(
        to_email,
        f"Password Reset Request - {settings.COMPANY_NAME}",
        body,
    )
