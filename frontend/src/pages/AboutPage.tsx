import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Handshake,
  HeartHandshake,
  Layers,
  Mail,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { PageHero } from '../components/PageHeader';
import {
  BentoCard,
  CTASection,
  FeatureCard,
  OutlineButton,
  PrimaryButton,
  SectionHeading,
} from '../components/ui';
import type { PageRoute } from '../components/AppShell';
import { SUPPORT_EMAIL, SUPPORT_LOCATION } from '../components/AppShell';
import {
  CRITICAL_DISTINCTION,
  DEPARTMENTS,
  FREE_LOOK_DISCLOSURE,
  OPERATING_MODELS,
  REGULATOR_RESOURCES,
  SEGREGATION_OF_DUTIES,
} from '../data/blueprintData';

type FocusSection = 'careers' | 'partners';

const ABOUT_SECTION_IDS: Record<FocusSection, string> = {
  careers: 'about-careers',
  partners: 'about-partners',
};

function readFocusFromHash(): FocusSection | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#/, '');
  const queryIndex = raw.indexOf('?');
  if (queryIndex === -1) return null;
  const params = new URLSearchParams(raw.slice(queryIndex + 1));
  const focus = params.get('focus');
  return focus === 'careers' || focus === 'partners' ? focus : null;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

const MISSION_POINTS = [
  {
    icon: Target,
    title: 'Our mission',
    description:
      'Make insurance easier to understand, easier to compare and easier to manage — so more families and businesses can make confident protection decisions without wading through jargon.',
  },
  {
    icon: Compass,
    title: 'Our vision',
    description:
      'A digital insurance experience where coverage, exclusions, waiting periods and claim steps are clear before you buy, and where support is available when you need it most.',
  },
];

const CUSTOMER_FIRST_PRINCIPLES = [
  {
    icon: HeartHandshake,
    title: 'Plain language first',
    description:
      'We explain coverage, exclusions and conditions in everyday language, and clearly label every estimate as indicative until an authorised insurer confirms it.',
  },
  {
    icon: Scale,
    title: 'No hidden incentives',
    description:
      'We do not rank products by commission or use pressure tactics. Comparisons show factual coverage differences so you can decide what suits you.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest about limits',
    description:
      'We never promise claim approval, guaranteed settlement or “unlimited” cover. Final terms always rest with the policy wording issued by the insurer.',
  },
  {
    icon: Users,
    title: 'Support at every stage',
    description:
      'From choosing a sum insured to tracking a claim, our help centre, calculators and support desk are built to answer the next question.',
  },
];

const OPERATING_MODEL = [
  {
    icon: Sparkles,
    title: '1. Understand what matters',
    description:
      'You tell us what you want to protect — a car, your health, a family trip, a home or a business — and we explain the relevant cover in plain language.',
  },
  {
    icon: Layers,
    title: '2. Compare and estimate',
    description:
      'Our calculators and premium estimators give indicative numbers using transparent assumptions, so you can weigh sums insured, add-ons, deductibles and budgets.',
  },
  {
    icon: FileCheck2,
    title: '3. Proposal with an authorised insurer',
    description:
      'When you are ready to proceed, the proposal, underwriting, payment and policy issuance are completed by the authorised insurer. QuickCover does not underwrite or issue policies.',
  },
  {
    icon: Handshake,
    title: '4. Stay supported after purchase',
    description:
      'Policy servicing, renewals and claims are handled by the insurer or its authorised service partners. QuickCover helps you understand steps, documents and status along the way.',
  },
];

const TEAM_FUNCTIONS = [
  {
    icon: Compass,
    title: 'Product & design',
    description: 'Turns complex policy wording into clear journeys, comparisons and calculators.',
  },
  {
    icon: Layers,
    title: 'Engineering',
    description: 'Builds the secure, accessible and fast platform behind quotes, claims and learning resources.',
  },
  {
    icon: FileCheck2,
    title: 'Insurance operations',
    description: 'Works with authorised insurers and intermediaries on products, documents and service processes.',
  },
  {
    icon: HeartHandshake,
    title: 'Customer support',
    description: 'Helps customers understand coverage, navigate claims and resolve concerns through tracked tickets.',
  },
  {
    icon: Scale,
    title: 'Compliance & governance',
    description: 'Reviews disclosures, grievance handling, data protection and fair-treatment practices.',
  },
];

