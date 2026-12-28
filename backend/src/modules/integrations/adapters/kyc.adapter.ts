export interface KycVerificationRequest {
  provider: 'DIGILOCKER' | 'INSURER_KYC';
  consentGranted: boolean;
  consentVersion: string;
  subjectRef: string;
}

export interface KycVerificationResult {
  status: 'NOT_CONFIGURED' | 'CONSENT_REQUIRED' | 'VERIFIED' | 'PENDING_MANUAL_REVIEW';
  provider: string;
  referenceId?: string;
  message: string;
}

/**
 * Authorized identity/KYC adapter boundary.
 * Requires explicit customer consent and never scrapes restricted government systems.
 */
export class IdentityKycAdapter {
  private readonly configured = Boolean(process.env.API_SETU_CLIENT_ID && process.env.API_SETU_API_KEY);

  async initiate(req: KycVerificationRequest): Promise<KycVerificationResult> {
    if (!req.consentGranted || !req.consentVersion) {
      return {
        status: 'CONSENT_REQUIRED',
        provider: req.provider,
        message: 'Explicit versioned customer consent is required before initiating identity verification.',
      };
    }
    if (!this.configured) {
      return {
        status: 'NOT_CONFIGURED',
        provider: req.provider,
        message: 'Authorized DigiLocker / API Setu credentials are not configured on the backend.',
      };
    }
    return {
      status: 'PENDING_MANUAL_REVIEW',
      provider: req.provider,
      message: 'Wire authorized API Setu OAuth consent flow to complete live verification.',
    };
  }
}
