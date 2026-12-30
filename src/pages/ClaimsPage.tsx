import { useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  Ban,
  Bike,
  Building2,
  Car,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  HeartPulse,
  Home as HomeIcon,
  IndianRupee,
  Plane,
  Search,
  ShieldCheck,
  Ticket,
  Upload,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHero } from '../components/PageHeader';
import {
  Accordion,
  Alert,
  BentoCard,
  CTASection,
  EmptyState,
  Input,
  LoadingButton,
  OutlineButton,
  PrimaryButton,
  SectionHeading,
  Select,
  Tabs,
  Textarea,
} from '../components/ui';
import type { PageRoute } from '../components/AppShell';
import {
  CLAIM_FAQ_IDS,
  CLAIM_LIFECYCLE_STAGES,
  CLAIM_PROCESS_STEPS,
  CLAIM_REGULATORY_CAUTION,
  CLAIM_ROLES,
  CLAIM_TYPE_GUIDES,
  type ClaimTypeGuide,
} from '../data/claimsContent';
import { FAQ_ENTRIES } from '../data/faqContent';
import { SURVEYOR_DUTIES } from '../data/extendedFeatures';
import {
  type ClaimItem,
  type PolicyRecord,
  type TicketItem,
  createClaimId,
  createTicketId,
  getDateHelpers,
} from '../lib/store';
import { parseIndianPAN } from '../lib/validators';

const CLAIM_TYPE_ICONS: Record<ClaimTypeGuide['id'], LucideIcon> = {
  motor: Car,
  health: HeartPulse,
  life: ShieldCheck,
  travel: Plane,
  home: HomeIcon,
  business: Building2,
};

const TODAY = () => new Date().toISOString().slice(0, 10);

const localClaimSchema = z.object({
  policyId: z.string().min(1, 'Select the policy you are claiming against.'),
  incidentDate: z
    .string()
    .min(1, 'Select the date of the incident.')
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Enter a valid date.')
    .refine((value) => value <= TODAY(), 'The incident date cannot be in the future.'),
  description: z
    .string()
    .trim()
    .min(10, 'Describe what happened in at least 10 characters.')
    .max(1000, 'Keep the description under 1,000 characters.'),
});
type LocalClaimValues = z.infer<typeof localClaimSchema>;

const ticketSchema = z.object({
  policyId: z.string().min(1),
  subject: z.string().trim().min(5, 'Enter a subject of at least 5 characters.').max(100, 'Keep the subject under 100 characters.'),
});
type TicketValues = z.infer<typeof ticketSchema>;

const panSchema = z.object({
  holderName: z.string().trim().min(2, 'Enter the policyholder name.'),
  pan: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'PAN must match the format AAAAA9999A (e.g. ABCDE1234F).'),
});
type PanValues = z.infer<typeof panSchema>;

type WorkspaceTab = 'file' | 'tickets' | 'unclaimed' | 'mandate' | 'surveyor';

interface ClaimsPageProps {
  policies: PolicyRecord[];
  claims: ClaimItem[];
  tickets: TicketItem[];
  onAddClaim: (claim: ClaimItem) => void;
  onAdvanceClaim: (id: string) => void;
  onAddTicket: (ticket: TicketItem) => void;
  onCancelMandate: (policyId: string) => void;
  onNavigate: (r: PageRoute) => void;
}

function scrollToId(id: string) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, 40);
}

