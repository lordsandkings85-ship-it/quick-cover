import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { ForbiddenException } from '@nestjs/common';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function base32Decode(input: string): Buffer {
  const cleaned = input.replace(/=+$/, '').replace(/\s+/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** Generate a cryptographically random 160-bit Base32 TOTP secret (RFC 6238). */
export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20));
}

/** Compute 6-digit RFC 6238 TOTP code for the given Unix timestamp in milliseconds. */
export function computeTotp(secretBase32: string, timestampMs = Date.now(), stepSeconds = 30): string {
  const key = base32Decode(secretBase32);
  const counter = Math.floor(timestampMs / 1000 / stepSeconds);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  counterBuf.writeUInt32BE(counter >>> 0, 4);

  const hmac = createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1_000_000).padStart(6, '0');
}

/** Timing-safe TOTP verification allowing ±1 clock-skew window (default ±30s). */
export function verifyTotp(
  secretBase32: string,
  candidateCode: string,
  timestampMs = Date.now(),
  windowSteps = 1,
): boolean {
  if (!/^\d{6}$/.test(candidateCode)) return false;
  const candidateBuf = Buffer.from(candidateCode, 'utf8');
  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    const expected = computeTotp(secretBase32, timestampMs + delta * 30_000);
    const expectedBuf = Buffer.from(expected, 'utf8');
    if (expectedBuf.length === candidateBuf.length && timingSafeEqual(expectedBuf, candidateBuf)) {
      return true;
    }
  }
  return false;
}

/** Build standard otpauth:// URI for authenticator apps (never log this URI). */
export function buildOtpAuthUri(accountEmail: string, secretBase32: string, issuer = 'QuickCover'): string {
  const label = encodeURIComponent(`${issuer}:${accountEmail}`);
  const params = new URLSearchParams({ secret: secretBase32, issuer, digits: '6', period: '30' });
  return `otpauth://totp/${label}?${params.toString()}`;
}

/**
 * Segregation of duties / maker-checker guard:
 * Prevents the same user who initiated a sensitive financial action (e.g. refund or
 * commission adjustment) from approving it.
 */
export function assertDifferentActor(action: string, initiatorUserId?: string | null, approverUserId?: string | null): void {
  if (initiatorUserId && approverUserId && initiatorUserId === approverUserId) {
    throw new ForbiddenException(
      `Segregation of duties violation: the initiator of ${action} cannot approve it.`,
    );
  }
}
