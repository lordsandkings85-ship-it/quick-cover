import { z } from 'zod';

export const customerProfileSchema = z.object({
  fullName: z.string().min(2, 'Enter at least 2 characters').max(120),
  email: z.string().email('Enter a valid email address').or(z.literal('')),
  city: z.string().min(2, 'Enter your city').max(80),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a 6-digit Indian PIN code').or(z.literal('')),
});

export const customerClaimSchema = z.object({
  policyId: z.string().min(1, 'Select a policy'),
  incidentDate: z.string().min(1, 'Enter the incident date'),
  location: z.string().min(2, 'Enter the incident location'),
  description: z.string().min(12, 'Provide at least 12 characters describing the incident'),
});

export const customerTicketSchema = z.object({
  category: z.enum(['Policy', 'Claim', 'Renewal', 'Payment', 'Account']),
  subject: z.string().min(4, 'Enter a concise subject'),
  policyId: z.string().optional(),
  message: z.string().min(10, 'Enter at least 10 characters of detail'),
});

export const otpLoginSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number starting with 6–9'),
});
