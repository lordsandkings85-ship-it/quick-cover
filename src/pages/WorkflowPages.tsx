import { useState, useMemo } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  FileUp,
  Lock,
  Printer,
  RefreshCw,
  Save,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { PageHero } from '../components/PageHeader';
import { Alert, BentoCard, OutlineButton, PrimaryButton } from '../components/ui';
import { PolicyRecord, openPrintableDocument } from '../lib/store';
import { escapeHtml } from '../lib/security';

export interface WorkflowDraft {
  category: 'MOTOR_CAR' | 'MOTOR_BIKE' | 'HEALTH' | 'LIFE' | 'TRAVEL' | 'HOME' | 'BUSINESS';
  identifier: string;
  city: string;
  sumInsured: string;
  ageOrYear: string;
  mobile: string;
  basePremiumEstimate: number;
  gstRatePct: number;
  savedAt: string;
}

export interface ProposalDraft {
  id: string;
  quoteCategory: WorkflowDraft['category'];
  planName: string;
  basePremium: number;
  gstAmount: number;
  totalPremium: number;
  proposerName: string;
  proposerEmail: string;
  proposerMobile: string;
  nomineeName: string;
  nomineeRel: string;
  disclosureAccepted: boolean;
  consentGranted: boolean;
  consentTimestamp?: string;
  consentVersion: string;
  documents: { name: string; type: string; sizeKb: number }[];
  status: 'DRAFT' | 'READY_FOR_SUBMISSION';
  updatedAt: string;
}

const QUOTE_DRAFT_KEY = 'quickcover_p3_quote_draft_v1';
const PROPOSALS_KEY = 'quickcover_p3_proposals_v1';

function loadQuoteDraft(): WorkflowDraft | null {
  try {
    const raw = localStorage.getItem(QUOTE_DRAFT_KEY);
    return raw ? (JSON.parse(raw) as WorkflowDraft) : null;
  } catch {
    return null;
  }
}

function saveQuoteDraft(d: WorkflowDraft) {
  try {
    localStorage.setItem(QUOTE_DRAFT_KEY, JSON.stringify(d));
  } catch {
    // ignore storage quota errors
  }
}

function loadProposals(): ProposalDraft[] {
  try {
    const raw = localStorage.getItem(PROPOSALS_KEY);
    return raw ? (JSON.parse(raw) as ProposalDraft[]) : [];
  } catch {
    return [];
  }
}

