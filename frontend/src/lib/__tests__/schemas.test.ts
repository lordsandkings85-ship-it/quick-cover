import { describe, expect, it } from 'vitest';
import { CONTACT_SUBJECTS, contactSchema, trackClaimSchema } from '../formSchemas';

describe('Contact form schema', () => {
  const valid = {
    fullName: '  Aarav Sharma  ',
    email: '  aarav@example.com ',
    mobile: '9876543210',
    subject: 'Policy Query',
    message: 'Please share the renewal details for my car policy.',
    consent: true,
    website: '',
  };

  it('accepts and trims a valid submission', () => {
    const parsed = contactSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.fullName).toBe('Aarav Sharma');
      expect(parsed.data.email).toBe('aarav@example.com');
      expect(parsed.data.subject).toBe('Policy Query');
    }
  });

  it('accepts every configured subject and rejects unknown subjects', () => {
    for (const subject of CONTACT_SUBJECTS) {
      expect(contactSchema.safeParse({ ...valid, subject }).success, subject).toBe(true);
    }
    expect(contactSchema.safeParse({ ...valid, subject: 'Sales' }).success).toBe(false);
  });

  it('allows the optional honeypot to be omitted but bounds it when present', () => {
    const { website: _website, ...withoutHoneypot } = valid;
    void _website;
    expect(contactSchema.safeParse(withoutHoneypot).success).toBe(true);
    expect(contactSchema.safeParse({ ...valid, website: 'x'.repeat(201) }).success).toBe(false);
  });

  it.each([
    ['short name', { fullName: 'A' }, 'fullName'],
    ['long name', { fullName: 'A'.repeat(81) }, 'fullName'],
    ['invalid email', { email: 'not-an-email' }, 'email'],
    ['mobile starting with 5', { mobile: '5876543210' }, 'mobile'],
    ['short mobile', { mobile: '98765' }, 'mobile'],
    ['short message', { message: 'Too short' }, 'message'],
    ['long message', { message: 'x'.repeat(2001) }, 'message'],
    ['consent unchecked', { consent: false }, 'consent'],
  ])('rejects %s', (_label, override, field) => {
    const parsed = contactSchema.safeParse({ ...valid, ...override });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.path[0] === field)).toBe(true);
    }
  });
});

describe('Track claim form schema', () => {
  const valid = { claimRef: '  CLM-2026-AB12CD  ', mobile: ' 9876543210 ' };

  it('accepts and trims a valid claim reference and mobile number', () => {
    const parsed = trackClaimSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({ claimRef: 'CLM-2026-AB12CD', mobile: '9876543210' });
    }
  });

  it('accepts alphanumeric references with hyphens', () => {
    expect(trackClaimSchema.safeParse({ ...valid, claimRef: 'QC2026-0001' }).success).toBe(true);
    expect(trackClaimSchema.safeParse({ ...valid, claimRef: 'claim-1234' }).success).toBe(true);
  });

  it.each([
    ['too short reference', { claimRef: 'C1' }, 'claimRef'],
    ['reference with spaces', { claimRef: 'CLM 2026 1234' }, 'claimRef'],
    ['reference with symbols', { claimRef: 'CLM#2026' }, 'claimRef'],
    ['too long reference', { claimRef: 'A'.repeat(41) }, 'claimRef'],
    ['invalid mobile prefix', { mobile: '1234567890' }, 'mobile'],
    ['mobile with letters', { mobile: '98765abcde' }, 'mobile'],
    ['short mobile', { mobile: '987654321' }, 'mobile'],
  ])('rejects %s', (_label, override, field) => {
    const parsed = trackClaimSchema.safeParse({ ...valid, ...override });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.path[0] === field)).toBe(true);
    }
  });
});
