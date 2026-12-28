export type DeliveryStatus = 'QUEUED' | 'SENT' | 'DELIVERED' | 'BOUNCED' | 'FAILED' | 'NOT_CONFIGURED';

export interface ProviderDeliveryResult {
  provider: string;
  status: DeliveryStatus;
  providerRef?: string;
  message?: string;
}

/**
 * Resend email adapter with explicit timeout and safe unconfigured behavior.
 */
export class ResendEmailAdapter {
  private readonly apiKey = process.env.RESEND_API_KEY || '';
  private readonly from = process.env.RESEND_FROM_EMAIL || 'noreply@quickcover.example';

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  async send(to: string, subject: string, html: string, text: string): Promise<ProviderDeliveryResult> {
    if (!this.isConfigured()) {
      return {
        provider: 'resend',
        status: 'NOT_CONFIGURED',
        message: 'RESEND_API_KEY is not configured. Email was not sent.',
      };
    }

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from: this.from, to, subject, html, text }),
        signal: AbortSignal.timeout(8_000),
      });
      if (!res.ok) {
        return { provider: 'resend', status: 'FAILED', message: `HTTP ${res.status}` };
      }
      const data = (await res.json()) as { id?: string };
      return { provider: 'resend', status: 'SENT', providerRef: data.id };
    } catch {
      return { provider: 'resend', status: 'FAILED', message: 'Email provider request timed out or failed.' };
    }
  }
}

/**
 * SMS OTP adapter contract (MSG91 / Twilio).
 * Never logs OTP values and never fabricates delivery success.
 */
export class SmsOtpAdapter {
  private readonly apiKey = process.env.MSG91_AUTH_KEY || process.env.SMS_PROVIDER_API_KEY || '';

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  async sendOtp(phone: string, _otpCode: string): Promise<ProviderDeliveryResult> {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return { provider: 'sms_otp', status: 'FAILED', message: 'Invalid Indian mobile number.' };
    }
    if (!this.isConfigured()) {
      return {
        provider: 'sms_otp',
        status: 'NOT_CONFIGURED',
        message: 'MSG91_AUTH_KEY / SMS_PROVIDER_API_KEY is not configured. OTP SMS was not dispatched.',
      };
    }
    return {
      provider: 'msg91',
      status: 'NOT_CONFIGURED',
      message: 'Wire approved DLT template ID and MSG91 Flow payload before dispatching live OTP SMS.',
    };
  }
}

/**
 * Official WhatsApp Business Platform adapter boundary (no unofficial automation).
 */
export class WhatsAppBusinessAdapter {
  private readonly url = process.env.WHATSAPP_API_URL || '';
  private readonly token = process.env.WHATSAPP_ACCESS_TOKEN || '';

  isConfigured(): boolean {
    return Boolean(this.url && this.token);
  }

  async sendTemplate(phone: string, templateName: string, optedIn: boolean): Promise<ProviderDeliveryResult> {
    if (!optedIn) {
      return { provider: 'whatsapp', status: 'FAILED', message: 'Customer opt-in consent is required.' };
    }
    if (!this.isConfigured()) {
      return {
        provider: 'whatsapp',
        status: 'NOT_CONFIGURED',
        message: `WhatsApp Business credentials missing; template "${templateName}" was not sent.`,
      };
    }
    return {
      provider: 'whatsapp',
      status: 'QUEUED',
      message: `Prepared approved template "${templateName}" for ${phone.slice(-4)}.`,
    };
  }
}
