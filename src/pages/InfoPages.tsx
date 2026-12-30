import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  Home as HomeIcon,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Scale,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { PageHero } from '../components/PageHeader';
import {
  Alert,
  BentoCard,
  Checkbox,
  CTASection,
  EmailInput,
  FAQSection,
  FormAlert,
  LoadingButton,
  MobileInput,
  OutlineButton,
  PrimaryButton,
  SectionHeading,
  SelectInput,
  TextInput,
  Textarea,
} from '../components/ui';
import type { PageRoute } from '../components/AppShell';
import { SUPPORT_EMAIL, SUPPORT_LOCATION } from '../components/AppShell';
import { FAQ_CATEGORIES, FAQ_ENTRIES } from '../data/faqContent';
import { quickcoverApi, type ContactResponse } from '../lib/apiClient';
import { CONTACT_SUBJECTS, contactSchema, type ContactFormValues } from '../lib/formSchemas';
import { useUiStore } from '../lib/uiStore';

/* -------------------------------------------------------------------------- */
/*  Shared helpers                                                            */
/* -------------------------------------------------------------------------- */

const ROUTE_HASH: Partial<Record<PageRoute, string>> = {
  home: '#/',
  insurance: '#/insurance',
  claims: '#/claims',
  trackClaim: '#/claims/track',
  calculators: '#/calculators',
  resources: '#/resources',
  glossary: '#/resources/glossary',
  about: '#/about',
  contact: '#/contact',
  faq: '#/faq',
  grievance: '#/grievance',
  privacy: '#/privacy',
  terms: '#/terms',
};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

function navigateTo(onNavigate: ((r: PageRoute) => void) | undefined, route: PageRoute) {
  if (onNavigate) {
    onNavigate(route);
    return;
  }
  const hash = ROUTE_HASH[route];
  if (hash && window.location.hash !== hash) window.location.hash = hash;
}

function scrollToId(id: string) {
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  }, 40);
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

/* -------------------------------------------------------------------------- */
/*  Contact page                                                              */
/* -------------------------------------------------------------------------- */

interface ContactErrorState {
  kind: 'offline' | 'timeout' | 'rate-limit' | 'validation' | 'server';
  title: string;
  message: string;
}

function emailStatusCopy(status: ContactResponse['emailStatus']): string {
  if (status === 'SENT') return 'A confirmation email has been sent to the email address you provided.';
  if (status === 'FAILED') {
    return 'Your ticket is saved, but the confirmation email could not be sent. Keep the reference number above.';
  }
  return 'Email notifications are not configured in this environment, so no confirmation email was sent. Keep the reference number above.';
}

const CONTACT_HELP_LINKS: { href: string; label: string; description: string; icon: typeof FileCheck2 }[] = [
  { href: '#/claims/track', label: 'Track a claim', description: 'Check status with your claim reference and registered mobile.', icon: Search },
  { href: '#/grievance', label: 'Grievance redressal', description: 'See the escalation process and official channels.', icon: ShieldAlert },
  { href: '#/faq', label: 'Help Center', description: 'Answers on quotes, claims, payments and documents.', icon: HelpCircle },
];

