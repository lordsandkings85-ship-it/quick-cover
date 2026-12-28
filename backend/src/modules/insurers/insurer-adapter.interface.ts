/**
 * Provider adapter contract separating QuickCover domain logic from any
 * specific authorized insurer API format.
 *
 * Non-negotiable rule: never return fabricated quotes, underwriting approvals,
 * or policy numbers from an unconfigured adapter.
 */
export interface InsurerQuoteRequest {
  productCode: string;
  category: string;
  riskDetails: Record<string, unknown>;
  correlationId: string;
}

export interface InsurerQuoteOfferResult {
  insurerCode: string;
  productCode: string;
  basePremium: string;
  addOnPremium: string;
  taxAmount: string;
  totalPremium: string;
  currency: 'INR';
  deductible: string;
  exclusions: string[];
  waitingPeriods?: string[];
  providerReference: string;
  expiresAt: Date;
  isEstimateOnly: boolean;
}

export interface InsurerQuoteResponse {
  status: 'AVAILABLE' | 'PARTIAL' | 'NOT_CONFIGURED' | 'TIMEOUT' | 'FAILED';
  offers: InsurerQuoteOfferResult[];
  message?: string;
}

export interface InsurerProposalResult {
  status: 'SUBMITTED' | 'NOT_CONFIGURED' | 'REJECTED';
  insurerReference?: string;
  message?: string;
}

export interface InsurerIssuanceResult {
  confirmed: boolean;
  insurerPolicyNumber?: string;
  documentUrl?: string;
  message?: string;
}

export interface InsurerAdapter {
  readonly adapterKey: string;
  getQuote(req: InsurerQuoteRequest): Promise<InsurerQuoteResponse>;
  submitProposal(proposalRef: string, payload: Record<string, unknown>): Promise<InsurerProposalResult>;
  confirmPolicyIssuance(proposalRef: string, paymentRef: string): Promise<InsurerIssuanceResult>;
}

/**
 * Safe default adapter used when live authorized insurer API credentials are absent.
 */
export class UnconfiguredInsurerAdapter implements InsurerAdapter {
  readonly adapterKey = 'unconfigured';

  async getQuote(): Promise<InsurerQuoteResponse> {
    return {
      status: 'NOT_CONFIGURED',
      offers: [],
      message: 'No authorized insurer quoting API is configured. Indicative calculations only.',
    };
  }

  async submitProposal(): Promise<InsurerProposalResult> {
    return {
      status: 'NOT_CONFIGURED',
      message: 'Authorized insurer proposal API credentials are required to submit live underwriting proposals.',
    };
  }

  async confirmPolicyIssuance(): Promise<InsurerIssuanceResult> {
    return {
      confirmed: false,
      message: 'Authoritative insurer issuance confirmation is required before activating a policy.',
    };
  }
}
