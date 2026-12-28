import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import { ProductTabId } from '../data/insuranceData';
import {
  GENERAL_FAQS,
  HOW_IT_WORKS_STEPS,
  INSURANCE_CATEGORIES,
  LEARNING_HUB_RESOURCES,
  TRUST_INDICATORS,
  WHY_QUICKCOVER_FEATURES,
} from '../data/homeContent';
import { QuoteRequest } from '../lib/types';
import { getCopy } from '../lib/translations';
import { PageRoute } from '../components/AppShell';
import { HeroShieldVisual } from '../components/three/HeroShieldVisual';
import { QuoteStudio } from '../components/home/QuoteStudio';
import {
  Accordion,
  BentoCard,
  CTASection,
  FeatureCard,
  InsuranceProductCard,
  OutlineButton,
  PrimaryButton,
  Reveal,
  SectionHeading,
  TrustSection,
} from '../components/ui';

const HERO_POINTS = ['Plain-language coverage', 'Guided claims support', '7 insurance categories'];

const CLAIM_SUPPORT_POINTS = [
  {
    title: 'Register a new claim',
    description: 'Choose your claim type and review the documents checklist before you start.',
  },
  {
    title: 'Share documents securely',
    description: 'Submit only the documents requested for your claim type through official channels.',
  },
  {
    title: 'Track progress online',
    description: 'Use your claim reference and registered mobile number to view the latest status.',
  },
];

interface HomePageProps {
  activeTab: ProductTabId;
  onChangeTab: (t: ProductTabId) => void;
  onSubmitQuote: (r: QuoteRequest) => void;
  onNavigate: (r: PageRoute) => void;
  onOpenLogin: () => void;
  languageCode: string;
}

