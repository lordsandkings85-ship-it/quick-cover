import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  Lock,
  Mail,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { PageHero } from '../components/PageHeader';
import StatusMark from '../components/react-bits/StatusMark';
import {
  Alert,
  BentoCard,
  LoadingButton,
  OutlineButton,
  PrimaryButton,
  TextInput,
  Timeline,
} from '../components/ui';
import type { TimelineItem } from '../components/ui';
import type { PageRoute } from '../components/AppShell';
import { quickcoverApi, type TrackedClaim } from '../lib/apiClient';
import { trackClaimSchema, type TrackClaimFormValues } from '../lib/formSchemas';
import { SUPPORT_EMAIL } from '../components/AppShell';

type TrackErrorKind = 'offline' | 'timeout' | 'rate-limit' | 'not-found' | 'validation' | 'server';

interface TrackErrorState {
  kind: TrackErrorKind;
  message: string;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('TIMEOUT')), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_TONE: Record<string, string> = {
  REGISTERED: 'border-info/30 bg-info/10 text-heading',
  UNDER_REVIEW: 'border-warning/40 bg-warning/10 text-heading',
  DOCUMENTS_REQUIRED: 'border-warning/40 bg-warning/10 text-heading',
  INSPECTION: 'border-warning/40 bg-warning/10 text-heading',
  APPROVED: 'border-success/30 bg-success/10 text-heading',
  SETTLED: 'border-success/30 bg-success/10 text-heading',
  CLOSED: 'border-border bg-background text-heading',
  REJECTED: 'border-danger/30 bg-danger/10 text-heading',
  SETTLEMENT_PROCESSING: 'border-info/30 bg-info/10 text-heading',
};

