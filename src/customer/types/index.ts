export type CustomerSection =
  | 'dashboard'
  | 'policies'
  | 'claims'
  | 'renewals'
  | 'payments'
  | 'documents'
  | 'support'
  | 'notifications'
  | 'profile'
  | 'security';

export interface CustomerSessionRecord {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface CustomerConsentRecord {
  id: string;
  entityType: string;
  entityId: string;
  consentVersion: string;
  granted: boolean;
  recordedAt: string;
}
