import json
import logging
from email.utils import parseaddr
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.mail.backends.base import BaseEmailBackend

logger = logging.getLogger(__name__)

BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email'


def _format_recipients(addresses):
    return [{'email': parseaddr(addr)[1] or addr} for addr in addresses if addr]


class BrevoEmailBackend(BaseEmailBackend):
    """Send Django emails over HTTPS via the Brevo transactional email API."""

    def send_messages(self, email_messages):
        if not email_messages:
            return 0

        api_key = getattr(settings, 'BREVO_API_KEY', '').strip()
        default_sender_name = getattr(settings, 'BREVO_SENDER_NAME', 'AListō')

        if not api_key:
            if self.fail_silently:
                return 0
            raise ValueError('BREVO_API_KEY is not configured.')

        sent_count = 0
        for message in email_messages:
            from_email = message.from_email or settings.DEFAULT_FROM_EMAIL
            display_name, email_addr = parseaddr(from_email)
            sender = {
                'email': email_addr or from_email,
                'name': display_name or default_sender_name,
            }

            to_list = _format_recipients(message.to)
            if not to_list:
                continue

            if getattr(message, 'content_subtype', 'plain') == 'html':
                text_content = None
                html_content = message.body
            else:
                text_content = message.body
                html_content = None
                for content, mimetype in getattr(message, 'alternatives', []):
                    if mimetype == 'text/html':
                        html_content = content
                        break

            payload = {
                'sender': sender,
                'to': to_list,
                'subject': message.subject,
            }
            if text_content:
                payload['textContent'] = text_content
            if html_content:
                payload['htmlContent'] = html_content

            cc_list = _format_recipients(getattr(message, 'cc', []))
            if cc_list:
                payload['cc'] = cc_list

            bcc_list = _format_recipients(getattr(message, 'bcc', []))
            if bcc_list:
                payload['bcc'] = bcc_list

            request = Request(
                BREVO_API_URL,
                data=json.dumps(payload).encode('utf-8'),
                headers={
                    'api-key': api_key,
                    'accept': 'application/json',
                    'content-type': 'application/json',
                },
                method='POST',
            )

            try:
                with urlopen(request, timeout=15) as response:
                    if 200 <= response.status < 300:
                        sent_count += 1
            except HTTPError as exc:
                error_body = exc.read().decode('utf-8', errors='replace')
                logger.error(
                    'Brevo API returned HTTP %s: %s', exc.code, error_body
                )
                if not self.fail_silently:
                    raise
            except URLError as exc:
                logger.error('Brevo API request failed: %s', exc.reason)
                if not self.fail_silently:
                    raise

        return sent_count