function saveProposals(items: ProposalDraft[]) {
  try {
    localStorage.setItem(PROPOSALS_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

function formatInrDecimal(val: number): string {
  return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const CATEGORIES: { code: WorkflowDraft['category']; label: string; gstPct: number; defaultBase: number; idLabel: string }[] = [
  { code: 'MOTOR_CAR', label: 'Car Insurance', gstPct: 18, defaultBase: 6800, idLabel: 'Registration Number (e.g. KA04DK8337)' },
  { code: 'MOTOR_BIKE', label: 'Bike Insurance', gstPct: 18, defaultBase: 1450, idLabel: 'Registration Number (e.g. MH12AB1234)' },
  { code: 'HEALTH', label: 'Health Insurance', gstPct: 0, defaultBase: 9200, idLabel: 'City / Pincode' },
  { code: 'LIFE', label: 'Life Insurance', gstPct: 0, defaultBase: 10800, idLabel: 'Occupation' },
  { code: 'TRAVEL', label: 'Travel Insurance', gstPct: 18, defaultBase: 1850, idLabel: 'Destination' },
  { code: 'HOME', label: 'Home Insurance', gstPct: 18, defaultBase: 2600, idLabel: 'Property City' },
  { code: 'BUSINESS', label: 'Business Insurance', gstPct: 18, defaultBase: 14500, idLabel: 'Business Name' },
];

export function QuoteWizardPage({ onNavigateHash }: { onNavigateHash: (h: string) => void }) {
  const existing = useMemo(() => loadQuoteDraft(), []);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [category, setCategory] = useState<WorkflowDraft['category']>(existing?.category ?? 'MOTOR_CAR');
  const [identifier, setIdentifier] = useState(existing?.identifier ?? '');
  const [city, setCity] = useState(existing?.city ?? 'Bengaluru');
  const [sumInsured, setSumInsured] = useState(existing?.sumInsured ?? '₹10 Lakh');
  const [ageOrYear, setAgeOrYear] = useState(existing?.ageOrYear ?? '2023');
  const [mobile, setMobile] = useState(existing?.mobile ?? '');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const meta = CATEGORIES.find((c) => c.code === category) ?? CATEGORIES[0];

  const persistDraft = (): WorkflowDraft => {
    const draft: WorkflowDraft = {
      category,
      identifier: identifier.trim() || meta.label,
      city: city.trim() || 'Bengaluru',
      sumInsured,
      ageOrYear,
      mobile: mobile.trim(),
      basePremiumEstimate: meta.defaultBase,
      gstRatePct: meta.gstPct,
      savedAt: new Date().toLocaleString('en-IN'),
    };
    saveQuoteDraft(draft);
    return draft;
  };

  const handleSave = () => {
    const d = persistDraft();
    setSavedNotice(`Draft saved locally at ${d.savedAt}.`);
  };

  const handleProceed = () => {
    setError(null);
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    if (identifier.trim().length < 2) {
      setError(`Enter ${meta.idLabel.toLowerCase()}.`);
      return;
    }
    persistDraft();
    onNavigateHash('#/quote/results');
  };

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Phase 3 · Quote Engine"
        title="Create an indicative insurance quote"
        description="Dynamic 3-step workflow with draft save/resume, category-specific fields, and clear separation between indicative estimates and authorized insurer offers."
        badge={`Step ${step} of 3`}
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Quote Wizard' }]}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
        <div className="flex gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-primary' : 'bg-slate-200'}`} />
          ))}
        </div>

        <Alert tone="info" title="Estimate-only notice">
          Without live authorized insurer API credentials, quotes produced here are clearly labelled indicative estimates. No fake insurer quotes are returned.
        </Alert>

        <BentoCard padding="lg" className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-extrabold text-heading">1. Choose insurance category</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCategory(c.code)}
                    className={`rounded-2xl border p-4 text-left cursor-pointer transition-colors ${
                      category === c.code ? 'border-primary bg-primary-soft' : 'border-border bg-surface hover:border-primary/60'
                    }`}
                  >
                    <p className="font-display text-sm font-bold text-heading">{c.label}</p>
                    <p className="text-xs text-muted mt-0.5">Illustrative tax config: {c.gstPct}% GST</p>
                  </button>
                ))}
              </div>
              <div className="flex justify-end pt-2">
                <PrimaryButton onClick={() => setStep(2)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Continue to Risk Details
                </PrimaryButton>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-extrabold text-heading">2. {meta.label} details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-xs font-bold text-heading">
                  {meta.idLabel}
                  <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="mt-1 w-full h-11 px-3.5 rounded-xl border border-border text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-heading">
                  City
                  <input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 w-full h-11 px-3.5 rounded-xl border border-border text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-heading">
                  Desired Sum Insured / IDV
                  <select value={sumInsured} onChange={(e) => setSumInsured(e.target.value)} className="mt-1 w-full h-11 px-3 rounded-xl border border-border bg-surface text-sm font-normal">
                    <option>₹5 Lakh</option><option>₹10 Lakh</option><option>₹15 Lakh</option><option>₹25 Lakh</option><option>₹1 Crore</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-heading">
                  {category.startsWith('MOTOR') ? 'Manufacturing Year' : 'Proposer Age'}
                  <input value={ageOrYear} onChange={(e) => setAgeOrYear(e.target.value)} className="mt-1 w-full h-11 px-3.5 rounded-xl border border-border text-sm font-normal" />
                </label>
              </div>
              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <OutlineButton onClick={() => setStep(1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>Back</OutlineButton>
                <div className="flex gap-2">
                  <OutlineButton onClick={handleSave} leftIcon={<Save className="w-4 h-4" />}>Save Draft</OutlineButton>
                  <PrimaryButton onClick={() => setStep(3)} rightIcon={<ArrowRight className="w-4 h-4" />}>Next: Contact</PrimaryButton>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-extrabold text-heading">3. Contact &amp; view indicative breakdown</h2>
              <label className="block text-xs font-bold text-heading max-w-sm">
                Registered Mobile Number (+91)
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="mt-1 w-full h-11 px-3.5 rounded-xl border border-border text-sm font-normal"
                />
              </label>
              {error && <Alert tone="danger">{error}</Alert>}
              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <OutlineButton onClick={() => setStep(2)} leftIcon={<ArrowLeft className="w-4 h-4" />}>Back</OutlineButton>
                <div className="flex gap-2">
                  <OutlineButton onClick={handleSave} leftIcon={<Save className="w-4 h-4" />}>Save Draft</OutlineButton>
                  <PrimaryButton onClick={handleProceed} rightIcon={<ArrowRight className="w-4 h-4" />}>View Indicative Options</PrimaryButton>
                </div>
              </div>
            </div>
          )}

          {savedNotice && <p className="text-xs font-semibold text-emerald-700">{savedNotice}</p>}
        </BentoCard>
      </div>
    </div>
  );
}