export function ClaimsPage({
  policies,
  claims,
  tickets,
  onAddClaim,
  onAdvanceClaim,
  onAddTicket,
  onCancelMandate,
  onNavigate,
}: ClaimsPageProps) {
  const [activeType, setActiveType] = useState<ClaimTypeGuide['id']>('motor');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('file');
  const workspaceRef = useRef<HTMLDivElement>(null);

  const guide = CLAIM_TYPE_GUIDES.find((g) => g.id === activeType) ?? CLAIM_TYPE_GUIDES[0];
  const claimFaqs = useMemo(
    () => FAQ_ENTRIES.filter((entry) => CLAIM_FAQ_IDS.includes(entry.id)),
    [],
  );

  const openWorkspace = (tab: WorkspaceTab, type?: ClaimTypeGuide['id']) => {
    if (type) setActiveType(type);
    setWorkspaceTab(tab);
    scrollToId('claims-tools');
  };

  return (
    <div className="pb-4">
      <PageHero
        eyebrow="Claims assistance"
        title="Claims assistance, without the guesswork"
        description="Get guidance through the insurance claim process — understand the first steps, the documents usually needed and how claims move from intimation to settlement. When you are ready, register a claim or track an existing one."
        badge="Guidance · Checklists · Local tools"
        breadcrumbs={[
          { label: 'Home', href: '#/' },
          { label: 'Claims' },
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <PrimaryButton onClick={() => openWorkspace('file')} rightIcon={<ArrowRight className="h-4 w-4" />}>
            Register a Claim
          </PrimaryButton>
          <OutlineButton onClick={() => onNavigate('trackClaim')}>Track Existing Claim</OutlineButton>
        </div>
      </PageHero>

      <div className="w-full space-y-16 px-4 py-12 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-16">
        {/* 1. Claim type selection */}
        <section aria-labelledby="claim-type-heading">
          <SectionHeading
            id="claim-type-heading"
            eyebrow="Start with the claim type"
            title="What are you claiming for?"
            description="Select a claim category to see the typical first steps, required documents and important conditions. Exact requirements are always set by your policy wording and insurer."
          />

          <div
            className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
            role="tablist"
            aria-label="Select claim type"
          >
            {CLAIM_TYPE_GUIDES.map((type) => {
              const Icon = CLAIM_TYPE_ICONS[type.id];
              const active = type.id === activeType;
              return (
                <button
                  key={type.id}
                  type="button"
                  role="tab"
                  id={`claim-type-tab-${type.id}`}
                  aria-selected={active}
                  aria-controls="claim-type-panel"
                  onClick={() => setActiveType(type.id)}
                  className={`flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-sm font-bold transition-colors ${
                    active
                      ? 'border-primary bg-primary-soft text-heading shadow-xs'
                      : 'border-border bg-surface text-body hover:border-primary/60 hover:text-heading'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'text-brand-deep' : 'text-muted'}`} aria-hidden="true" />
                  {type.label}
                </button>
              );
            })}
          </div>

          <div
            id="claim-type-panel"
            role="tabpanel"
            aria-labelledby={`claim-type-tab-${guide.id}`}
            className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]"
          >
            <BentoCard padding="lg">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/50 bg-primary-soft px-3 py-1 text-xs font-bold text-brand-deep">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {guide.label} claim guide
                </span>
                <span className="text-xs text-muted">{guide.bestFor}</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-body">{guide.summary}</p>

              <h3 className="mt-6 font-display text-base font-extrabold text-heading">First steps</h3>
              <ol className="mt-3 space-y-3">
                {guide.firstSteps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-body">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-primary">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 rounded-2xl border border-warning/30 bg-warning/5 p-4">
                <p className="font-display text-sm font-bold text-heading">Important conditions</p>
                <ul className="mt-2 space-y-1.5">
                  {guide.notes.map((note) => (
                    <li key={note} className="flex items-start gap-2 text-xs leading-relaxed text-body">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" aria-hidden="true" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </BentoCard>

            <BentoCard padding="lg" className="flex flex-col">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-heading">Documents usually required</h3>
                  <p className="text-xs text-muted">Keep copies ready; originals may be requested for verification.</p>
                </div>
              </div>
              <ul className="mt-4 flex-1 space-y-2.5">
                {guide.documents.map((doc) => (
                  <li key={doc} className="flex items-start gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm leading-snug text-body">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4">
                <PrimaryButton size="sm" onClick={() => openWorkspace('file', guide.id)} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Start a {guide.label.toLowerCase()} claim
                </PrimaryButton>
                <OutlineButton size="sm" onClick={() => onNavigate('trackClaim')}>
                  Track existing claim
                </OutlineButton>
              </div>
            </BentoCard>
          </div>
        </section>

        {/* 2. Process timeline */}
        <section aria-labelledby="claim-process-heading">
          <SectionHeading
            id="claim-process-heading"
            eyebrow="How claims move"
            title="The claim process, step by step"
            description="Timelines vary by claim type, insurer and how quickly documents are provided. These are the typical stages — no stage is guaranteed until the insurer confirms it in writing."
          />
          <ol className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {CLAIM_PROCESS_STEPS.map((step, index) => (
              <li key={step.title} className="relative rounded-card border border-border bg-surface p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy font-display text-sm font-extrabold text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-display text-sm font-bold text-heading">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-body">{step.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <BentoCard padding="lg" className="space-y-3">
              <h3 className="font-display text-base font-extrabold text-heading">Detailed 12-stage claim lifecycle</h3>
              <ol className="grid gap-2 sm:grid-cols-2 text-xs">
                {CLAIM_LIFECYCLE_STAGES.map((item, idx) => (
                  <li key={item.stage} className="rounded-xl border border-border bg-background p-2.5">
                    <p className="font-bold text-heading">
                      {idx + 1}. {item.stage}
                    </p>
                    <p className="mt-0.5 text-muted">{item.description}</p>
                  </li>
                ))}
              </ol>
            </BentoCard>
            <BentoCard padding="lg" className="space-y-3">
              <h3 className="font-display text-base font-extrabold text-heading">Claim assessment roles</h3>
              <ul className="grid gap-2 sm:grid-cols-2 text-xs">
                {CLAIM_ROLES.map((item) => (
                  <li key={item.role} className="rounded-xl border border-border bg-background p-2.5">
                    <p className="font-bold text-heading">{item.role}</p>
                    <p className="mt-0.5 text-muted">{item.responsibility}</p>
                  </li>
                ))}
              </ul>
              <Alert tone="info" title="Regulatory timeline & RFI caution">
                {CLAIM_REGULATORY_CAUTION}
              </Alert>
            </BentoCard>
          </div>
        </section>

        {/* 3. Claim FAQs */}
        <section aria-labelledby="claim-faq-heading">
          <SectionHeading
            id="claim-faq-heading"
            eyebrow="Claims FAQs"
            title="Questions people ask before claiming"
            description="Straight answers on approvals, timelines, documents and tracking. The full Help Center covers quotes, payments, KYC and more."
          />
          <Accordion
            className="mx-auto mt-6 max-w-3xl"
            items={claimFaqs.map((entry) => ({
              id: `claim-faq-${entry.id}`,
              question: entry.question,
              answer: entry.answer,
              category: entry.category,
            }))}
            defaultOpenIds={['claim-faq-claim-approval']}
          />
        </section>

        {/* 4. Local self-service workspace */}
        <section aria-labelledby="claims-tools-heading" id="claims-tools" className="scroll-mt-28 space-y-6" ref={workspaceRef}>
          <SectionHeading
            id="claims-tools-heading"
            eyebrow="Claims tools"
            title="Self-service claims workspace"
            description="Draft a claim against a policy saved in this browser, raise a service ticket, check a PAN format or review surveyor duties. Items created here are stored locally and are not submitted to an insurer — use Track Claim for backend claim records."
          />

          <Alert tone="info" title="Local demonstration workspace">
            Saved claims, tickets and e-mandate changes persist only in this browser. No real claim is filed with any insurer
            from these tools.
          </Alert>

          <Tabs
            ariaLabel="Claims workspace tools"
            idPrefix="claims-tool"
            activeId={workspaceTab}
            onChange={(id) => setWorkspaceTab(id as WorkspaceTab)}
            tabs={[
              { id: 'file', label: `File & track claim (${claims.length})`, icon: ShieldCheck },
              { id: 'tickets', label: `Service tickets (${tickets.length})`, icon: Ticket },
              { id: 'unclaimed', label: 'Unclaimed check', icon: IndianRupee },
              { id: 'mandate', label: 'E-mandates', icon: Ban },
              { id: 'surveyor', label: 'Surveyor duties', icon: ClipboardList },
            ]}
          />

          <div
            id={`claims-tool-panel-${workspaceTab}`}
            role="tabpanel"
            aria-labelledby={`claims-tool-${workspaceTab}`}
          >
            {workspaceTab === 'file' && (
              <LocalClaimWorkspace
                policies={policies}
                claims={claims}
                initialType={activeType}
                onAddClaim={onAddClaim}
                onAdvanceClaim={onAdvanceClaim}
              />
            )}
            {workspaceTab === 'tickets' && (
              <TicketsWorkspace policies={policies} tickets={tickets} onAddTicket={onAddTicket} />
            )}
            {workspaceTab === 'unclaimed' && <UnclaimedCheckPanel />}
            {workspaceTab === 'mandate' && (
              <MandatePanel policies={policies} onCancelMandate={onCancelMandate} onOpenTickets={() => setWorkspaceTab('tickets')} />
            )}
            {workspaceTab === 'surveyor' && <SurveyorPanel />}
          </div>
        </section>

        <CTASection
          eyebrow="Need a hand?"
          title="Not sure what your policy covers?"
          description="Send us the policy details and what happened. The support desk will create a tracked reference and guide you on the next step."
          primaryAction={{ label: 'Contact support', onClick: () => onNavigate('contact') }}
          secondaryAction={{ label: 'Track existing claim', onClick: () => onNavigate('trackClaim') }}
          tone="dark"
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Local claim workspace                                                     */
/* -------------------------------------------------------------------------- */

function policyCategoryToClaimType(policy: PolicyRecord): ClaimTypeGuide['id'] {
  switch (policy.category) {
    case 'Health':
      return 'health';
    case 'Travel':
      return 'travel';
    case 'Home':
      return 'home';
    case 'Commercial':
      return 'business';
    default:
      return 'motor';
  }
}

function LocalClaimWorkspace({
  policies,
  claims,
  initialType,
  onAddClaim,
  onAdvanceClaim,
}: {
  policies: PolicyRecord[];
  claims: ClaimItem[];
  initialType: ClaimTypeGuide['id'];
  onAddClaim: (claim: ClaimItem) => void;
  onAdvanceClaim: (id: string) => void;
}) {
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [filedId, setFiledId] = useState<string | null>(null);
  const [selectedClaimId, setSelectedClaimId] = useState<string>(claims[0]?.id ?? '');
  const [trackError, setTrackError] = useState<string | null>(null);

  const defaultPolicy = useMemo(() => {
    return policies.find((p) => policyCategoryToClaimType(p) === initialType) ?? policies[0];
  }, [policies, initialType]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LocalClaimValues>({
    resolver: zodResolver(localClaimSchema) as never,
    defaultValues: {
      policyId: defaultPolicy?.id ?? '',
      incidentDate: TODAY(),
      description: '',
    },
  });

  const tracked = claims.find((c) => c.id === selectedClaimId) ?? claims[0] ?? null;

  const submitClaim = async (values: LocalClaimValues) => {
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    const policy = policies.find((p) => p.id === values.policyId);
    if (!policy) return;
    const { todayStr } = getDateHelpers();
    const id = createClaimId();
    const newClaim: ClaimItem = {
      id,
      policyId: policy.id,
      policyType: policy.product,
      incidentDate: values.incidentDate,
      description: values.description.trim(),
      status: photoNames.length > 0 ? 'Inspection In Progress' : 'Registered',
      stage: photoNames.length > 0 ? 2 : 1,
      createdAt: todayStr(),
      updatedAt: 'Just now',
      photoNames,
      notes: [
        `Local draft claim filed against ${policy.id}.`,
        photoNames.length > 0
          ? `${photoNames.length} file name(s) recorded for reference.`
          : 'No attachments recorded.',
      ],
    };
    onAddClaim(newClaim);
    setFiledId(id);
    setSelectedClaimId(id);
    setTrackError(null);
    setPhotoNames([]);
    reset({ policyId: values.policyId, incidentDate: TODAY(), description: '' });
  };

  if (policies.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No saved policy to claim against"
        description="Create a policy draft from the Quote Studio first, then return here to record a local claim draft. To track a real backend claim, use Track Existing Claim."
      />
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <BentoCard padding="lg" className="lg:col-span-6">
        <h3 className="font-display text-lg font-extrabold text-heading">File a local claim draft</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Practice the workflow against a locally saved policy. This does not register a claim with any insurer.
        </p>
        <form onSubmit={handleSubmit(submitClaim)} className="mt-5 space-y-4" noValidate>
          <Select
            label="Policy"
            required
            error={errors.policyId?.message}
            options={policies.map((p) => ({
              value: p.id,
              label: `${p.id} — ${p.product} (${p.insuredObject})`,
            }))}
            {...register('policyId')}
          />
          <Input label="Incident date" type="date" required error={errors.incidentDate?.message} {...register('incidentDate')} />
          <Textarea
            label="What happened?"
            required
            rows={4}
            placeholder="Describe the damage, hospitalisation, delay or loss, including where and when it occurred."
            error={errors.description?.message}
            {...register('description')}
          />
          <div>
            <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-background px-4 text-xs font-bold text-body transition-colors hover:border-primary hover:bg-primary-soft">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{photoNames.length > 0 ? `${photoNames.length} file name(s) recorded` : 'Record attachment file names (optional)'}</span>
              <input
                type="file"
                multiple
                accept="image/*,.pdf"
                className="sr-only"
                onChange={(e) => {
                  setPhotoNames(Array.from(e.target.files ?? []).map((file) => file.name));
                }}
              />
            </label>
            <p className="mt-1.5 text-xs text-muted">Files are not uploaded or opened; only the selected file names are saved locally.</p>
            {photoNames.length > 0 && (
              <p className="mt-1.5 truncate text-[11px] text-body">{photoNames.join(', ')}</p>
            )}
          </div>

          {filedId && (
            <Alert tone="success" title="Local claim draft saved">
              Reference <strong>{filedId}</strong> was added to the saved claims list for this browser only.
            </Alert>
          )}

          <LoadingButton type="submit" loading={isSubmitting} loadingText="Saving local draft..." rightIcon={<ArrowRight className="h-4 w-4" />}>
            Save local claim draft
          </LoadingButton>
        </form>
      </BentoCard>

      <BentoCard padding="lg" className="lg:col-span-6">
        <h3 className="font-display text-lg font-extrabold text-heading">Saved local claim drafts</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Select a draft to review it. Use “Advance stage” to simulate the next milestone in this local demo.
        </p>

        {claims.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={ClipboardList}
            title="No local claim drafts yet"
            description="Once you save a claim draft it will appear here with its stage tracker."
          />
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Select a saved local claim draft">
              {claims.map((claim) => {
                const active = tracked?.id === claim.id;
                return (
                  <button
                    key={claim.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedClaimId(claim.id);
                      setTrackError(null);
                    }}
                    className={`inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-[11px] font-bold transition-colors ${
                      active
                        ? 'border-navy bg-navy text-primary'
                        : 'border-border bg-surface text-body hover:border-primary'
                    }`}
                  >
                    {claim.id}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const key = tracked?.id;
                  if (!key || !claims.some((c) => c.id === key)) {
                    setTrackError('Select a saved claim first.');
                  } else {
                    setTrackError(null);
                  }
                }}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-bold text-heading hover:border-primary"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                Verify selected draft
              </button>
            </div>
            {trackError && <p className="mt-2 text-xs font-semibold text-danger">{trackError}</p>}

            {tracked && (
              <div className="mt-4 space-y-4 rounded-2xl border border-border bg-background p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-muted">
                      {tracked.policyType} · {tracked.policyId}
                    </p>
                    <p className="font-display text-xl font-extrabold text-heading">{tracked.id}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-bold text-heading">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {tracked.status}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-body">{tracked.description}</p>
                {tracked.photoNames.length > 0 && (
                  <p className="text-xs text-muted">
                    <span className="font-bold text-heading">Recorded attachments:</span> {tracked.photoNames.join(', ')}
                  </p>
                )}
                <div>
                  <div className="grid grid-cols-4 gap-2">
                    {['Registered', 'Inspection', 'Approved', 'Settled'].map((label, index) => (
                      <div key={label} className="text-center">
                        <div className={`h-2 rounded-full ${index < tracked.stage ? 'bg-primary' : 'bg-slate-200'}`} />
                        <p className={`mt-1.5 text-[11px] font-bold ${index < tracked.stage ? 'text-heading' : 'text-muted'}`}>
                          {label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <p className="inline-flex items-center gap-1 text-[11px] text-muted">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Created {tracked.createdAt} · Updated {tracked.updatedAt}
                  </p>
                  {tracked.stage < 4 && (
                    <OutlineButton size="sm" onClick={() => onAdvanceClaim(tracked.id)}>
                      Advance stage
                    </OutlineButton>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </BentoCard>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Service tickets workspace                                                 */
/* -------------------------------------------------------------------------- */

function TicketsWorkspace({
  policies,
  tickets,
  onAddTicket,
}: {
  policies: PolicyRecord[];
  tickets: TicketItem[];
  onAddTicket: (ticket: TicketItem) => void;
}) {
  const [query, setQuery] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TicketValues>({
    resolver: zodResolver(ticketSchema) as never,
    defaultValues: { policyId: policies[0]?.id ?? 'GENERAL', subject: '' },
  });

  const visibleTickets = tickets.filter((ticket) =>
    `${ticket.id} ${ticket.subject} ${ticket.policyId} ${ticket.status}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const submitTicket = async (values: TicketValues) => {
    await new Promise((resolve) => window.setTimeout(resolve, 200));
    const { todayStr } = getDateHelpers();
    const id = createTicketId();
    onAddTicket({
      id,
      subject: values.subject.trim(),
      policyId: values.policyId || 'GENERAL',
      status: 'Open',
      createdAt: todayStr(),
      updatedAt: 'Just now',
      messages: [`Ticket created: ${values.subject.trim()}`],
    });
    setCreatedId(id);
    reset({ policyId: values.policyId, subject: '' });
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <BentoCard padding="lg" className="lg:col-span-5">
        <h3 className="font-display text-lg font-extrabold text-heading">Raise a service ticket</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          For this browser’s local demo records. To send a real message to the support desk and receive a tracked reference,
          use the Contact page.
        </p>
        <form onSubmit={handleSubmit(submitTicket)} className="mt-5 space-y-4" noValidate>
          <Select
            label="Related policy"
            options={[
              ...policies.map((p) => ({ value: p.id, label: `${p.id} — ${p.product}` })),
              ...(policies.length === 0 ? [{ value: 'GENERAL', label: 'General enquiry (no policy)' }] : []),
            ]}
            {...register('policyId')}
          />
          <Input
            label="Subject"
            required
            placeholder="e.g. Correct address on my policy"
            error={errors.subject?.message}
            {...register('subject')}
          />
          {createdId && (
            <Alert tone="success" title="Ticket created locally">
              Ticket <strong>{createdId}</strong> was added to the list. It is saved in this browser only.
            </Alert>
          )}
          <LoadingButton type="submit" loading={isSubmitting} loadingText="Creating ticket...">
            Create ticket
          </LoadingButton>
        </form>
      </BentoCard>

      <BentoCard padding="lg" className="lg:col-span-7">
        <h3 className="font-display text-lg font-extrabold text-heading">Local tickets</h3>
        <div className="mt-4">
          <Input
            label="Filter tickets"
            type="search"
            placeholder="Search by ticket ID, subject or policy"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="mt-4 space-y-3">
          {visibleTickets.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title={tickets.length === 0 ? 'No local tickets yet' : 'No tickets match that search'}
              description={tickets.length === 0 ? 'Create a ticket using the form to see it listed here.' : 'Try a different keyword.'}
            />
          ) : (
            visibleTickets.map((ticket) => (
              <div key={ticket.id} className="rounded-2xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-sm font-bold text-heading">
                    {ticket.id} — {ticket.subject}
                  </p>
                  <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-bold text-body">
                    {ticket.status}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-body">{ticket.messages[ticket.messages.length - 1]}</p>
                <p className="mt-1.5 text-[11px] text-muted">
                  Policy: {ticket.policyId} · Updated {ticket.updatedAt}
                </p>
              </div>
            ))
          )}
        </div>
      </BentoCard>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Unclaimed amount format check                                             */
/* -------------------------------------------------------------------------- */

function UnclaimedCheckPanel() {
  const [result, setResult] = useState<{ valid: boolean; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PanValues>({
    resolver: zodResolver(panSchema) as never,
    defaultValues: { holderName: '', pan: '' },
  });

  const onSubmit = async (values: PanValues) => {
    await new Promise((resolve) => window.setTimeout(resolve, 200));
    const parsed = parseIndianPAN(values.pan);
    if (!parsed) {
      setResult({ valid: false, message: 'PAN format is invalid. Expected format: AAAAA9999A.' });
      return;
    }
    setResult({
      valid: true,
      message: `Format valid for ${values.holderName.trim()}: ${parsed.formatted} (${parsed.entityType} entity). This only checks PAN structure locally — it does not query any unclaimed-amount database.`,
    });
  };

  return (
    <BentoCard padding="lg" className="max-w-3xl">
      <h3 className="font-display text-lg font-extrabold text-heading">Unclaimed amount format check</h3>
      <p className="mt-1 text-sm leading-relaxed text-body">
        Validates the structure of a PAN locally. Live unclaimed-payout balances can only come from the policyholder’s insurer or
        the official IRDAI unclaimed-amount portal.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
        <Input
          label="Policyholder full name"
          required
          placeholder="As printed on the policy"
          error={errors.holderName?.message}
          {...register('holderName')}
        />
        <Input
          label="PAN"
          required
          placeholder="ABCDE1234F"
          maxLength={10}
          autoCapitalize="characters"
          error={errors.pan?.message}
          {...register('pan')}
        />
        <div className="sm:col-span-2">
          <LoadingButton type="submit" loading={isSubmitting} loadingText="Checking format...">
            Validate PAN format
          </LoadingButton>
        </div>
      </form>
      {result && (
        <Alert tone={result.valid ? 'success' : 'danger'} className="mt-5" title={result.valid ? 'PAN structure valid' : 'PAN structure invalid'}>
          {result.message}
        </Alert>
      )}
    </BentoCard>
  );
}

/* -------------------------------------------------------------------------- */
/*  E-mandates panel                                                          */
/* -------------------------------------------------------------------------- */

function MandatePanel({
  policies,
  onCancelMandate,
  onOpenTickets,
}: {
  policies: PolicyRecord[];
  onCancelMandate: (policyId: string) => void;
  onOpenTickets: () => void;
}) {
  const [notice, setNotice] = useState<string | null>(null);

  if (policies.length === 0) {
    return (
      <EmptyState
        icon={Ban}
        title="No saved policies with auto-pay"
        description="Save a policy draft from the Quote Studio to see its local auto-pay flag here. Real e-mandates are managed with your bank or the authorised insurer."
      />
    );
  }

  return (
    <BentoCard padding="lg" className="max-w-3xl">
      <h3 className="font-display text-lg font-extrabold text-heading">Local auto-pay flags</h3>
      <p className="mt-1 text-sm leading-relaxed text-body">
        Toggle the demonstration auto-pay flag on locally saved policy drafts. This does not cancel or create any real bank
        mandate. To change a live mandate, contact the insurer or your bank.
      </p>
      {notice && (
        <Alert tone="info" className="mt-4" onDismiss={() => setNotice(null)}>
          {notice}
        </Alert>
      )}
      <div className="mt-5 space-y-3">
        {policies.map((policy) => (
          <div
            key={policy.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-background p-4"
          >
            <div>
              <p className="font-display text-sm font-bold text-heading">{policy.product}</p>
              <p className="mt-0.5 text-xs text-muted">
                {policy.id} · Local auto-pay flag: <strong className="text-heading">{policy.autoPay ? 'On' : 'Off'}</strong>
              </p>
            </div>
            <OutlineButton
              size="sm"
              onClick={() => {
                onCancelMandate(policy.id);
                setNotice(`Local auto-pay flag for ${policy.id} is now ${policy.autoPay ? 'off' : 'on'}.`);
              }}
            >
              {policy.autoPay ? 'Turn auto-pay flag off' : 'Turn auto-pay flag on'}
            </OutlineButton>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onOpenTickets}
        className="mt-5 inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-bold text-heading underline underline-offset-4 hover:text-brand-deep"
      >
        Need a real change? Raise a local service ticket
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </BentoCard>
  );
}

/* -------------------------------------------------------------------------- */
/*  Surveyor duties panel                                                     */
/* -------------------------------------------------------------------------- */

function SurveyorPanel() {
  return (
    <BentoCard padding="lg" className="max-w-3xl">
      <h3 className="font-display text-lg font-extrabold text-heading">Duties & responsibilities of a surveyor and loss assessor</h3>
      <p className="mt-1 text-sm leading-relaxed text-body">
        Licensed surveyors and loss assessors are appointed by insurers to independently assess losses. Their core duties
        include:
      </p>
      <ul className="mt-4 space-y-2.5">
        {SURVEYOR_DUTIES.map((duty) => (
          <li key={duty} className="flex items-start gap-2.5 rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed text-body">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <span>{duty}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-muted">
        You can ask the insurer for the name and licence details of the surveyor assigned to your claim. Never pay a surveyor
        directly for a claim assessment.
      </p>
    </BentoCard>
  );
}

// Retained for icon parity across the claim type grid.
void Bike;
