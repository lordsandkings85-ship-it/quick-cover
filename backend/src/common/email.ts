export type EmailDeliveryStatus = 'SENT' | 'NOT_CONFIGURED' | 'FAILED';

/**
 * Sends a transactional email through Resend when RESEND_API_KEY is configured.
 * No email SDK is installed: Resend exposes a simple HTTPS JSON API that works
 * with Node's built-in fetch. Without a key the message is skipped and reported
 * as NOT_CONFIGURED so callers can surface an honest status.
 */
export async function sendTransactionalEmail(
  to: string,
  subject: string,
  text: string,
): Promise<EmailDeliveryStatus> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return 'NOT_CONFIGURED';

  const from = process.env.EMAIL_FROM || 'QuickCover Support <onboarding@resend.dev>';
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    return response.ok ? 'SENT' : 'FAILED';
  } catch {
    return 'FAILED';
  }
}
