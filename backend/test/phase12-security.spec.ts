import { ForbiddenException } from '@nestjs/common';
import {
  assertDifferentActor,
  buildOtpAuthUri,
  computeTotp,
  generateTotpSecret,
  verifyTotp,
} from '../src/common/mfa.util';

describe('Phase 12 — TOTP MFA & Segregation of Duties', () => {
  it('generates valid Base32 TOTP secret and verifies current & ±1 step codes', () => {
    const secret = generateTotpSecret();
    expect(secret).toMatch(/^[A-Z2-7]{32}$/);

    const now = 1_735_400_000_000;
    const code = computeTotp(secret, now);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotp(secret, code, now)).toBe(true);
    expect(verifyTotp(secret, code, now + 25_000)).toBe(true);
    expect(verifyTotp(secret, code, now + 120_000)).toBe(false);
    expect(verifyTotp(secret, 'abcdef', now)).toBe(false);
  });

  it('builds a valid otpauth URI for authenticator enrollment', () => {
    const secret = generateTotpSecret();
    const uri = buildOtpAuthUri('admin@example.com', secret);
    expect(uri).toContain('otpauth://totp/');
    expect(uri).toContain('QuickCover');
    expect(uri).toContain(`secret=${secret}`);
  });

  it('blocks initiator from self-approving sensitive financial operations', () => {
    expect(() => assertDifferentActor('refund', 'user-1', 'user-1')).toThrow(ForbiddenException);
    expect(() => assertDifferentActor('refund', 'user-1', 'user-2')).not.toThrow();
    expect(() => assertDifferentActor('refund', undefined, 'user-2')).not.toThrow();
  });
});