export function HomePage({
  activeTab,
  onChangeTab,
  onSubmitQuote,
  onNavigate,
  onOpenLogin,
  languageCode,
}: HomePageProps) {
  const copy = getCopy(languageCode);

  const scrollToQuoteStudio = () => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    document.getElementById('quote-studio')?.scrollIntoView({
      behavior: reduce ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const faqItems = GENERAL_FAQS.map((faq, index) => ({
    id: `home-faq-${index}`,
    question: faq.q,
    answer: faq.a,
    meta: faq.cat,
  }));

  return (
    <div className="bg-background">
      {/* ================================================================== */}
      {/*  1. Hero — soft white / pale gold gradient                         */}
      {/* ================================================================== */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden border-b border-primary/20 bg-gradient-to-br from-white via-[#FFFDF6] to-primary-soft"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-[420px] w-[420px] rounded-full bg-primary/15 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:pb-20 lg:pt-16">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/50 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-heading shadow-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-deep" aria-hidden="true" />
              Insurance · Claims · Calculators
            </span>

            <h1
              id="hero-heading"
              className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-heading sm:text-5xl lg:text-[56px]"
            >
              {copy.heroTitleA}
              <span className="underline decoration-primary decoration-[6px] underline-offset-[6px]">
                {copy.heroTitleHighlight}
              </span>
              {copy.heroTitleB}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-body sm:text-lg">{copy.heroSubtitle}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <PrimaryButton
                size="lg"
                onClick={() => onNavigate('insurance')}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                {copy.exploreInsurance}
              </PrimaryButton>
              <OutlineButton size="lg" onClick={scrollToQuoteStudio}>
                {copy.getQuote ?? 'Get a Quote'}
              </OutlineButton>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-body">
              {HERO_POINTS.map((point) => (
                <li key={point} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <Reveal delay={0.08} className="relative">
            <HeroShieldVisual />
          </Reveal>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  2. Trust indicators (qualitative, verified-safe)                  */}
      {/* ================================================================== */}
      <section aria-label="Trust indicators" className="py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TrustSection
            items={TRUST_INDICATORS}
            eyebrow="Trust indicators"
            title="Built for confidence at every step"
            description="We publish qualitative commitments rather than unverified performance numbers. Any future metrics will be clearly sourced and dated."
          />
        </div>
      </section>

      {/* ================================================================== */}
      {/*  3. Quick Quote Studio — 7 categories                              */}
      {/* ================================================================== */}
      <section
        id="quote-studio"
        aria-labelledby="quote-heading"
        className="scroll-mt-36 border-y border-border bg-surface py-12 lg:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="quote-heading"
            eyebrow="Quick estimate"
            title="Quick Quote Studio"
            description="Choose a category, share a few details and see indicative plans. You can save your draft in this browser and pick it up later."
            align="center"
          />
          <QuoteStudio
            activeTab={activeTab}
            onChangeTab={onChangeTab}
            onSubmitQuote={onSubmitQuote}
            onOpenLogin={onOpenLogin}
            languageCode={languageCode}
          />
          <p className="mt-4 text-center text-xs text-muted">
            Quotes are indicative estimates calculated locally. They are not binding insurer offers.
          </p>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  4. Insurance Categories — responsive bento grid (7 categories)    */}
      {/* ================================================================== */}
      <section id="insurance-categories" aria-labelledby="categories-heading" className="py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="categories-heading"
            eyebrow="Explore insurance"
            title="Protection for every priority"
            description="Seven core categories with clear coverage summaries so you know what each plan is designed to protect."
            action={
              <OutlineButton onClick={() => onNavigate('insurance')} rightIcon={<ArrowRight className="h-4 w-4" />}>
                Compare all insurance
              </OutlineButton>
            }
          />

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {INSURANCE_CATEGORIES.map((category, index) => {
              const spanClass = category.featured
                ? 'md:col-span-2 lg:col-span-2 lg:row-span-2'
                : category.id === 'home' || category.id === 'business'
                  ? 'lg:col-span-2'
                  : '';
              return (
                <Reveal key={category.id} delay={Math.min(index * 0.04, 0.24)} className={spanClass}>
                  <InsuranceProductCard
                    title={category.title}
                    description={category.description}
                    benefit={category.benefit}
                    icon={category.icon}
                    href={category.href}
                    ctaLabel="Explore cover"
                    className={
                      category.featured
                        ? 'border-primary/40 bg-gradient-to-br from-primary-soft via-surface to-surface'
                        : undefined
                    }
                  />
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  5. How QuickCover Works — 5 steps                                 */}
      {/* ================================================================== */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="border-y border-border bg-surface py-12 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="how-heading"
            eyebrow="How QuickCover works"
            title="Five clear steps from quote to policy"
            description="A guided path from your first estimate to receiving confirmation from the authorised insurer."
            align="center"
          />

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <li key={step.step}>
                <Reveal delay={index * 0.05} className="h-full">
                  <BentoCard className="h-full" padding="md">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy font-display text-sm font-extrabold text-primary">
                      {String(step.step).padStart(2, '0')}
                    </span>
                    <h3 className="mt-4 font-display text-base font-bold leading-snug text-heading">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-body">{step.description}</p>
                  </BentoCard>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  6. Why QuickCover — 5 features                                    */}
      {/* ================================================================== */}
      <section id="why-quickcover" aria-labelledby="why-heading" className="py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="why-heading"
            eyebrow="Why QuickCover"
            title="Insurance that respects your time"
            description="Five practical commitments that guide how QuickCover explains and handles your protection."
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_QUICKCOVER_FEATURES.map((feature, index) => (
              <Reveal key={feature.id} delay={index * 0.05} className="h-full">
                <FeatureCard
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  className="h-full"
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  7. Claims Assistance                                              */}
      {/* ================================================================== */}
      <section
        id="claims-assistance"
        aria-labelledby="claims-heading"
        className="border-y border-border bg-surface py-12 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-card-lg bg-navy p-6 text-white sm:p-10 lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
            />
            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">Claims Assistance</p>
                <h2
                  id="claims-heading"
                  className="mt-2 font-display text-2xl font-extrabold text-white sm:text-4xl"
                >
                  Support when you need to claim
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                  Get guidance through the insurance claim process.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <PrimaryButton
                    size="lg"
                    onClick={() => onNavigate('claims')}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Register a Claim
                  </PrimaryButton>
                  <OutlineButton
                    size="lg"
                    onClick={() => onNavigate('trackClaim')}
                    className="border-white/25 bg-transparent text-white hover:border-primary hover:bg-primary hover:text-navy"
                  >
                    Track Existing Claim
                  </OutlineButton>
                </div>
              </div>

              <div className="rounded-card border border-slate-700 bg-navy-secondary/80 p-5 sm:p-6">
                <p className="mb-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-primary">
                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  How claims support works
                </p>
                <ul className="space-y-4">
                  {CLAIM_SUPPORT_POINTS.map((item, index) => (
                    <li key={item.title} className="flex gap-3">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary font-display text-xs font-extrabold text-navy">
                        {index + 1}
                      </span>
                      <span>
                        <span className="block font-display text-sm font-bold text-white">{item.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-300">{item.description}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-slate-700 pt-3 text-[11px] text-slate-400">
                  Claim registration in this build is a guided demo and tracking queries the backend API when available.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  8. Insurance Learning Hub                                         */}
      {/* ================================================================== */}
      <section
        id="learning-hub"
        aria-labelledby="learning-heading"
        className="py-12 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="learning-heading"
            eyebrow="Insurance Learning Hub"
            title="Understand your cover before you choose"
            description="Plain-language guides, glossary terms and calculators that explain how insurance works and what to check before buying."
            action={
              <OutlineButton onClick={() => onNavigate('resources')} rightIcon={<ArrowRight className="h-4 w-4" />}>
                Visit Resources
              </OutlineButton>
            }
          />

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {LEARNING_HUB_RESOURCES.map((resource, index) => {
              const Icon = resource.icon;
              return (
                <Reveal key={resource.id} delay={index * 0.05} className="h-full">
                  <a
                    href={resource.href}
                    className="bento-card bento-card-interactive group flex h-full flex-col p-6"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-heading transition-colors group-hover:bg-primary">
                      <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-heading">{resource.title}</h3>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-body">{resource.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-display text-sm font-bold text-heading group-hover:text-brand-deep">
                      {resource.cta}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  9. FAQ — accessible accordion                                     */}
      {/* ================================================================== */}
      <section
        id="home-faq"
        aria-labelledby="faq-heading"
        className="border-y border-border bg-surface py-12 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="faq-heading"
            eyebrow="FAQ"
            title="Frequently asked questions"
            description="Quick answers about quotes, policies, claims and payments. The Help Center has the complete list."
            action={
              <OutlineButton onClick={() => onNavigate('faq')} rightIcon={<ArrowRight className="h-4 w-4" />}>
                Visit Help Center
              </OutlineButton>
            }
          />

          <div className="mx-auto max-w-3xl">
            <Accordion items={faqItems} defaultOpenIds={[faqItems[0]?.id ?? '']} />
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  10. Final CTA                                                     */}
      {/* ================================================================== */}
      <section aria-label="Get started" className="py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CTASection
            eyebrow="Ready when you are"
            title="Make Protection Your Priority."
            description="Explore clear, plain-language insurance options for your family, vehicle, health, home and business."
            primaryAction={{ label: 'Explore Insurance', onClick: () => onNavigate('insurance') }}
            secondaryAction={{ label: 'Get a Quote', onClick: scrollToQuoteStudio }}
            tone="dark"
          />
        </div>
      </section>
    </div>
  );
}
