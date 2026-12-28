import { createHmac } from 'crypto';
import { RazorpayAdapter } from '../src/modules/integrations/adapters/razorpay.adapter';
import { sanitizeStorageKey } from '../src/modules/integrations/adapters/storage.adapter';
import { SmsOtpAdapter, WhatsAppBusinessAdapter } from '../src/modules/integrations/adapters/communication.adapters';
import { IdentityKycAdapter } from '../src/modules/integrations/adapters/kyc.adapter';

describe('Phase 8 External Integration Adapters', () => {
  it('verifies valid Razorpay payment signatures and rejects tampered signatures', () => {
    const adapter = new RazorpayAdapter();
    const secret = 'test_secret_12345';
    const orderId = 'order_ABC123';
    const paymentId = 'pay_XYZ987';
    const validSig = createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');

    expect(adapter.verifyPaymentSignature(orderId, paymentId, validSig, secret)).toBe(true);
    expect(adapter.verifyPaymentSignature(orderId, paymentId, validSig.replace(/.$/, '0'), secret)).toBe(false);
    expect(adapter.verifyPaymentSignature(orderId, paymentId, 'short', secret)).toBe(false);
  });

  it('verifies Razorpay raw-body webhook signatures securely', () => {
    const adapter = new RazorpayAdapter();
    const secret = 'whsec_test_999';
    const body = JSON.stringify({ event: 'payment.captured', id: 'evt_1' });
    const sig = createHmac('sha256', secret).update(body).digest('hex');

    expect(adapter.verifyWebhookSignature(body, sig, secret)).toBe(true);
    expect(adapter.verifyWebhookSignature(body + ' ', sig, secret)).toBe(false);
  });

  it('returns NOT_CONFIGURED instead of fabricating Razorpay orders', async () => {
    const adapter = new RazorpayAdapter();
    const res = await adapter.createOrder({ amountInPaise: 100000, currency: 'INR', receipt: 'rcpt_1' });
    expect(res.configured).toBe(false);
    expect(res.orderId).toBeUndefined();
  });

  it('sanitizes private S3 storage keys and blocks path traversal', () => {
    const key = sanitizeStorageKey('claims', 'damage-photo.jpg');
    expect(key).toMatch(/^claims\/\d{4}\/[0-9a-f-]+\.jpg$/);
    expect(() => sanitizeStorageKey('claims', '../secret.pdf')).toThrow();
    expect(() => sanitizeStorageKey('claims', 'a/b.pdf')).toThrow();
    expect(() => sanitizeStorageKey('claims', 'file\0.png')).toThrow();
  });

  it('enforces consent and unconfigured honesty across SMS, WhatsApp and KYC adapters', async () => {
    const sms = new SmsOtpAdapter();
    expect((await sms.sendOtp('1234567890', '111111')).status).toBe('FAILED');
    expect((await sms.sendOtp('9876543210', '111111')).status).toBe('NOT_CONFIGURED');

    const wa = new WhatsAppBusinessAdapter();
    expect((await wa.sendTemplate('9876543210', 'renewal_reminder', false)).status).toBe('FAILED');
    expect((await wa.sendTemplate('9876543210', 'renewal_reminder', true)).status).toBe('NOT_CONFIGURED');

    const kyc = new IdentityKycAdapter();
    expect((await kyc.initiate({ provider: 'DIGILOCKER', consentGranted: false, consentVersion: '2026.1', subjectRef: 'u1' })).status).toBe('CONSENT_REQUIRED');
    expect((await kyc.initiate({ provider: 'DIGILOCKER', consentGranted: true, consentVersion: '2026.1', subjectRef: 'u1' })).status).toBe('NOT_CONFIGURED');
  });
});