export function ClaimTrackPage({ onNavigate }: { onNavigate: (r: PageRoute) => void }) {
  const [claim, setClaim] = useState<TrackedClaim | null>(null);
  const [error, setError] = useState<TrackErrorState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackClaimFormValues>({
    resolver: zodResolver(trackClaimSchema) as never,
    defaultValues: { claimRef: '', mobile: '' },
  });

  useEffect(() => {
    if (claim || error) {
      resultRef.current?.focus({ preventScroll: true });
    }
  }, [claim, error]);

  const onSubmit = async (values: TrackClaimFormValues) => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    setClaim(null);

    try {
      const result = await withTimeout(
        quickcoverApi.trackClaim({ claimRef: values.claimRef.trim().toUpperCase(), mobile: values.mobile.trim() }),
        15000,
      );

      if (result.ok && result.data) {
        setClaim(result.data);
        return;
      }

      if (result.offline) {
        setError({
          kind: 'offline',
          message:
            'The claim tracking service cannot be reached right now. Check your connection and try again. If this is a demonstration environment, the backend API may not be running.',
        });
      } else if (result.status === 429) {
        const wait = result.retryAfterSeconds;
        setError({
          kind: 'rate-limit',
          message: wait
            ? `Too many tracking attempts. Please wait about ${Math.ceil(wait / 60)} minute(s) and try again.`
            : 'Too many tracking attempts. Please wait a few minutes and try again.',
        });
      } else if (result.status === 404) {
        setError({
          kind: 'not-found',
          message:
            result.error ||
            'We could not find a claim matching that reference and registered mobile number. Check the details and try again.',
        });
      } else if (result.status === 400) {
        setError({
          kind: 'validation',
          message: result.error || 'Check the claim reference and mobile number and try again.',
        });
      } else {
        setError({
          kind: 'server',
          message:
            result.error ||
            'The claim tracking service is temporarily unavailable. Please try again in a few minutes or contact support.',
        });
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'TIMEOUT') {
        setError({
          kind: 'timeout',
          message: 'The request took too long and was stopped. Please try again — your details were not submitted twice.',
        });
      } else {
        setError({
          kind: 'server',
          message: 'Something went wrong while checking your claim. Please try again or contact support.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const timelineItems: TimelineItem[] = claim
    ? claim.timeline.map((entry, index) => ({
        id: `${entry.status}-${entry.at}-${index}`,
        title: entry.label,
        description: entry.note || undefined,
        timestamp: formatDateTime(entry.at),
        state: index === claim.timeline.length - 1 ? 'current' : 'done',
      }))
    : [];

  return (
    <div className="pb-4">
      <PageHero
        eyebrow="Claims · Track claim"
        title="Track your claim status"
        description="Enter your claim reference number and the mobile number registered on the policy. We check the claim record held by the backend and show its latest status, timeline and any pending documents."
        badge="Secure lookup"
        breadcrumbs={[
          { label: 'Home', href: '#/' },
          { label: 'Claims', href: '#/claims' },
          { label: 'Track Claim' },
        ]}
      >
        <PrimaryButton onClick={() => onNavigate('claims')} rightIcon={<ArrowRight className="h-4 w-4" />}>
          Register a claim
        </PrimaryButton>
      </PageHero>

      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          {/* Lookup form */}
          <BentoCard padding="lg">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-brand-deep">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-heading">Find your claim</h2>
                <p className="mt-1 text-sm leading-relaxed text-body">
                  Both fields must match the claim record. For privacy, the same message is shown whether the reference is
                  unknown or the mobile number does not match.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <TextInput
                label="Claim reference number"
                required
                placeholder="e.g. CLM-2026-AB12CD"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                error={errors.claimRef?.message}
                hint="Found on your claim confirmation SMS, email or insurer letter."
                {...register('claimRef')}
              />
              <TextInput
                label="Registered mobile number"
                required
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                autoComplete="tel-national"
                leadingAddon="+91"
                error={errors.mobile?.message}
                hint="The 10-digit mobile number registered on the policy."
                {...register('mobile')}
              />

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <LoadingButton
                  type="submit"
                  loading={submitting}
                  loadingText="Checking claim status..."
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Track claim
                </LoadingButton>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Rate-limited and privacy protected
                </span>
              </div>
            </form>

            <div className="mt-6 rounded-2xl border border-border bg-background p-4 text-xs leading-relaxed text-body">
              <p className="flex items-center gap-1.5 font-display text-sm font-bold text-heading">
                <HelpCircle className="h-4 w-4 text-brand-deep" aria-hidden="true" />
                Using a saved claim draft instead?
              </p>
              <p className="mt-1">
                Claims you draft locally in the Claims workspace are stored in this browser only and are not visible to this
                secure tracker, which reads claim records from the backend.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('claims')}
                className="mt-2 inline-flex min-h-9 cursor-pointer items-center gap-1.5 font-bold text-heading underline underline-offset-4 hover:text-brand-deep"
              >
                Open claims workspace
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </BentoCard>

          {/* Result panel */}
          <div ref={resultRef} tabIndex={-1} className="space-y-5 outline-none">
            {!claim && !error && (
              <BentoCard padding="lg" className="border-dashed">
                <div className="flex flex-col items-center py-8 text-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-brand-deep">
                    <ShieldCheck className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-lg font-bold text-heading">Your claim status will appear here</h2>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-body">
                    After submitting the form, you will see the current status recorded by the insurer, the claim timeline and
                    any documents still pending verification.
                  </p>
                  <ul className="mt-5 grid w-full max-w-md gap-2 text-left text-xs text-body sm:grid-cols-3">
                    {['Latest status', 'Stage-by-stage timeline', 'Pending documents'].map((item) => (
                      <li key={item} className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2.5">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </BentoCard>
            )}

            {error && (
              <Alert
                tone={error.kind === 'not-found' || error.kind === 'validation' ? 'warning' : 'danger'}
                title={
                  error.kind === 'not-found'
                    ? 'No matching claim found'
                    : error.kind === 'offline'
                      ? 'Tracking service unavailable'
                      : error.kind === 'timeout'
                        ? 'Request timed out'
                        : error.kind === 'rate-limit'
                          ? 'Too many attempts'
                          : error.kind === 'validation'
                            ? 'Check your details'
                            : 'Could not track the claim'
                }
              >
                <p>{error.message}</p>
                {(error.kind === 'offline' || error.kind === 'server' || error.kind === 'timeout') && (
                  <p className="mt-1.5">
                    You can also{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('contact')}
                      className="cursor-pointer font-bold text-heading underline underline-offset-2 hover:text-brand-deep"
                    >
                      contact the support desk
                    </button>{' '}
                    and quote your claim reference.
                  </p>
                )}
              </Alert>
            )}

            {claim && (
              <>
                <BentoCard padding="lg">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted">
                        {claim.claimType} claim
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-heading">
                        {claim.claimRef}
                      </h2>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                        STATUS_TONE[claim.status] ?? 'border-border bg-background text-heading'
                      }`}
                    >
                      <StatusMark
                        status={
                          claim.status === 'settled' || claim.status === 'approved'
                            ? 'done'
                            : claim.status === 'rejected'
                              ? 'failed'
                              : 'running'
                        }
                        size={15}
                        doneColor="#059669"
                        errorColor="#dc2626"
                        color="#da6119"
                        strokeWidth={2}
                      />
                      {claim.statusLabel}
                    </span>
                  </div>

                  <dl className="mt-5 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-semibold text-muted">Registered on</dt>
                      <dd className="mt-0.5 font-semibold text-heading">{formatDateTime(claim.registeredAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-muted">Last updated</dt>
                      <dd className="mt-0.5 font-semibold text-heading">{formatDateTime(claim.lastUpdatedAt)}</dd>
                    </div>
                  </dl>
                </BentoCard>

                <BentoCard padding="lg">
                  <h3 className="font-display text-base font-extrabold text-heading">Claim timeline</h3>
                  <p className="mt-1 text-xs text-muted">Stages recorded against this claim, oldest first.</p>
                  <Timeline items={timelineItems} className="mt-5" />
                </BentoCard>

                <BentoCard padding="lg">
                  <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-heading">
                    <FileText className="h-4 w-4 text-brand-deep" aria-hidden="true" />
                    Pending documents
                  </h3>
                  {claim.pendingDocuments.length === 0 ? (
                    <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-body">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                      No pending documents are recorded against this claim right now. The insurer will contact you if anything
                      further is required.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {claim.pendingDocuments.map((doc) => (
                        <li
                          key={doc}
                          className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/5 px-3.5 py-2.5 text-sm text-body"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" aria-hidden="true" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </BentoCard>

                <div className="rounded-card border border-border bg-surface p-5 text-sm">
                  <p className="flex items-center gap-2 font-display font-bold text-heading">
                    <Mail className="h-4 w-4 text-brand-deep" aria-hidden="true" />
                    Support for this claim
                  </p>
                  <p className="mt-1.5 text-body">
                    Email{' '}
                    <a
                      href={`mailto:${claim.supportContact.email}`}
                      className="font-bold text-heading underline underline-offset-4 hover:text-brand-deep"
                    >
                      {claim.supportContact.email}
                    </a>{' '}
                    — {claim.supportContact.note}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Privacy + help strip */}
        <section aria-label="Track claim help" className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Lock,
              title: 'Privacy protected',
              body: 'Tracking requires both the claim reference and the registered mobile number. We never show another customer’s claim details.',
            },
            {
              icon: FileText,
              title: 'Documents pending?',
              body: 'Send requested documents to the insurer or intermediary, quoting your claim reference. Keep originals and share copies only.',
            },
            {
              icon: HelpCircle,
              title: 'Claim not found?',
              body: `Double-check the reference and registered mobile number. If they are correct, email ${SUPPORT_EMAIL} with your policy details.`,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-card border border-border bg-surface p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-3 font-display text-base font-bold text-heading">{item.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-body">{item.body}</p>
              </div>
            );
          })}
        </section>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <OutlineButton onClick={() => onNavigate('claims')}>Back to Claims Assistance</OutlineButton>
          <PrimaryButton onClick={() => onNavigate('contact')} rightIcon={<ArrowRight className="h-4 w-4" />}>
            Contact support
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