export function QuoteResultsPage({ onNavigateHash }: { onNavigateHash: (h: string) => void }) {
  const draft = useMemo(() => loadQuoteDraft(), []);
  const offers = useMemo(() => {
    const base = draft?.basePremiumEstimate ?? 6800;
    const gstPct = draft?.gstRatePct ?? 18;
    const build = (name: string, mult: number, deductible: string, waiting: string, excl: string) => {
      const b = Math.round(base * mult * 100) / 100;
      const tax = Math.round(b * gstPct) / 100;
      return { name, base: b, tax, total: Math.round((b + tax) * 100) / 100, deductible, waiting, excl };
    };
    return [
      build('Standard Indicative Structure', 1, 'Standard compulsory', 'Plan-specific', 'Wear & tear / undisclosed conditions'),
      build('Comprehensive + Core Add-Ons (Est.)', 1.24, 'Standard compulsory', 'Plan-specific', 'Racing / intoxication / illegal use'),
      build('High-Protection Structure (Est.)', 1.42, 'Reduced optional', 'Check CIS wording', 'Cosmetic / consequential losses'),
    ];
  }, [draft]);

  const handleSelect = (o: (typeof offers)[number]) => {
    const id = `PRP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    const proposal: ProposalDraft = {
      id,
      quoteCategory: draft?.category ?? 'MOTOR_CAR',
      planName: o.name,
      basePremium: o.base,
      gstAmount: o.tax,
      totalPremium: o.total,
      proposerName: '',
      proposerEmail: '',
      proposerMobile: draft?.mobile ?? '',
      nomineeName: '',
      nomineeRel: 'Spouse',
      disclosureAccepted: false,
      consentGranted: false,
      consentVersion: '2026.1',
      documents: [],
      status: 'DRAFT',
      updatedAt: new Date().toLocaleString('en-IN'),
    };
    const existing = loadProposals();
    saveProposals([proposal, ...existing]);
    onNavigateHash(`#/proposal/${id}`);
  };

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Phase 3 · Comparison Engine"
        title="Indicative coverage structures"
        description={draft ? `${draft.category.replace('_', ' ')} • ${draft.identifier} • ${draft.city} • ${draft.sumInsured}` : 'Start in the Quote Wizard to personalize your indicative breakdown.'}
        badge="Indicative Estimate Only"
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Quote', href: '#/quote' }, { label: 'Results' }]}
      >
        <OutlineButton onClick={() => onNavigateHash('#/quote')}>Edit Quote Inputs</OutlineButton>
      </PageHero>

      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-6">
        <Alert tone="warning" title="No live insurer offers connected">
          Figures below illustrate decimal premium + tax structure calculations. Live binding offers appear only when authorized insurer API adapters are configured on the NestJS backend.
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {offers.map((o) => (
            <BentoCard key={o.name} padding="lg" className="flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="inline-block text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-primary-soft border border-primary text-heading">
                  Estimate Only
                </span>
                <h2 className="font-display text-lg font-extrabold text-heading">{o.name}</h2>
                <div className="rounded-xl bg-background border border-border p-3 text-xs space-y-1 tabular-nums">
                  <div className="flex justify-between"><span>Base</span><strong>{formatInrDecimal(o.base)}</strong></div>
                  <div className="flex justify-between"><span>Tax ({draft?.gstRatePct ?? 18}%)</span><strong>{formatInrDecimal(o.tax)}</strong></div>
                  <div className="flex justify-between border-t border-border pt-1 font-bold text-heading"><span>Total</span><span>{formatInrDecimal(o.total)}</span></div>
                </div>
                <ul className="text-xs text-body space-y-1">
                  <li><strong>Deductible:</strong> {o.deductible}</li>
                  <li><strong>Waiting period:</strong> {o.waiting}</li>
                  <li><strong>Key exclusion:</strong> {o.excl}</li>
                </ul>
              </div>
              <PrimaryButton fullWidth onClick={() => handleSelect(o)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                Select &amp; Draft Proposal
              </PrimaryButton>
            </BentoCard>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProposalPage({ proposalId, onNavigateHash }: { proposalId: string; onNavigateHash: (h: string) => void }) {
  const all = useMemo(() => loadProposals(), []);
  const found = all.find((p) => p.id === proposalId);
  const [draft, setDraft] = useState<ProposalDraft>(
    found ?? {
      id: proposalId,
      quoteCategory: 'MOTOR_CAR',
      planName: 'Draft Proposal',
      basePremium: 6800,
      gstAmount: 1224,
      totalPremium: 8024,
      proposerName: '',
      proposerEmail: '',
      proposerMobile: '',
      nomineeName: '',
      nomineeRel: 'Spouse',
      disclosureAccepted: false,
      consentGranted: false,
      consentVersion: '2026.1',
      documents: [],
      status: 'DRAFT',
      updatedAt: new Date().toLocaleString('en-IN'),
    },
  );
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const persist = (next: ProposalDraft) => {
    const updated = { ...next, updatedAt: new Date().toLocaleString('en-IN') };
    setDraft(updated);
    const list = loadProposals().filter((p) => p.id !== updated.id);
    saveProposals([updated, ...list]);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const valid = files.filter((f) => ['application/pdf', 'image/png', 'image/jpeg'].includes(f.type) && f.size <= 5 * 1024 * 1024);
    if (valid.length !== files.length) {
      setError('Only PDF, PNG, and JPEG files up to 5 MB are accepted. Backend verifies magic-byte signatures.');
      return;
    }
    setError(null);
    persist({
      ...draft,
      documents: [...draft.documents, ...valid.map((f) => ({ name: f.name, type: f.type, sizeKb: Math.max(1, Math.round(f.size / 1024)) }))],
    });
  };

  const handleContinue = () => {
    if (!draft.proposerName.trim() || !/^[6-9]\d{9}$/.test(draft.proposerMobile.trim())) {
      setError('Enter proposer full name and a valid 10-digit Indian mobile number.');
      return;
    }
    if (!draft.disclosureAccepted || !draft.consentGranted) {
      setError('Both risk disclosure and consent checkboxes are required.');
      return;
    }
    setError(null);
    persist({
      ...draft,
      status: 'READY_FOR_SUBMISSION',
      consentTimestamp: new Date().toISOString(),
    });
    onNavigateHash(`#/payment/${draft.id}`);
  };

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Phase 3 · Proposal Engine"
        title={`Proposal ${proposalId}`}
        description="Save and resume your proposal draft, attach supporting document metadata, and record versioned customer consent before payment."
        badge={draft.status.replace(/_/g, ' ')}
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Quote', href: '#/quote/results' }, { label: proposalId }]}
      />
      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-6">
        <Alert tone="info" title="A proposal is not a policy">
          Underwriting approval and policy issuance require an authorized insurer decision via <code>POST /api/v1/proposals/:id/submit</code>.
        </Alert>

        <BentoCard padding="lg" className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-xs font-bold text-heading">Proposer Full Name<input value={draft.proposerName} onChange={(e) => setDraft({ ...draft, proposerName: e.target.value })} className="mt-1 w-full h-11 px-3.5 rounded-xl border border-border text-sm font-normal" /></label>
            <label className="text-xs font-bold text-heading">Email<input type="email" value={draft.proposerEmail} onChange={(e) => setDraft({ ...draft, proposerEmail: e.target.value })} className="mt-1 w-full h-11 px-3.5 rounded-xl border border-border text-sm font-normal" /></label>
            <label className="text-xs font-bold text-heading">Mobile Number<input maxLength={10} value={draft.proposerMobile} onChange={(e) => setDraft({ ...draft, proposerMobile: e.target.value.replace(/\D/g, '') })} className="mt-1 w-full h-11 px-3.5 rounded-xl border border-border text-sm font-normal" /></label>
            <label className="text-xs font-bold text-heading">Nominee Name<input value={draft.nomineeName} onChange={(e) => setDraft({ ...draft, nomineeName: e.target.value })} className="mt-1 w-full h-11 px-3.5 rounded-xl border border-border text-sm font-normal" /></label>
          </div>

          <div className="rounded-2xl border border-dashed border-border p-4 space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-heading cursor-pointer">
              <FileUp className="w-4 h-4 text-brand-deep" />
              <span>Attach Documents (PDF / PNG / JPEG, max 5 MB — metadata saved locally)</span>
              <input type="file" multiple accept=".pdf,image/png,image/jpeg" onChange={handleFile} className="sr-only" />
            </label>
            {draft.documents.length > 0 && (
              <ul className="text-xs text-body space-y-1">
                {draft.documents.map((d, i) => <li key={`${d.name}-${i}`}>• {d.name} ({d.sizeKb} KB)</li>)}
              </ul>
            )}
          </div>

          <div className="space-y-2 text-xs text-body">
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={draft.disclosureAccepted} onChange={(e) => setDraft({ ...draft, disclosureAccepted: e.target.checked })} className="mt-0.5 accent-navy" />
              <span>I confirm all risk, vehicle, and medical disclosures are truthful and understand material non-disclosure can affect claims.</span>
            </label>
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={draft.consentGranted} onChange={(e) => setDraft({ ...draft, consentGranted: e.target.checked })} className="mt-0.5 accent-navy" />
              <span>I consent to processing this proposal draft (Consent version {draft.consentVersion}).</span>
            </label>
          </div>

          {error && <Alert tone="danger">{error}</Alert>}
          {savedMsg && <p className="text-xs font-semibold text-emerald-700">{savedMsg}</p>}

          <div className="flex flex-wrap justify-between gap-2 pt-2">
            <OutlineButton onClick={() => { persist(draft); setSavedMsg(`Proposal draft ${draft.id} saved locally.`); }} leftIcon={<Save className="w-4 h-4" />}>Save Draft</OutlineButton>
            <PrimaryButton onClick={handleContinue} rightIcon={<ArrowRight className="w-4 h-4" />}>Review Order Summary</PrimaryButton>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}

export function PaymentPage({ proposalId, onNavigateHash }: { proposalId: string; onNavigateHash: (h: string) => void }) {
  const proposal = useMemo(() => loadProposals().find((p) => p.id === proposalId), [proposalId]);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Phase 3 · Payment Engine"
        title={`Order summary — ${proposalId}`}
        description="Razorpay checkout requires server-side order creation, HMAC-SHA256 verification, and deduplicated webhook confirmation."
        badge="Payment Pending"
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Proposal', href: `#/proposal/${proposalId}` }, { label: 'Payment' }]}
      />
      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-6">
        <BentoCard padding="lg" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-heading">{proposal?.planName ?? 'Selected Proposal'}</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Lock className="w-3.5 h-3.5" /> Server Verification Required
            </span>
          </div>
          <div className="rounded-xl bg-background border border-border p-4 text-sm space-y-1.5 tabular-nums">
            <div className="flex justify-between"><span>Base Premium</span><strong>{formatInrDecimal(proposal?.basePremium ?? 6800)}</strong></div>
            <div className="flex justify-between"><span>Applicable Tax</span><strong>{formatInrDecimal(proposal?.gstAmount ?? 1224)}</strong></div>
            <div className="flex justify-between border-t border-border pt-2 font-extrabold text-heading"><span>Total Payable</span><span>{formatInrDecimal(proposal?.totalPremium ?? 8024)}</span></div>
          </div>

          <Alert tone="warning" title="No fake payment success">
            QuickCover never marks a payment successful from frontend callbacks. Set <code>RAZORPAY_KEY_ID</code>, <code>RAZORPAY_KEY_SECRET</code>, and <code>RAZORPAY_WEBHOOK_SECRET</code> on the backend and wire live order creation on <code>POST /api/v1/payments/orders</code>.
          </Alert>

          {message && <Alert tone="info">{message}</Alert>}

          <div className="flex flex-wrap justify-between gap-2 pt-2">
            <OutlineButton onClick={() => onNavigateHash(`#/proposal/${proposalId}`)} leftIcon={<ArrowLeft className="w-4 h-4" />}>Back to Proposal</OutlineButton>
            <PrimaryButton
              onClick={() => setMessage('Payment gateway is not configured in this environment. No money was charged and no policy was issued.')}
              leftIcon={<ShieldAlert className="w-4 h-4" />}
            >
              Proceed to Razorpay (Requires Backend Key)
            </PrimaryButton>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}

export function PolicyDetailPage({ policyId, policies, onNavigateHash }: { policyId: string; policies: PolicyRecord[]; onNavigateHash: (h: string) => void }) {
  const policy = policies.find((p) => p.id === policyId) ?? policies[0];
  if (!policy) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold">Policy not found</h1>
        <PrimaryButton onClick={() => onNavigateHash('#/portal')}>Back to Portal</PrimaryButton>
      </div>
    );
  }

  const handlePrint = () => {
    openPrintableDocument(
      'POLICY SUMMARY',
      `<table>
        <tr><th>Policy ID</th><td>${escapeHtml(policy.id)}</td></tr>
        <tr><th>Product</th><td>${escapeHtml(policy.product)}</td></tr>
        <tr><th>Insured Object</th><td>${escapeHtml(policy.insuredObject)}</td></tr>
        <tr><th>Sum Insured / IDV</th><td>${escapeHtml(policy.sumInsured)}</td></tr>
        <tr><th>Valid Period</th><td>${escapeHtml(policy.validFrom)} — ${escapeHtml(policy.validTill)}</td></tr>
        <tr class="total"><th>Total Premium</th><td>₹${policy.totalPremium.toLocaleString('en-IN')}</td></tr>
      </table>`,
    );
  };

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Phase 3 · Policy Lifecycle"
        title={policy.product}
        description={`Policy Reference ${policy.id} • ${policy.insuredObject}`}
        badge={policy.status}
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Portal', href: '#/portal' }, { label: policy.id }]}
      >
        <div className="flex flex-wrap gap-2">
          <PrimaryButton onClick={handlePrint} leftIcon={<Printer className="w-4 h-4" />}>Print / PDF</PrimaryButton>
          <OutlineButton onClick={() => onNavigateHash('#/renewals')} leftIcon={<RefreshCw className="w-4 h-4" />}>Renewals</OutlineButton>
        </div>
      </PageHero>
      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-5">
        <BentoCard padding="lg" className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div><p className="text-xs text-muted font-bold uppercase">Sum Insured / IDV</p><p className="font-bold text-heading mt-0.5">{policy.sumInsured}</p></div>
          <div><p className="text-xs text-muted font-bold uppercase">Nominee</p><p className="font-bold text-heading mt-0.5">{policy.nominee}</p></div>
          <div><p className="text-xs text-muted font-bold uppercase">Coverage Period</p><p className="font-bold text-heading mt-0.5">{policy.validFrom} — {policy.validTill}</p></div>
          <div><p className="text-xs text-muted font-bold uppercase">Auto-Pay Mandate</p><p className="font-bold text-heading mt-0.5">{policy.autoPay ? 'Enabled' : 'Disabled'}</p></div>
        </BentoCard>
        <Alert tone="info" title="Issuance verification rule">
          Real production policies are marked ACTIVE only after authoritative insurer confirmation and document retrieval.
        </Alert>
      </div>
    </div>
  );
}

export function RenewalsPage({ policies, onRenewPolicy, onNavigateHash }: { policies: PolicyRecord[]; onRenewPolicy: (id: string) => void; onNavigateHash: (h: string) => void }) {
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Phase 3 · Renewal Engine"
        title="Policy renewals & reminders"
        description="Upcoming policy expirations organized against 30-, 15-, 7-, and 1-day reminder schedules. Coverage continuity always requires confirmed insurer acceptance."
        badge={`${policies.length} Tracked`}
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Renewals' }]}
      />
      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-6">
        {notice && <Alert tone="success">{notice}</Alert>}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {['30 Days Before', '15 Days Before', '7 Days Before', '1 Day Before'].map((band) => (
            <div key={band} className="rounded-2xl border border-border bg-surface p-4">
              <p className="font-bold text-heading">{band}</p>
              <p className="text-muted mt-0.5">Email · SMS · In-app</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {policies.map((p) => (
            <BentoCard key={p.id} padding="md" className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${p.status === 'Expiring Soon' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
                  {p.status === 'Expiring Soon' ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                  {p.status}
                </span>
                <h2 className="font-display text-base font-extrabold text-heading">{p.product} ({p.id})</h2>
                <p className="text-xs text-muted">{p.insuredObject} • Valid till {p.validTill} • ₹{p.totalPremium.toLocaleString('en-IN')}/{p.billingCycle}</p>
              </div>
              <div className="flex gap-2">
                <OutlineButton size="sm" onClick={() => onNavigateHash(`#/policy/${p.id}`)}>View Policy</OutlineButton>
                <PrimaryButton size="sm" onClick={() => { onRenewPolicy(p.id); setNotice(`Local renewal recorded for ${p.id}. Production renewal requires insurer confirmation & payment verification.`); }}>
                  Request Renewal
                </PrimaryButton>
              </div>
            </BentoCard>
          ))}
        </div>

        <Alert tone="info" title="Renewal disclaimer">
          QuickCover does not automatically charge or renew policies without valid customer authorization and insurer acceptance.
        </Alert>
      </div>
    </div>
  );
}
