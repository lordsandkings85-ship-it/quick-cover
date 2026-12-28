import { createHmac, timingSafeEqual } from 'crypto';

export interface RazorpayOrderRequest {
  amountInPaise: number;
  currency: 'INR';
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  configured: boolean;
  orderId?: string;
  amount?: number;
  currency?: string;
  status?: string;
  error?: string;
}

/**
 * Razorpay server-side adapter.
 * - Uses native fetch with explicit timeout (no hangs).
 * - Uses timingSafeEqual for payment & webhook HMAC-SHA256 verification.
 * - Never fabricates order IDs or marks payments successful when unconfigured.
 */
export class RazorpayAdapter {
  private readonly keyId = process.env.RAZORPAY_KEY_ID || '';
  private readonly keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  private readonly webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';

  isConfigured(): boolean {
    return Boolean(this.keyId && this.keySecret);
  }

  hasWebhookSecret(): boolean {
    return Boolean(this.webhookSecret);
  }

  verifyPaymentSignature(orderId: string, paymentId: string, signatureHex: string, secretOverride?: string): boolean {
    const secret = secretOverride ?? this.keySecret;
    if (!secret || !orderId || !paymentId || !signatureHex) return false;
    const expected = createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signatureHex, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string, secretOverride?: string): boolean {
    const secret = secretOverride ?? this.webhookSecret;
    if (!secret || !rawBody || !signatureHeader) return false;
    const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signatureHeader, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  async createOrder(req: RazorpayOrderRequest): Promise<RazorpayOrderResponse> {
    if (!this.isConfigured()) {
      return {
        configured: false,
        error: 'Razorpay credentials are not configured on the backend.',
      };
    }

    if (!Number.isInteger(req.amountInPaise) || req.amountInPaise <= 0) {
      return { configured: true, error: 'Order amount must be a positive integer in paise.' };
    }

    const auth = Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: req.amountInPaise,
        currency: req.currency,
        receipt: req.receipt,
        notes: req.notes ?? {},
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      return { configured: true, error: `Razorpay order creation failed (HTTP ${res.status}).` };
    }

    const json = (await res.json()) as { id: string; amount: number; currency: string; status: string };
    return {
      configured: true,
      orderId: json.id,
      amount: json.amount,
      currency: json.currency,
      status: json.status,
    };
  }
}