const PARTNER_TYPES = [
  {
    icon: Building2,
    title: 'Insurers',
    description: 'General, health, life and specialist insurers who want a clear, customer-friendly digital distribution experience.',
  },
  {
    icon: HeartHandshake,
    title: 'Service providers',
    description: 'TPAs, assistance companies, surveyors and repair or healthcare networks that improve the customer claims journey.',
  },
  {
    icon: Layers,
    title: 'Technology partners',
    description: 'Platforms and data providers that help deliver secure KYC, payments, policy issuance or document exchange.',
  },
];

export function AboutPage({ onNavigate }: { onNavigate: (r: PageRoute) => void }) {
  const [focus, setFocus] = useState<FocusSection | null>(() => readFocusFromHash());
  const [highlight, setHighlight] = useState<FocusSection | null>(null);
  const highlightTimer = useRef<number | null>(null);

  useEffect(() => {
    const onHash = () => setFocus(readFocusFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!focus) return;
    const targetId = ABOUT_SECTION_IDS[focus];
    setHighlight(focus);

    const scrollTimer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 80);

    if (highlightTimer.current) window.clearTimeout(highlightTimer.current);
    highlightTimer.current = window.setTimeout(() => setHighlight(null), 3200);

    return () => window.clearTimeout(scrollTimer);
  }, [focus]);

  useEffect(() => {
    return () => {
      if (highlightTimer.current) window.clearTimeout(highlightTimer.current);
    };
  }, []);

  const sectionRing = (section: FocusSection) =>
    highlight === section ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : '';

  return (
    <div className="pb-4">
      <PageHero
        eyebrow="About QuickCover"
        title="Insurance should be easier to understand"
        description="QuickCover is a digital insurance platform built around clear information, transparent tools and practical support — so you can protect what matters with confidence."
        badge="Demonstration platform · Pre-launch"
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'About' }]}
      >
        <div className="flex flex-wrap gap-3">
          <PrimaryButton onClick={() => onNavigate('contact')} rightIcon={<ArrowRight className="h-4 w-4" />}>
            Contact us
          </PrimaryButton>
          <OutlineButton onClick={() => onNavigate('insurance')}>Explore insurance</OutlineButton>
        </div>
      </PageHero>

      <div className="w-full space-y-16 px-4 py-12 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-16">
        {/* Intro / status disclosure */}
        <section aria-labelledby="about-intro-heading" className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div>
            <SectionHeading
              id="about-intro-heading"
              eyebrow="Who we are"
              title="A clearer front door to insurance"
              description="QuickCover brings insurance categories, calculators, guides and claims guidance into one calm, accessible experience. We are building the platform in the open, step by step, with honesty about what is live today and what comes next."
            />
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-body sm:text-base">
              <p>
                Buying insurance in India often means decoding dense policy documents, comparing incompatible quotes and
                discovering exclusions only at claim time. QuickCover exists to change that experience: explain cover
                clearly first, give you tools to estimate and compare, and guide you through the authorised insurer’s
                process when you are ready.
              </p>
              <p>
                This website is currently a <strong className="font-semibold text-heading">demonstration build</strong>. It
                shows how the complete public experience will work. Live insurer integrations, verified corporate and
                regulatory registrations, and production support channels are being finalised before commercial launch.
              </p>
            </div>
          </div>

          <BentoCard padding="lg" className="border-primary/40 bg-primary-soft/50">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/60 bg-surface text-brand-deep">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-lg font-extrabold text-heading">What QuickCover is — and is not</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-body">
              {[
                'A digital platform to explore insurance categories, learn how cover works and run planning calculators.',
                'A claims guidance and tracking front door that helps you understand documents, stages and next steps.',
                'Not an insurer: underwriting, policy issuance, claim approval and settlement are done by authorised insurers.',
                'Not a substitute for policy wording: always read the policy schedule, terms and exclusions issued by the insurer.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </BentoCard>
        </section>

        {/* Mission & vision */}
        <section aria-labelledby="about-mission-heading">
          <SectionHeading
            id="about-mission-heading"
            eyebrow="Purpose"
            title="Why we are building QuickCover"
            description="Two ideas guide every page, calculator and conversation."
          />
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {MISSION_POINTS.map((point) => (
              <BentoCard key={point.title} padding="lg" className="flex items-start gap-4">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-brand-deep">
                  <point.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-extrabold text-heading">{point.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-body sm:text-base">{point.description}</p>
                </div>
              </BentoCard>
            ))}
          </div>
        </section>

        {/* Customer-first approach */}
        <section aria-labelledby="about-customer-heading">
          <SectionHeading
            id="about-customer-heading"
            eyebrow="Customer-first approach"
            title="How we put customers at the centre"
            description="These principles shape what we publish, what we measure and how we handle the hard moments."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CUSTOMER_FIRST_PRINCIPLES.map((principle) => (
              <FeatureCard key={principle.title} icon={principle.icon} title={principle.title} description={principle.description} />
            ))}
          </div>
        </section>

        {/* Operating model */}
        <section aria-labelledby="about-operating-heading">
          <SectionHeading
            id="about-operating-heading"
            eyebrow="Operating model"
            title="How QuickCover works with authorised insurers"
            description="Our role is to make the journey clear; regulated insurance decisions stay with licensed insurers and intermediaries."
          />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {OPERATING_MODEL.map((step) => (
              <BentoCard key={step.title} padding="md" className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-heading">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-body">{step.description}</p>
                </div>
              </BentoCard>
            ))}
          </div>
          <p className="mt-4 rounded-2xl border border-border bg-background px-4 py-3 text-xs leading-relaxed text-muted">
            Regulatory disclosure: QuickCover is a demonstration platform and is not currently acting as an insurer,
            corporate agent or insurance intermediary. Applicable intermediary and insurer registration details will be
            published here after verification, before any commercial solicitation begins.
          </p>

          <BentoCard padding="lg" className="mt-6 space-y-4">
            <h3 className="font-display text-lg font-extrabold text-heading">Indian insurance operating models &amp; boundaries</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b border-border text-muted">
                  <tr>
                    <th className="py-2.5 pr-4">Model</th>
                    <th className="py-2.5 px-4">Role</th>
                    <th className="py-2.5 pl-4">Important boundary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {OPERATING_MODELS.map((m) => (
                    <tr key={m.model}>
                      <td className="py-2.5 pr-4 font-bold text-heading whitespace-nowrap">{m.model}</td>
                      <td className="py-2.5 px-4 text-body">{m.role}</td>
                      <td className="py-2.5 pl-4 text-muted">{m.boundary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-2xl border border-primary/50 bg-primary-soft/60 p-4 text-xs leading-relaxed text-heading">
              <strong className="font-bold">Critical distinction: </strong>
              {CRITICAL_DISTINCTION}
            </div>
            <p className="text-xs leading-relaxed text-muted">
              <strong className="text-heading">Free-look note: </strong>
              {FREE_LOOK_DISCLOSURE}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs">
              {REGULATOR_RESOURCES.map((res) => (
                <a
                  key={res.url}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 font-semibold text-heading transition-colors hover:border-primary hover:bg-primary-soft"
                >
                  {res.label}
                </a>
              ))}
            </div>
          </BentoCard>
        </section>

        {/* Team */}
        <section aria-labelledby="about-team-heading">
          <SectionHeading
            id="about-team-heading"
            eyebrow="Team"
            title="How the team is organised"
            description="QuickCover is built by a cross-functional team spanning product, engineering, insurance operations, support and compliance. We publish named leadership profiles and verified corporate details only after formal verification."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM_FUNCTIONS.map((fn) => (
              <BentoCard key={fn.title} padding="md" className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                  <fn.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-heading">{fn.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-body">{fn.description}</p>
                </div>
              </BentoCard>
            ))}
            <BentoCard padding="md" className="border-dashed bg-background">
              <h3 className="font-display text-base font-bold text-heading">Joining the team</h3>
              <p className="mt-1 text-sm leading-relaxed text-body">
                We list verified openings only when hiring is active. Until then, you can register interest by email — see
                Careers below.
              </p>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=Careers%20enquiry`}
                className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-heading underline underline-offset-4 hover:text-brand-deep"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email the team
              </a>
            </BentoCard>
          </div>
          <BentoCard padding="lg" className="mt-6 space-y-3">
            <h3 className="font-display text-base font-extrabold text-heading">Target departments &amp; segregation of duties</h3>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {DEPARTMENTS.map((d) => (
                <div key={d.department} className="rounded-xl border border-border bg-background p-3">
                  <p className="font-bold text-heading">{d.department}</p>
                  <p className="mt-0.5 text-muted">{d.responsibilities}</p>
                </div>
              ))}
            </div>
            <p className="rounded-xl border border-border bg-background px-4 py-3 text-xs leading-relaxed text-body">
              <strong className="text-heading">Segregation of duties: </strong>
              {SEGREGATION_OF_DUTIES}
            </p>
          </BentoCard>
        </section>

        {/* Careers */}
        <section
          id={ABOUT_SECTION_IDS.careers}
          aria-labelledby="about-careers-heading"
          className={`scroll-mt-28 rounded-card-lg border border-border bg-surface p-6 shadow-card transition-shadow sm:p-8 lg:p-10 ${sectionRing('careers')}`}
        >
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deep">
                <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
                Careers
              </p>
              <h2 id="about-careers-heading" className="mt-1.5 font-display text-2xl font-extrabold text-heading sm:text-3xl">
                Build a clearer insurance experience with us
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-body sm:text-base">
                We are interested in people who care about clarity, customer outcomes and thoughtful digital products —
                across product, design, engineering, insurance operations, support and compliance.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <PrimaryButton
                  onClick={() => {
                    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=Careers%20enquiry`;
                  }}
                  leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                >
                  Email a careers enquiry
                </PrimaryButton>
                <OutlineButton onClick={() => onNavigate('contact')}>Use the contact form</OutlineButton>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-background p-5 text-sm leading-relaxed text-body">
              <h3 className="font-display text-sm font-bold text-heading">Current openings</h3>
              <p className="mt-2">
                No verified open roles are listed at this time. We do not publish speculative job listings or invented team
                profiles. When hiring opens, verified roles will appear here with a clear application process.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-muted">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-deep" aria-hidden="true" />
                  Register interest with a short note about the function you are interested in.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-deep" aria-hidden="true" />
                  We only contact candidates about verified roles.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Partners */}
        <section
          id={ABOUT_SECTION_IDS.partners}
          aria-labelledby="about-partners-heading"
          className={`scroll-mt-28 rounded-card-lg border border-border bg-surface p-6 shadow-card transition-shadow sm:p-8 lg:p-10 ${sectionRing('partners')}`}
        >
          <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deep">
                <Handshake className="h-4 w-4" aria-hidden="true" />
                Partners
              </p>
              <h2 id="about-partners-heading" className="mt-1.5 font-display text-2xl font-extrabold text-heading sm:text-3xl">
                Work with QuickCover
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-body sm:text-base">
                We are open to conversations with authorised insurers, licensed intermediaries, claims service providers and
                technology platforms that share our focus on transparent customer experiences.
              </p>
              <p className="mt-3 rounded-2xl border border-warning/30 bg-warning/5 px-4 py-3 text-xs leading-relaxed text-body">
                No insurer or service-provider partnerships are live in this demonstration build, and no partner names are
                displayed until agreements and regulatory checks are complete.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <PrimaryButton
                  onClick={() => {
                    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=Partnership%20enquiry`;
                  }}
                  leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                >
                  Email a partnership enquiry
                </PrimaryButton>
                <OutlineButton onClick={() => onNavigate('contact')}>Contact the team</OutlineButton>
              </div>
            </div>
            <div className="grid gap-3">
              {PARTNER_TYPES.map((partner) => (
                <div key={partner.title} className="flex items-start gap-3.5 rounded-2xl border border-border bg-background p-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                    <partner.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold text-heading">{partner.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-body">{partner.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact details strip */}
        <section aria-label="QuickCover contact details" className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3.5 rounded-card border border-border bg-surface p-5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-heading">Email support (placeholder)</h2>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="mt-0.5 inline-flex min-h-9 items-center break-all text-sm font-semibold text-body underline-offset-4 hover:text-heading hover:underline"
              >
                {SUPPORT_EMAIL}
              </a>
              <p className="text-xs leading-relaxed text-muted">
                Demonstration email address. The verified support address and phone lines will be published before launch.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 rounded-card border border-border bg-surface p-5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-heading">Location (placeholder)</h2>
              <p className="mt-0.5 text-sm font-semibold text-body">{SUPPORT_LOCATION}</p>
              <p className="text-xs leading-relaxed text-muted">
                Registered office address, corporate identification number and applicable insurance registrations will be
                published after verification.
              </p>
            </div>
          </div>
        </section>

        <CTASection
          eyebrow="We’re here to help"
          title="Have a question about cover or a claim?"
          description="Send the support desk a message with your query and reference details. We will create a tracked ticket and reply with clear next steps."
          primaryAction={{ label: 'Contact support', onClick: () => onNavigate('contact') }}
          secondaryAction={{ label: 'Read the FAQs', onClick: () => onNavigate('faq') }}
          tone="dark"
        />
      </div>
    </div>
  );
}
