import { z } from 'zod';

/**
 * Shared client-side validation schemas for public forms.
 * The backend repeats these checks server-side; client validation only
 * improves feedback speed and must never be treated as a security boundary.
 */

export const CONTACT_SUBJECTS = ['Policy Query', 'Claim Support', 'Renewal Help', 'Grievance', 'Partnership', 'Other'] as const;

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name.')
    .max(80, 'Keep your name under 80 characters.'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address.')
    .max(120, 'Keep your email under 120 characters.'),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
  subject: z.enum(CONTACT_SUBJECTS),
  message: z
    .string()
    .trim()
    .min(15, 'Please describe your query in at least 15 characters.')
    .max(2000, 'Keep your message under 2,000 characters.'),
  consent: z.boolean().refine((value) => value === true, {
    message: 'Please tick the consent box so we can respond to your query.',
  }),
  /** Honeypot — must remain empty; real users never see or fill this field. */
  website: z.string().max(200).optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export const trackClaimSchema = z.object({
  claimRef: z
    .string()
    .trim()
    .min(4, 'Enter the claim reference number from your insurer or claim confirmation.')
    .max(40, 'Claim reference is too long.')
    .regex(/^[A-Za-z0-9-]+$/, 'Use only letters, numbers and hyphens.'),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter the 10-digit mobile number registered on the policy.'),
});

export type TrackClaimFormValues = z.infer<typeof trackClaimSchema>;