export function ContactPage({ onNavigate }: { onNavigate?: (r: PageRoute) => void }) {
  const pushToast = useUiStore((s) => s.pushToast);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<ContactErrorState | null>(null);
  const [success, setSuccess] = useState<ContactResponse | null>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const formHeadingRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema) as never,
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      subject: 'Policy Query',
      message: '',
      consent: false,
      website: '',
    },
  });

  useEffect(() => {
    if (success) successHeadingRef.current?.focus({ preventScroll: true });
  }, [success]);

  const messageLength = watch('message')?.length ?? 0;

  const onSubmit = async (values: ContactFormValues) => {
    if (submitting) return;
    setSubmitting(true);
    setServerError(null);

    try {
      const result = await withTimeout(
        quickcoverApi.submitContact({
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          mobile: values.mobile.trim(),
          subject: values.subject,
          message: values.message.trim(),
          consent: values.consent,
          website: values.website ?? '',
        }),
        15000,
      );

      if (result.ok && result.data) {
        setSuccess(result.data);
        pushToast('success', `Message received — reference ${result.data.ticketRef}.`);
        reset();
        return;
      }

      if (result.offline) {
        setServerError({
          kind: 'offline',
          title: 'Support service unavailable',
          message:
            'The support service cannot be reached right now. Check your connection and try again. In this demonstration environment the backend API may not be running — your message was not sent.',
        });
      } else if (result.status === 429) {
        const wait = result.retryAfterSeconds;
        setServerError({
          kind: 'rate-limit',
          title: 'Too many messages sent',
          message: wait
            ? `Please wait about ${Math.ceil(wait / 60)} minute(s) before sending another message.`
            : 'Please wait a few minutes before sending another message.',
        });
      } else if (result.status === 400 || result.status === 422) {
        setServerError({
          kind: 'validation',
          title: 'Check your details',
          message: result.error || 'Some details were not accepted. Review the form and try again.',
        });
      } else {
        setServerError({
          kind: 'server',
          title: 'Message could not be sent',
          message:
            result.error ||
            'The support desk is temporarily unavailable. Please try again in a few minutes. Your message was not sent.',
        });
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'TIMEOUT') {
        setServerError({
          kind: 'timeout',
          title: 'Request timed out',
          message:
            'The request took too long and was stopped. Check your connection and try again — you have not been charged or subscribed to anything.',
        });
      } else {
        setServerError({
          kind: 'server',
          title: 'Message could not be sent',
          message: 'Something went wrong while sending your message. Please try again.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const startAnother = () => {
    setSuccess(null);
    setServerError(null);
    window.setTimeout(() => formHeadingRef.current?.focus({ preventScroll: true }), 30);
  };

  return (
    <div className="pb-4">
      <PageHero
        eyebrow="Support"
        title="Contact QuickCover"
        description="Questions about cover, a quote, a renewal, a claim or a partnership? Send a message and the support desk will create a tracked ticket for your query."
        badge="Tracked support ticket"
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Contact' }]}
      />

      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          {/* Contact information + expectations */}
          <div className="space-y-5">
            <BentoCard padding="lg">
              <h2 className="font-display text-lg font-extrabold text-heading">Contact details</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Demonstration contact details are shown below. Verified support channels will replace them before launch.
              </p>
              <ul className="mt-4 space-y-4">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">Email support (placeholder)</p>
                    <a
                      href={`mailto:${SUPPORT_EMAIL}`}
                      className="mt-0.5 inline-flex min-h-9 items-center break-all text-sm font-bold text-heading underline-offset-4 hover:underline"
                    >
                      {SUPPORT_EMAIL}
                    </a>
                    <p className="text-xs leading-relaxed text-body">
                      Use the form for tracked requests. The verified support address will be published before launch.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">Location (placeholder)</p>
                    <p className="mt-0.5 text-sm font-bold text-heading">{SUPPORT_LOCATION}</p>
                    <p className="text-xs leading-relaxed text-body">
                      Registered office address and phone lines will be published once verified.
                    </p>
                  </div>
                </li>
              </ul>
            </BentoCard>

            <BentoCard padding="lg">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-heading">
                <Clock className="h-5 w-5 text-brand-deep" aria-hidden="true" />
                What happens next
              </h2>
              <ol className="mt-4 space-y-3.5">
                {[
                  'You receive a tracked reference beginning with QC- as soon as your message is accepted.',
                  'The support desk reviews your message and routes it to the right team. Grievances are flagged for priority handling.',
                  'Replies go to the email address and mobile number you provide. We never ask for OTPs, passwords or card numbers.',
                ].map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-body">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-primary">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </BentoCard>

            <BentoCard padding="lg">
              <h2 className="font-display text-lg font-extrabold text-heading">Looking for something else?</h2>
              <ul className="mt-3 space-y-1">
                {CONTACT_HELP_LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          if (!onNavigate) return;
                          e.preventDefault();
                          navigateTo(onNavigate, link.href === '#/claims/track' ? 'trackClaim' : link.href === '#/grievance' ? 'grievance' : 'faq');
                        }}
                        className="group flex items-start gap-3 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-background"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-heading">{link.label}</span>
                          <span className="block text-xs leading-relaxed text-body">{link.description}</span>
                        </span>
                        <ArrowRight
                          className="ml-auto mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-heading"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </BentoCard>

            <p className="flex items-start gap-2 rounded-2xl border border-border bg-background px-4 py-3 text-xs leading-relaxed text-muted">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" aria-hidden="true" />
              <span>
                Please do not include OTPs, passwords, full card numbers or detailed medical records in this form. We only
                collect what is needed to respond. Read the{' '}
                <a href="#/privacy" className="font-bold text-heading underline underline-offset-2">
                  privacy policy
                </a>
                .
              </span>
            </p>
          </div>

          {/* Form / confirmation */}
          <BentoCard padding="lg">
            {success ? (
              <div aria-live="polite">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-success/30 bg-success/10 text-success">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2
                  ref={successHeadingRef}
                  tabIndex={-1}
                  className="mt-4 font-display text-2xl font-extrabold tracking-tight text-heading outline-none"
                >
                  Thanks — your message has been recorded
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  Your query has been logged with the support desk and a tracked ticket was created.
                </p>

                <dl className="mt-5 grid gap-3 rounded-2xl border border-primary/40 bg-primary-soft/60 p-4 sm:grid-cols-[auto_1fr] sm:items-center">
                  <dt className="text-xs font-bold uppercase tracking-wider text-brand-deep">Ticket reference</dt>
                  <dd className="font-display text-2xl font-extrabold tracking-tight text-heading">{success.ticketRef}</dd>
                </dl>

                <Alert tone={success.emailStatus === 'SENT' ? 'success' : 'info'} title="Email confirmation" className="mt-4">
                  {emailStatusCopy(success.emailStatus)}
                </Alert>

                <p className="mt-4 text-sm leading-relaxed text-body">
                  Keep your ticket reference for any follow-up. If your query concerns a grievance, you can review the
                  escalation process on the{' '}
                  <a href="#/grievance" className="font-bold text-heading underline underline-offset-2 hover:text-brand-deep">
                    Grievance Redressal
                  </a>{' '}
                  page.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <PrimaryButton onClick={startAnother} rightIcon={<Send className="h-4 w-4" />}>
                    Send another message
                  </PrimaryButton>
                  <a
                    href="#/faq"
                    className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-button border border-border bg-surface px-5 font-display text-sm font-bold text-heading transition-colors hover:border-primary hover:bg-primary-soft"
                  >
                    Visit the Help Center
                  </a>
                </div>
              </div>
            ) : (
              <>
                <h2 ref={formHeadingRef} tabIndex={-1} className="font-display text-2xl font-extrabold tracking-tight text-heading outline-none">
                  Send a message
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-body">
                  All fields are required. Your message is validated on the server before a ticket is created.
                </p>

                {serverError && (
                  <Alert
                    tone={serverError.kind === 'validation' || serverError.kind === 'rate-limit' ? 'warning' : 'danger'}
                    title={serverError.title}
                    className="mt-5"
                  >
                    <p>{serverError.message}</p>
                  </Alert>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput
                      id="contact-fullName"
                      label="Full name"
                      required
                      autoComplete="name"
                      placeholder="e.g. Aarav Sharma"
                      error={errors.fullName?.message}
                      {...register('fullName')}
                    />
                    <EmailInput
                      id="contact-email"
                      label="Email address"
                      required
                      placeholder="you@example.com"
                      error={errors.email?.message}
                      {...register('email')}
                    />
                    <MobileInput
                      id="contact-mobile"
                      label="Mobile number"
                      required
                      value={watch('mobile') ?? ''}
                      error={errors.mobile?.message}
                      {...register('mobile')}
                    />
                    <SelectInput
                      id="contact-subject"
                      label="Subject"
                      required
                      options={CONTACT_SUBJECTS.map((subject) => ({ value: subject, label: subject }))}
                      error={errors.subject?.message}
                      {...register('subject')}
                    />
                  </div>

                  <Textarea
                    id="contact-message"
                    label="Message"
                    required
                    rows={5}
                    placeholder="Tell us what you need help with, including any policy, quote or claim reference."
                    hint={`${messageLength}/2000 characters. Do not include OTPs, passwords, full card numbers or medical records.`}
                    error={errors.message?.message}
                    {...register('message')}
                  />

                  {/* Honeypot: hidden from people and assistive tech, visible to naive bots. */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="contact-website">Leave this field blank</label>
                    <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                  </div>

                  <Checkbox
                    id="contact-consent"
                    label="I agree that QuickCover may contact me about this query using the details provided."
                    error={errors.consent?.message}
                    {...register('consent')}
                  />

                  <FormAlert message={errors.root?.message} />

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <LoadingButton
                      type="submit"
                      loading={submitting}
                      loadingText="Sending message..."
                      rightIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                    >
                      Send message
                    </LoadingButton>
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Spam-protected and rate-limited
                    </span>
                  </div>
                </form>
              </>
            )}
          </BentoCard>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  FAQ page                                                                  */
/* -------------------------------------------------------------------------- */

const FAQ_HELP_CARDS: { href: string; route: PageRoute; title: string; description: string; icon: typeof FileCheck2 }[] = [
  {
    href: '#/claims/track',
    route: 'trackClaim',
    title: 'Track a claim',
    description: 'See the latest backend status, timeline and pending documents for a registered claim.',
    icon: FileCheck2,
  },
  {
    href: '#/contact',
    route: 'contact',
    title: 'Contact support',
    description: 'Send a tracked message to the support desk for quotes, policies, payments or claims.',
    icon: MessageSquare,
  },
  {
    href: '#/grievance',
    route: 'grievance',
    title: 'Grievance redressal',
    description: 'Understand the escalation steps and official channels if something goes wrong.',
    icon: ShieldAlert,
  },
  {
    href: '#/resources/glossary',
    route: 'glossary',
    title: 'Insurance glossary',
    description: 'Plain-language definitions for policy terms such as NCB, IDV, waiting period and deductible.',
    icon: BookOpen,
  },
];

export function FaqPage({ onNavigate }: { onNavigate?: (r: PageRoute) => void }) {
  const items = FAQ_ENTRIES.map((entry) => ({
    id: entry.id,
    q: entry.question,
    a: entry.answer,
    category: entry.category,
  }));

  return (
    <div className="pb-4">
      <PageHero
        eyebrow="Help Center"
        title="Frequently asked questions"
        description="Clear answers about quotes, policies, claims, payments, documents, privacy and calculators. Search by keyword or filter by category."
        badge={`${FAQ_ENTRIES.length} answers`}
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'FAQs' }]}
      />

      <div className="w-full space-y-14 px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-14">
        <section aria-label="Frequently asked questions list" className="w-full">
          <FAQSection
            items={items}
            searchable
            searchPlaceholder="Search questions — e.g. NCB, waiting period, GST, KYC"
            categories={['All', ...FAQ_CATEGORIES]}
            showCategories
            showRelated
            defaultOpenId={FAQ_ENTRIES[0]?.id}
            idPrefix="faq-page"
            emptyTitle="No questions match that search"
            emptyDescription="Try a shorter keyword or choose a different category."
          />
        </section>

        {/* More help */}
        <section aria-labelledby="faq-more-help-heading">
          <SectionHeading
            id="faq-more-help-heading"
            eyebrow="More ways to get help"
            title="Still looking for an answer?"
            description="These tools connect you to the next step — tracking a claim, sending a tracked message or understanding a term."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FAQ_HELP_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <a
                  key={card.href}
                  href={card.href}
                  onClick={(e) => {
                    if (!onNavigate) return;
                    e.preventDefault();
                    navigateTo(onNavigate, card.route);
                  }}
                  className="bento-card bento-card-interactive group flex h-full flex-col p-5"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-brand-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-4 font-display text-base font-extrabold text-heading">{card.title}</span>
                  <span className="mt-1.5 flex-1 text-sm leading-relaxed text-body">{card.description}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-heading">
                    Open
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <CTASection
          eyebrow="Need a person?"
          title="Ask the support desk directly"
          description="Send your question with any relevant policy or claim reference. You will get a tracked ticket reference straight away."
          primaryAction={{ label: 'Contact support', onClick: () => navigateTo(onNavigate, 'contact') }}
          secondaryAction={{ label: 'Go to Grievance Redressal', onClick: () => navigateTo(onNavigate, 'grievance') }}
          tone="dark"
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Grievance redressal page                                                  */
/* -------------------------------------------------------------------------- */

const GRIEVANCE_SUBMIT_STEPS = [
  'Use the Contact form and choose Subject: Grievance. You will receive a tracked ticket reference beginning with QC- on screen.',
  'Include your policy or claim reference, the insurer or product name, what happened, the dates involved and the outcome you are seeking.',
  'Attach or describe the relevant evidence (letters, emails, claim reference, payment receipts). Share copies only — keep originals safe.',
  'Keep the ticket reference. If the issue concerns the insurer’s decision or service, you can escalate to the insurer’s Grievance Redressal Officer and then to the official channels below.',
];

export function GrievancePage({ onNavigate }: { onNavigate?: (r: PageRoute) => void }) {
  return (
    <div className="pb-4">
      <PageHero
        eyebrow="Consumer protection"
        title="Grievance redressal"
        description="If something has gone wrong with a quote, policy service or claim, here is how to raise it, how escalation works and where to go if you remain dissatisfied."
        badge="Escalation framework"
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Grievance Redressal' }]}
      >
        <div className="flex flex-wrap gap-3">
          <PrimaryButton onClick={() => navigateTo(onNavigate, 'contact')} rightIcon={<ArrowRight className="h-4 w-4" />}>
            Raise a grievance
          </PrimaryButton>
          <OutlineButton onClick={() => navigateTo(onNavigate, 'faq')}>Read the FAQs</OutlineButton>
        </div>
      </PageHero>

      <div className="w-full space-y-16 px-4 py-12 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-16">
        {/* 1. Submission instructions */}
        <section aria-labelledby="grievance-submit-heading" className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <SectionHeading
              id="grievance-submit-heading"
              eyebrow="Step one"
              title="How to submit a grievance"
              description="A clear, complete complaint is easier to resolve. Follow these steps so your concern reaches the right team with the context it needs."
            />
            <ol className="mt-6 space-y-4">
              {GRIEVANCE_SUBMIT_STEPS.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-body sm:text-base">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy font-display text-xs font-extrabold text-primary">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <PrimaryButton onClick={() => navigateTo(onNavigate, 'contact')} rightIcon={<ArrowRight className="h-4 w-4" />}>
                Open the contact form
              </PrimaryButton>
              <OutlineButton onClick={() => navigateTo(onNavigate, 'trackClaim')}>Track an existing claim</OutlineButton>
            </div>
          </div>

          <BentoCard padding="lg" className="border-primary/40 bg-primary-soft/50">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-heading">
              <ShieldAlert className="h-5 w-5 text-brand-deep" aria-hidden="true" />
              Before you submit
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-body">
              {[
                'Raise the issue with the insurer first where it concerns a claim decision, policy issuance, endorsement or renewal — most concerns are resolved fastest by the insurer’s own grievance team.',
                'Never share OTPs, passwords, full card numbers or your Aadhaar number in a grievance. Mask identifiers where possible.',
                'Keep copies of every letter, email and ticket reference. Grievance records help track accountability.',
                'Be factual and specific: dates, amounts, policy numbers and what resolution you expect.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </BentoCard>
        </section>

        {/* 2. Escalation process */}
        <section aria-labelledby="grievance-escalation-heading">
          <SectionHeading
            id="grievance-escalation-heading"
            eyebrow="Escalation process"
            title="How a grievance escalates"
            description="Escalation follows a defined path: first the support desk, then the insurer’s Grievance Redressal Officer, and finally the official IRDAI and Insurance Ombudsman channels."
          />

          <ol className="mt-6 grid gap-5 lg:grid-cols-3">
            {/* Level 1 */}
            <li className="flex h-full flex-col rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/50 bg-primary-soft px-3 py-1 text-xs font-extrabold text-brand-deep">
                Level 1
              </span>
              <h3 className="mt-3 font-display text-lg font-extrabold text-heading">QuickCover support desk</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-body">
                Submit your concern through the Contact form with Subject: Grievance. The support desk logs a tracked ticket
                (QC- reference) and reviews the issue with you. You can also email the placeholder support address shown
                below.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Keep the ticket reference for every later step — it shows you have attempted resolution first.
              </p>
              <button
                type="button"
                onClick={() => navigateTo(onNavigate, 'contact')}
                className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-bold text-heading underline underline-offset-4 hover:text-brand-deep"
              >
                Raise with QuickCover
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>

            {/* Level 2 */}
            <li className="flex h-full flex-col rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/50 bg-primary-soft px-3 py-1 text-xs font-extrabold text-brand-deep">
                Level 2
              </span>
              <h3 className="mt-3 font-display text-lg font-extrabold text-heading">Insurer’s Grievance Redressal Officer</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-body">
                Every authorised insurer must designate a Grievance Redressal Officer (GRO) and publish the contact details in
                the policy document and on its website. Escalate in writing with your policy number, claim reference (if
                any), the steps already taken and the QuickCover ticket reference.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Insurers are required to operate grievance redressal mechanisms under IRDAI regulations. Use the GRO details
                printed in your policy schedule or on the insurer’s official website — QuickCover does not list insurer GRO
                contacts until insurer partnerships are live.
              </p>
            </li>

            {/* Level 3 */}
            <li className="flex h-full flex-col rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/50 bg-primary-soft px-3 py-1 text-xs font-extrabold text-brand-deep">
                Level 3
              </span>
              <h3 className="mt-3 font-display text-lg font-extrabold text-heading">IRDAI Bima Bharosa & Insurance Ombudsman</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-body">
                If your complaint remains unresolved or you are dissatisfied after the insurer’s response, you can escalate
                through IRDAI’s Bima Bharosa grievance portal or approach the Insurance Ombudsman under the Insurance
                Ombudsman Rules, 2021. Jurisdiction and monetary limits apply as prescribed.
              </p>
              <div className="mt-3 flex flex-col gap-1.5">
                <a
                  href="https://bimabharosa.irdai.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-heading underline underline-offset-4 hover:text-brand-deep"
                >
                  Bima Bharosa portal (IRDAI)
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="https://www.cioins.co.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-heading underline underline-offset-4 hover:text-brand-deep"
                >
                  Insurance Ombudsman (CIO Ins)
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </li>
          </ol>
        </section>

        {/* 3. Authorised contact details */}
        <section aria-labelledby="grievance-contacts-heading">
          <SectionHeading
            id="grievance-contacts-heading"
            eyebrow="Authorised contact details"
            title="Who to contact"
            description="Only verified details are published. Placeholders are clearly marked and no registration numbers or officer identities are invented."
          />
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            <BentoCard padding="lg">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-display text-base font-extrabold text-heading">QuickCover support desk</h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">Demonstration details</p>
              <dl className="mt-3 space-y-2 text-sm text-body">
                <div>
                  <dt className="inline font-semibold text-heading">Email: </dt>
                  <dd className="inline break-all">
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="underline underline-offset-2">
                      {SUPPORT_EMAIL}
                    </a>{' '}
                    (placeholder)
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-heading">Location: </dt>
                  <dd className="inline">{SUPPORT_LOCATION} (placeholder)</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-heading">Recommended route: </dt>
                  <dd className="inline">Contact form with Subject: Grievance</dd>
                </div>
              </dl>
            </BentoCard>

            <BentoCard padding="lg">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                <Scale className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-display text-base font-extrabold text-heading">QuickCover Grievance Redressal Officer</h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">To be published</p>
              <p className="mt-3 text-sm leading-relaxed text-body">
                The name, email address and phone number of QuickCover’s designated Grievance Redressal Officer will be
                published here once the officer is appointed and the operating entity’s details are verified.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Until then, grievances submitted through the Contact form are logged as tracked tickets for review.
              </p>
            </BentoCard>

            <BentoCard padding="lg">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-display text-base font-extrabold text-heading">Your insurer’s GRO</h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">In your policy documents</p>
              <p className="mt-3 text-sm leading-relaxed text-body">
                The authorised insurer’s Grievance Redressal Officer details — name, address, email and phone — are printed in
                your policy document and listed on the insurer’s official website. Use those details when escalating a claim
                or policy decision.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                No insurer relationships are live in this demonstration build, so no insurer contacts are listed here.
              </p>
            </BentoCard>
          </div>
        </section>

        {/* 4. Regulatory information */}
        <section aria-labelledby="grievance-regulatory-heading">
          <BentoCard padding="lg" className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-deep">Regulatory information</p>
              <h2 id="grievance-regulatory-heading" className="mt-1 font-display text-2xl font-extrabold text-heading">
                Where regulation fits in
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-body">
                <p>
                  The Insurance Regulatory and Development Authority of India (IRDAI) regulates insurers, intermediaries and
                  policyholder protection. Insurers and regulated entities must maintain grievance redressal mechanisms and
                  respond to complaints within applicable timelines.
                </p>
                <p>
                  The Insurance Ombudsman scheme, under the Insurance Ombudsman Rules, 2021, provides a free alternative
                  dispute resolution mechanism for grievances against insurers and intermediaries within prescribed
                  territorial jurisdiction and monetary limits.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-warning/30 bg-warning/5 p-5 text-sm leading-relaxed text-body">
              <p className="font-display text-sm font-bold text-heading">Important disclosures for this demonstration build</p>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" aria-hidden="true" />
                  <span>
                    QuickCover is currently a demonstration platform. It is not an insurer and does not underwrite policies or
                    decide claims.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" aria-hidden="true" />
                  <span>
                    Corporate identifiers, CIN and applicable IRDAI intermediary or agent registration numbers are not shown
                    because they have not been verified. They must be published here before any commercial launch or
                    solicitation.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" aria-hidden="true" />
                  <span>
                    Nothing on this page is legal advice. Official grievance portals and current regulatory requirements
                    should be checked on the IRDAI and Insurance Ombudsman websites.
                  </span>
                </li>
              </ul>
            </div>
          </BentoCard>
        </section>

        <CTASection
          eyebrow="We want to make it right"
          title="Ready to raise your concern?"
          description="Send a tracked grievance through the Contact form, or review common questions about documents, claims and timelines in the Help Center."
          primaryAction={{ label: 'Raise a grievance', onClick: () => navigateTo(onNavigate, 'contact') }}
          secondaryAction={{ label: 'Visit Help Center', onClick: () => navigateTo(onNavigate, 'faq') }}
          tone="dark"
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Legal pages (Privacy / Terms)                                             */
/* -------------------------------------------------------------------------- */

interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed text-body">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-deep" aria-hidden="true" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function LegalPage({
  eyebrow,
  badge,
  title,
  description,
  updated,
  prefix,
  sections,
  onNavigate,
}: {
  eyebrow: string;
  badge: string;
  title: string;
  description: string;
  updated: string;
  prefix: string;
  sections: LegalSection[];
  onNavigate?: (r: PageRoute) => void;
}) {
  return (
    <div className="pb-4">
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        badge={badge}
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: title }]}
      />

      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
          <nav aria-label={`${title} sections`} className="bento-card p-4 lg:sticky lg:top-28">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">On this page</p>
            <ol className="mt-2 space-y-0.5">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => scrollToId(`${prefix}-${section.id}`)}
                    className="flex min-h-10 w-full cursor-pointer items-start gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold leading-snug text-body transition-colors hover:bg-primary-soft hover:text-heading"
                  >
                    <span className="w-4 shrink-0 tabular-nums text-muted">{index + 1}.</span>
                    <span>{section.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-3 border-t border-border px-2.5 pt-3 text-[11px] leading-relaxed text-muted">{updated}</p>
          </nav>

          <div className="space-y-5">
            {sections.map((section) => (
              <article
                key={section.id}
                id={`${prefix}-${section.id}`}
                className="scroll-mt-28 rounded-card border border-border bg-surface p-5 shadow-card sm:p-7"
              >
                <h2 className="font-display text-lg font-extrabold tracking-tight text-heading sm:text-xl">{section.title}</h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-body sm:text-[15px]">{section.content}</div>
              </article>
            ))}

            <div className="flex flex-col gap-3 rounded-card border border-border bg-background p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-heading">Questions about this page?</p>
              <div className="flex flex-wrap gap-2">
                <OutlineButton size="sm" onClick={() => navigateTo(onNavigate, 'contact')}>
                  Contact us
                </OutlineButton>
                <OutlineButton size="sm" onClick={() => navigateTo(onNavigate, 'grievance')}>
                  Grievance redressal
                </OutlineButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'overview',
    title: 'Overview and scope',
    content: (
      <>
        <p>
          QuickCover Insurance (“QuickCover”, “we”, “us”) is a demonstration digital insurance platform. This privacy policy
          explains how we handle personal data when you visit this website, send a message through the contact form or use the
          claim tracking tool.
        </p>
        <p>
          This is a pre-launch draft written with reference to the Digital Personal Data Protection Act, 2023 (DPDP Act) and
          good data-handling practice. It should be reviewed by qualified counsel before commercial launch. Insurer,
          bank or other third-party websites you reach from external links are governed by their own privacy policies.
        </p>
      </>
    ),
  },
  {
    id: 'data-we-collect',
    title: 'Personal data we collect',
    content: (
      <LegalList
        items={[
          <>
            <strong className="font-semibold text-heading">Contact form:</strong> full name, email address, mobile number,
            subject, message, your consent confirmation, a ticket reference and basic technical metadata used for rate
            limiting and spam prevention.
          </>,
          <>
            <strong className="font-semibold text-heading">Claim tracking:</strong> the claim reference number and registered
            mobile number you enter. Both must match the claim record held in our backend to show a result.
          </>,
          <>
            <strong className="font-semibold text-heading">Quotes and calculators:</strong> inputs you type, such as vehicle
            details, age, income, family size or health parameters. Calculator results are computed in your browser; values are
            not sent to the backend unless you explicitly submit a form.
          </>,
          <>
            <strong className="font-semibold text-heading">Browser storage:</strong> policy drafts, local claim drafts, work
            tickets, quote drafts, language and accessibility preferences stored in your browser’s localStorage on your device.
          </>,
          <>
            <strong className="font-semibold text-heading">Technical data:</strong> IP address, request timestamps, browser
            information and error information processed by our servers and infrastructure providers for security, rate
            limiting and troubleshooting when you call a public endpoint.
          </>,
        ]}
      />
    ),
  },
  {
    id: 'how-we-use',
    title: 'How we use personal data',
    content: (
      <>
        <p>We use personal data only for the purposes for which it was provided or as permitted by law, including to:</p>
        <LegalList
          items={[
            'respond to your enquiry, create a tracked support ticket and follow up using the contact details you provide;',
            'verify a claim lookup by matching the claim reference and registered mobile number, and display the latest status recorded in the backend;',
            'prevent spam, abuse and unauthorised access through honeypot fields, server-side validation and rate limiting;',
            'operate, maintain, debug and improve the website and its calculators; and',
            'maintain records required for legal, regulatory and grievance-handling purposes.',
          ]}
        />
        <p>
          We rely on your consent when you submit a form or request a claim lookup, and on legitimate uses permitted under
          applicable law for security, service integrity and legal compliance. We do not sell personal data or use it for
          third-party advertising.
        </p>
      </>
    ),
  },
  {
    id: 'cookies-storage',
    title: 'Cookies and local storage',
    content: (
      <>
        <p>
          This website does not set advertising or cross-site tracking cookies. In this demonstration build, a signed-in
          customer portal session and saved policy, claim, ticket and quote draft data are kept in your browser’s
          localStorage so the demo works without a live account system.
        </p>
        <LegalList
          items={[
            'Clearing your browser storage removes locally saved drafts, preferences and demo state from your device.',
            'Public pages do not set authentication cookies; tokens for protected portals are issued only after a successful login.',
            'No analytics or session-replay tools are configured in this build.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'sharing',
    title: 'Sharing and disclosure',
    content: (
      <>
        <p>We do not sell or rent personal data. We may share it only in limited circumstances:</p>
        <LegalList
          items={[
            'with authorised insurers, intermediaries or service providers where necessary to progress a request you have initiated (once live integrations are in place);',
            'with service providers who process data on our instructions under contract — for example hosting, database and email delivery providers;',
            'with regulators, law-enforcement agencies, courts or other authorities where disclosure is required or permitted by law; and',
            'where necessary to protect the rights, safety and security of our users, the public or QuickCover.',
          ]}
        />
        <p>
          In this demonstration build, contact submissions are stored in the configured backend database, and confirmation
          emails are sent only if an email provider is configured on the server.
        </p>
      </>
    ),
  },
  {
    id: 'security',
    title: 'How we protect data',
    content: (
      <>
        <p>
          We use administrative, technical and physical safeguards appropriate to the sensitivity of the data. Public
          submissions are validated and sanitised on the server, endpoints are rate-limited, honeypot fields deter automated
          spam, and API secrets are kept on the server rather than in frontend code. Payment card numbers are never stored.
        </p>
        <p>
          No method of transmission or storage is completely secure. Please never send OTPs, passwords, full card numbers,
          detailed medical records or identity documents through public forms. If you suspect a security issue, contact the
          support desk without sharing exploitable details publicly.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'Data retention',
    content: (
      <>
        <p>
          We retain personal data only for as long as needed to fulfil the purposes described in this policy, including
          handling your enquiry, maintaining a record of grievances, resolving disputes and meeting legal or regulatory
          requirements.
        </p>
        <p>
          Support tickets are retained for handling and compliance records. Demo state kept in browser localStorage remains
          on your device until you clear it or your browser removes it. Where the law requires longer retention, we keep the
          data for that period and limit its use to those legal purposes.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    content: (
      <>
        <p>Subject to applicable law, including the DPDP Act, you may have the right to:</p>
        <LegalList
          items={[
            'obtain confirmation of whether we process your personal data and access a summary of it;',
            'request correction, completion or updating of inaccurate or incomplete data;',
            'request erasure of personal data that is no longer needed for its purpose;',
            'withdraw your consent at any time, without affecting processing already carried out;',
            'raise a grievance with us regarding the handling of your data; and',
            'nominate another individual to exercise your rights in the event of death or incapacity, as prescribed by law.',
          ]}
        />
        <p>
          To exercise these rights, contact us through the Contact page with the ticket reference for your request. We may
          verify your identity before acting. If you are not satisfied with our response, you may complain to the Data
          Protection Board of India once the mechanism is operational under the DPDP Act.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children’s data',
    content: (
      <p>
        This platform is intended for adults aged 18 and above. We do not knowingly collect personal data from children
        through public forms or claim tracking. If you believe a child has submitted personal data to us, please contact us
        so that we can delete it.
      </p>
    ),
  },
  {
    id: 'changes-contact',
    title: 'Changes and contact',
    content: (
      <>
        <p>
          We may update this policy as the service develops. The revised version will be posted on this page with an updated
          date, and material changes will be highlighted where appropriate.
        </p>
        <p>
          For privacy questions or requests, use the Contact page or email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-bold text-heading underline underline-offset-2">
            {SUPPORT_EMAIL}
          </a>{' '}
          (demonstration placeholder). The name and contact details of the Data Protection Officer and Grievance Redressal
          Officer will be published here once appointed and verified.
        </p>
      </>
    ),
  },
];

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'acceptance',
    title: 'About these terms and acceptance',
    content: (
      <>
        <p>
          These Terms and Conditions (“Terms”) govern your access to and use of the QuickCover Insurance website, tools,
          calculators and content (together, the “Service”). By accessing or using the Service, you agree to these Terms. If
          you do not agree, please do not use the Service.
        </p>
        <p>
          This is a pre-launch demonstration build. Certain features are simulated or local-only and are clearly labelled as
          such. These Terms should be reviewed by qualified counsel before commercial launch.
        </p>
      </>
    ),
  },
  {
    id: 'service',
    title: 'What QuickCover is — and is not',
    content: (
      <>
        <p>
          QuickCover is a digital platform that helps you learn about insurance, explore categories, run indicative premium
          and financial calculators, and find guidance on claims. QuickCover is not an insurer and does not underwrite risk,
          issue policies, decide claims or settle claims.
        </p>
        <LegalList
          items={[
            'No content on the Service is an offer of insurance or a binding commitment to provide cover.',
            'A contract of insurance arises only between you and an authorised insurer under the policy issued by that insurer.',
            'Regulatory registrations and corporate identifiers applicable to QuickCover will be published after verification and before any commercial solicitation.',
            'In this demonstration build, no insurer partnerships are live and no policies are issued through the Service.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'estimates',
    title: 'Quotes, calculators and estimates',
    content: (
      <>
        <p>
          Premium estimates, coverage illustrations and calculator results are indicative and provided for education and
          planning. They use simplified assumptions disclosed alongside each tool — including sample base rates and an assumed
          18% GST for motor illustrations — and do not reflect live insurer pricing or underwriting decisions.
        </p>
        <LegalList
          items={[
            'Actual premiums, sums insured, add-on eligibility and acceptance are determined solely by the authorised insurer after underwriting and medical or vehicle inspection where applicable.',
            'Tax calculators reflect stated assumptions (such as the new regime for a specified financial year) and are not tax advice; verify with a qualified tax adviser and the Income Tax Department.',
            'Loan, investment, savings and retirement projections are mathematical illustrations, not forecasts or guarantees of returns.',
            'Always read the policy wording, schedule, exclusions and waiting periods issued by the insurer before buying cover.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    content: (
      <>
        <p>You agree to use the Service lawfully and responsibly. You must not:</p>
        <LegalList
          items={[
            'submit false, misleading or another person’s information, or attempt to access another customer’s claim or data;',
            'use the Service if you are under 18 years of age;',
            'probe, scan, attack, overload or bypass security or rate-limiting measures, or scrape content at scale;',
            'submit malicious code or use automated means to send spam through public forms; or',
            'send OTPs, passwords, full card numbers, Aadhaar numbers or detailed medical records through public forms.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'submissions',
    title: 'Your submissions and consent',
    content: (
      <>
        <p>
          When you submit the contact form, you confirm that the details are accurate and current, and you consent to us
          storing and processing them to respond to your request. Valid submissions create a tracked support ticket with a
          reference beginning with QC-.
        </p>
        <p>
          Email confirmations are sent only when an email provider is configured on the server. We may decline or close
          submissions that are abusive, duplicative, spam or unlawful. Our handling of personal data is described in the
          Privacy Policy.
        </p>
      </>
    ),
  },
  {
    id: 'claims',
    title: 'Claims guidance and tracking',
    content: (
      <>
        <p>
          The Claims section explains typical steps, documents and conditions for common claim types. These explanations are
          general guidance only. The requirements, timelines and decisions for any claim are set by the insurer, the policy
          wording and applicable law. QuickCover does not guarantee that a claim will be approved, paid or settled within any
          period.
        </p>
        <p>
          Claim tracking returns the status recorded in our backend for the matching claim reference and registered mobile
          number. For privacy, the same “not found” message is shown whether the reference is unknown or the mobile number
          does not match. Information shown is only as current as the records supplied to the backend and may not reflect
          developments not yet recorded by the insurer.
        </p>
      </>
    ),
  },
  {
    id: 'third-parties',
    title: 'Third-party services and links',
    content: (
      <>
        <p>
          The Service may link to external websites and official portals such as IRDAI, Bima Bharosa, the Insurance Ombudsman
          or social platforms. We do not control third-party websites and are not responsible for their content, availability
          or privacy practices. Links are provided for convenience and do not imply endorsement.
        </p>
        <p>
          Social media links in the footer currently point to platform home pages because official QuickCover profiles are not
          yet configured.
        </p>
      </>
    ),
  },
  {
    id: 'ip',
    title: 'Intellectual property',
    content: (
      <p>
        The design, text, calculators, illustrations, code and other content of the Service are owned by or licensed to
        QuickCover and are protected by applicable intellectual property laws. You may view, use and print pages for your
        personal, non-commercial use. You may not republish, resell, modify, distribute or commercially exploit the content
        without prior written permission. Third-party names and marks belong to their respective owners.
      </p>
    ),
  },
  {
    id: 'disclaimers',
    title: 'Disclaimers and limitation of liability',
    content: (
      <>
        <p>
          To the maximum extent permitted by applicable law, the Service and its content are provided on an “as is” and “as
          available” basis without warranties of any kind, whether express or implied, including accuracy, completeness,
          fitness for a particular purpose or uninterrupted availability.
        </p>
        <p>
          To the maximum extent permitted by law, QuickCover will not be liable for any indirect, incidental, special,
          consequential or punitive loss, or for decisions made in reliance on indicative estimates, calculators or general
          guidance. Nothing in these Terms excludes or limits liability that cannot be excluded or limited under applicable
          law, including any rights you have as a policyholder under insurance law or consumer protection law.
        </p>
      </>
    ),
  },
  {
    id: 'law',
    title: 'Governing law and disputes',
    content: (
      <p>
        These Terms are governed by the laws of India. Subject to applicable law, courts at Bengaluru, Karnataka shall have
        exclusive jurisdiction, subject to confirmation of the registered office before launch. If you have a concern about
        the Service, please raise it first through the Contact page or the Grievance Redressal process so that we can try to
        resolve it.
      </p>
    ),
  },
  {
    id: 'changes-contact',
    title: 'Changes and contact',
    content: (
      <>
        <p>
          We may update these Terms from time to time. The revised Terms will be posted on this page with an updated date,
          and continued use of the Service after changes take effect constitutes acceptance.
        </p>
        <p>
          For questions about these Terms, contact us through the Contact page or email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-bold text-heading underline underline-offset-2">
            {SUPPORT_EMAIL}
          </a>{' '}
          (demonstration placeholder). QuickCover is a demonstration platform; no IRDAI registration numbers, corporate
          identification numbers or insurer partnerships are displayed until verified.
        </p>
      </>
    ),
  },
];

export function PrivacyPage({ onNavigate }: { onNavigate?: (r: PageRoute) => void }) {
  return (
    <LegalPage
      eyebrow="Legal"
      badge="Data protection"
      title="Privacy policy"
      description="How QuickCover collects, uses, shares, protects and retains personal data — and the choices and rights available to you."
      updated="Last updated: December 2026 · Pre-launch draft"
      prefix="privacy"
      sections={PRIVACY_SECTIONS}
      onNavigate={onNavigate}
    />
  );
}

export function TermsPage({ onNavigate }: { onNavigate?: (r: PageRoute) => void }) {
  return (
    <LegalPage
      eyebrow="Legal"
      badge="Platform terms"
      title="Terms & conditions"
      description="The rules for using the QuickCover website and tools, and important disclosures about estimates, claims guidance and regulatory status."
      updated="Last updated: December 2026 · Pre-launch draft"
      prefix="terms"
      sections={TERMS_SECTIONS}
      onNavigate={onNavigate}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Not found page                                                            */
/* -------------------------------------------------------------------------- */

const NOT_FOUND_LINKS: { href: string; route: PageRoute; label: string; description: string; icon: typeof HomeIcon }[] = [
  { href: '#/', route: 'home', label: 'Home', description: 'Back to the start and the Quick Quote Studio.', icon: HomeIcon },
  { href: '#/insurance', route: 'insurance', label: 'Explore insurance', description: 'All seven categories and coverage explanations.', icon: ShieldCheck },
  { href: '#/claims', route: 'claims', label: 'Claims assistance', description: 'Claim types, first steps and document checklists.', icon: FileCheck2 },
  { href: '#/claims/track', route: 'trackClaim', label: 'Track a claim', description: 'Check a registered claim’s latest status.', icon: Search },
  { href: '#/calculators', route: 'calculators', label: 'Calculators', description: 'Premium, loan, tax and savings tools.', icon: Calculator },
  { href: '#/resources', route: 'resources', label: 'Guides & resources', description: 'Plain-language insurance explainers.', icon: BookOpen },
  { href: '#/faq', route: 'faq', label: 'Help Center', description: 'Answers to common insurance questions.', icon: HelpCircle },
  { href: '#/contact', route: 'contact', label: 'Contact support', description: 'Send a tracked message to the support desk.', icon: MessageSquare },
];

export function NotFoundPage({
  onNavigate,
  onGoHome,
}: {
  onNavigate?: (r: PageRoute) => void;
  onGoHome?: () => void;
}) {
  const goHome = () => {
    if (onGoHome) onGoHome();
    else navigateTo(onNavigate, 'home');
  };

  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dot-grid opacity-50" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="relative w-full px-4 py-12 text-center sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-16">
        <svg
          viewBox="0 0 360 240"
          role="img"
          aria-label="Illustration of a terracotta and evergreen shield displaying 404, with a magnifying glass"
          className="mx-auto h-auto w-full max-w-sm sm:max-w-md"
        >
          <defs>
            <linearGradient id="qc404shield" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ee9862" />
              <stop offset="100%" stopColor="#da6119" />
            </linearGradient>
            <linearGradient id="qc404navy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0c3825" />
              <stop offset="100%" stopColor="#072b1c" />
            </linearGradient>
          </defs>

          <ellipse cx="180" cy="214" rx="118" ry="13" fill="#072b1c" opacity="0.10" />
          <circle cx="300" cy="50" r="20" fill="#aa5b28" opacity="0.2" />
          <circle cx="50" cy="170" r="11" fill="#da6119" opacity="0.32" />
          <circle cx="72" cy="54" r="5" fill="#072b1c" opacity="0.16" />
          <path d="M312 150 l6 12 12 6 -12 6 -6 12 -6 -12 -12 -6 12 -6 z" fill="#da6119" opacity="0.65" />

          <g className="qc-float">
            <path
              d="M180 24 L262 53 V118 C262 166 226 198 180 214 C134 198 98 166 98 118 V53 Z"
              fill="url(#qc404shield)"
              stroke="#072b1c"
              strokeWidth="4"
            />
            <path
              d="M180 45 L242 67 V118 C242 155 214 181 180 194 C146 181 118 155 118 118 V67 Z"
              fill="url(#qc404navy)"
            />
            <text
              x="180"
              y="141"
              textAnchor="middle"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              fontSize="56"
              fontWeight="800"
              fill="#da6119"
            >
              404
            </text>
            <path d="M148 158 H212" stroke="#aa5b28" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" opacity="0.7" />
          </g>

          <g transform="translate(272 152)">
            <circle cx="0" cy="0" r="31" fill="#FFFFFF" stroke="#072b1c" strokeWidth="4" />
            <circle cx="0" cy="0" r="19" fill="#fdf2ec" />
            <text
              x="0"
              y="7.5"
              textAnchor="middle"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              fontSize="22"
              fontWeight="800"
              fill="#072b1c"
            >
              ?
            </text>
            <path d="M22 22 L45 45" stroke="#072b1c" strokeWidth="8" strokeLinecap="round" />
            <path d="M22 22 L45 45" stroke="#da6119" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>

        <p className="mt-2 text-xs font-bold uppercase tracking-wider text-brand-deep">Error 404 · Lost in the fine print</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-heading sm:text-5xl">Page not found</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-body sm:text-base">
          The page you were looking for does not exist, has moved, or the link may be mistyped. Pick up where you left off
          with one of these helpful destinations.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton onClick={goHome} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Return to Home
          </PrimaryButton>
          <a
            href="#/insurance"
            onClick={(e) => {
              if (!onNavigate) return;
              e.preventDefault();
              navigateTo(onNavigate, 'insurance');
            }}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-button border border-border bg-surface px-5 font-display text-sm font-bold text-heading transition-colors hover:border-primary hover:bg-primary-soft"
          >
            Explore insurance
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <section aria-labelledby="not-found-links-heading" className="mt-12 text-left">
          <h2 id="not-found-links-heading" className="text-center font-display text-lg font-extrabold text-heading">
            Helpful links
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {NOT_FOUND_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    if (!onNavigate) return;
                    e.preventDefault();
                    navigateTo(onNavigate, link.route);
                  }}
                  className="bento-card bento-card-interactive group flex h-full flex-col p-4"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-3 font-display text-sm font-extrabold text-heading">{link.label}</span>
                  <span className="mt-1 flex-1 text-xs leading-relaxed text-body">{link.description}</span>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-heading">
                    Open
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
