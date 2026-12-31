import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Building2,
  Car,
  CheckCircle2,
  FileCheck2,
  HeartPulse,
  Home as HomeIcon,
  Plane,
  ShieldCheck,
  Stethoscope,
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
import { WebGLHeroCanvas } from '../components/three/WebGLHeroCanvas';

const LazyShieldScene = lazy(() => import('../components/three/ShieldScene'));
import { QuoteStudio } from '../components/home/QuoteStudio';
import {
  CarouselDepth,
  NumberOdometer,
  TextDecode,
} from '../components/motion/MotionPrimitives';
import {
  MagneticWrap,
  SpotlightCard,
  useHomeGsapChoreography,
} from '../components/motion/GsapMotion';
import {
  Accordion,
  CTASection,
  OutlineButton,
  PrimaryButton,
  SectionHeading,
} from '../components/ui';

const QUICK_LAUNCH_CATEGORIES: { id: ProductTabId; label: string; icon: typeof Car }[] = [
  { id: 'car', label: 'Car', icon: Car },
  { id: 'bike', label: 'Bike', icon: Bike },
  { id: 'health', label: 'Health', icon: Stethoscope },
  { id: 'life', label: 'Life', icon: HeartPulse },
  { id: 'travel', label: 'Travel', icon: Plane },
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'business', label: 'Business', icon: Building2 },
];

interface HeroStageMeta {
  index: string;
  title: string;
  summary: string;
  highlight: string;
  variant: 'default' | 'rings' | 'document' | 'success';
  guideHref: string;
}

const HERO_STAGE_BY_TAB: Record<ProductTabId, HeroStageMeta> = {
  car: {
    index: '01 / 07',
    title: 'Car Insurance',
    summary: 'Own-Damage, mandatory Third-Party & Zero-Dep add-on clarity',
    highlight: 'IDV & NCB transfer tracking',
    variant: 'default',
    guideHref: '#/insurance/car',
  },
  bike: {
    index: '02 / 07',
    title: 'Bike & EV Insurance',
    summary: 'Two-wheeler standalone OD, third-party & multi-year plans',
    highlight: 'Battery & roadside assistance options',
    variant: 'default',
    guideHref: '#/insurance/bike',
  },
  health: {
    index: '03 / 07',
    title: 'Health Insurance',
    summary: 'Hospitalisation, day-care, no-claim bonus & room-rent terms',
    highlight: 'Transparent waiting-period tables',
    variant: 'rings',
    guideHref: '#/insurance/health',
  },
  life: {
    index: '04 / 07',
    title: 'Life & Term Insurance',
    summary: 'Pure term income replacement & nominee claim settlement flow',
    highlight: 'Level cover, critical illness & riders',
    variant: 'rings',
    guideHref: '#/insurance/life',
  },
  travel: {
    index: '05 / 07',
    title: 'Travel Insurance',
    summary: 'Medical evacuation, baggage delay & international trip cover',
    highlight: 'Single-trip & Schengen-ready limits',
    variant: 'success',
    guideHref: '#/insurance/travel',
  },
  home: {
    index: '06 / 07',
    title: 'Home Insurance',
    summary: 'Reinstatement cover for building structure & household contents',
    highlight: 'Fire, flood, burglary & portability',
    variant: 'document',
    guideHref: '#/insurance/home',
  },
  business: {
    index: '07 / 07',
    title: 'Business & Commercial',
    summary: 'Property, general liability, cyber & employee group protection',
    highlight: 'Tailored underwriting workflow',
    variant: 'document',
    guideHref: '#/insurance/business',
  },
  renewals: {
    index: '01 / 07',
    title: 'Policy Renewal',
    summary: 'Continuity check to protect your No Claim Bonus & waiting periods',
    highlight: 'Instant grace-period reminders',
    variant: 'success',
    guideHref: '#/renewals',
  },
};

const GUIDANCE_HIGHLIGHTS = [
  {
    id: 'quote-clarity',
    quote: '“Know what is covered, what is excluded, and why every rupee is priced before you commit.”',
    source: 'QuickCover product principle · Policy wording always governs final terms',
  },
  {
    id: 'renewal-urgency',
    quote: '“Renew before your expiry date to keep your No Claim Bonus and waiting-period continuity intact.”',
    source: 'Renewal reminder · Check exact grace period terms in your policy schedule',
  },
  {
    id: 'claims-honesty',
    quote: '“Missing documents trigger a request for information—never an automatic claim rejection.”',
    source: 'Claims guidance · Final admissibility is decided by the authorised insurer',
  },
];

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

const ShieldSculptEmblem = () => (
  <div aria-hidden="true" className="relative flex h-full w-full items-center justify-center">
    <svg viewBox="0 0 180 180" className="h-44 w-44 drop-shadow-[0_18px_38px_rgba(170,91,40,0.32)] sm:h-52 sm:w-52">
      <defs>
        <linearGradient id="qcHeroGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ee9862" />
          <stop offset="50%" stopColor="#da6119" />
          <stop offset="100%" stopColor="#aa5b28" />
        </linearGradient>
      </defs>
      <ellipse
        cx="90"
        cy="92"
        rx="74"
        ry="24"
        fill="none"
        stroke="#aa5b28"
        strokeOpacity="0.48"
        strokeWidth="1.5"
        transform="rotate(-14 90 92)"
      />
      <path
        d="M90 22 C112 24 134 34 140 46 C142 94 126 134 90 158 C54 134 38 94 40 46 C46 34 68 24 90 22 Z"
        fill="url(#qcHeroGold)"
      />
      <path
        d="M90 36 C106 38 122 45 127 54 C128 91 116 122 90 140 C64 122 52 91 53 54 C58 45 74 38 90 36 Z"
        fill="#072b1c"
      />
      <polygon points="90,68 106,86 90,104 74,86" fill="url(#qcHeroGold)" />
    </svg>
  </div>
);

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
  const pageRef = useRef<HTMLDivElement>(null);
  const [use3DShield, setUse3DShield] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced || window.innerWidth < 768) return;
    try {
      const c = document.createElement('canvas');
      if (Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))) {
        setUse3DShield(true);
      }
    } catch {
      // static fallback remains active
    }
  }, []);

  useHomeGsapChoreography(pageRef);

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

  const stageMeta = HERO_STAGE_BY_TAB[activeTab] ?? HERO_STAGE_BY_TAB.car;

  return (
    <div ref={pageRef} className="bg-surface text-heading">
      {/* ================================================================== */}
      {/*  1. Theme-Adaptive Full-Screen WebGL + 3D Orbital Shield Hero      */}
      {/* ================================================================== */}
      <section
        id="hero-section"
        aria-labelledby="hero-heading"
        className="relative isolate flex min-h-[min(82svh,760px)] items-center overflow-hidden border-b border-border/80 bg-background text-heading dark:bg-[#041910] dark:text-white"
      >
        <WebGLHeroCanvas />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface/65 dark:to-[#041910]"
        />

        <div className="relative z-10 grid w-full grid-cols-1 items-center gap-10 px-4 pb-10 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14 lg:px-10 lg:pb-12 lg:pt-10 xl:px-14 2xl:px-16">
          <div className="gsap-hero-copy min-w-0 max-w-3xl">
            <span className="gsap-hero-item inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep shadow-xs backdrop-blur-md dark:border-white/15 dark:bg-white/5 dark:text-primary">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-deep dark:text-primary" aria-hidden="true" />
              <TextDecode text="INSURANCE · CLAIMS · CALCULATORS" />
            </span>

            <h1
              id="hero-heading"
              className="gsap-hero-item mt-7 font-display text-[clamp(2.25rem,5vw,5rem)] font-extrabold leading-[1.01] tracking-[-0.038em] text-heading dark:text-white"
            >
              Life moves fast.{' '}
              <span className="bg-gradient-to-r from-[#da6119] via-[#be5e22] to-[#aa5b28] bg-clip-text text-transparent dark:from-[#f39e68] dark:to-[#da6119]">
                Your protection
              </span>{' '}
              should keep up.
            </h1>

            <p className="gsap-hero-item mt-6 max-w-xl text-base leading-relaxed text-body dark:text-slate-300 sm:text-lg">
              Explore thoughtfully designed insurance solutions for your health, family, vehicle, travel and business.
            </p>

            <div className="gsap-hero-item mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticWrap>
                <PrimaryButton
                  size="lg"
                  onClick={() => onNavigate('insurance')}
                  rightIcon={<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
                >
                  {copy.exploreInsurance ?? 'Explore protection'}
                </PrimaryButton>
              </MagneticWrap>
              <MagneticWrap strength={0.14}>
                <button
                  type="button"
                  onClick={() => {
                    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
                    document.getElementById('how-it-works')?.scrollIntoView({
                      behavior: reduce ? 'auto' : 'smooth',
                      block: 'start',
                    });
                  }}
                  className="inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-button border border-border bg-surface/90 px-7 font-display text-base font-bold text-heading shadow-xs transition-all duration-150 hover:border-primary hover:bg-primary-soft active:scale-[0.98] dark:border-white/25 dark:bg-white/5 dark:text-white dark:hover:border-primary dark:hover:bg-white/10 dark:hover:text-primary"
                >
                  How QuickCover works
                </button>
              </MagneticWrap>
              <button
                type="button"
                onClick={() => onNavigate('claims')}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap px-2 font-display text-sm font-bold text-body underline-offset-4 transition-colors hover:text-heading hover:underline dark:text-slate-300 dark:hover:text-primary"
              >
                Claims &amp; tracking
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="gsap-hero-item mt-10 grid grid-cols-3 divide-x divide-border/80 border-t border-border/80 pt-6 dark:divide-white/10 dark:border-white/10">
              <div className="pr-4">
                <p className="font-display text-2xl font-extrabold tracking-tight text-heading sm:text-3xl dark:text-white">
                  <NumberOdometer value={7} />
                </p>
                <p className="mt-1 text-xs font-semibold text-heading dark:text-slate-200">Cover lines</p>
                <p className="text-[11px] text-muted dark:text-slate-400">Motor to business</p>
              </div>
              <div className="px-4">
                <p className="font-display text-2xl font-extrabold tracking-tight text-heading sm:text-3xl dark:text-white">
                  <NumberOdometer value={14} />
                </p>
                <p className="mt-1 text-xs font-semibold text-heading dark:text-slate-200">Free calculators</p>
                <p className="text-[11px] text-muted dark:text-slate-400">Premium, IDV &amp; NCB</p>
              </div>
              <div className="pl-4">
                <p className="font-display text-2xl font-extrabold tracking-tight text-heading sm:text-3xl dark:text-white">
                  <span className="font-mono qc-slashed-zero">01–05</span>
                </p>
                <p className="mt-1 text-xs font-semibold text-heading dark:text-slate-200">Clear journey</p>
                <p className="text-[11px] text-muted dark:text-slate-400">Quote to tracking</p>
              </div>
            </div>
          </div>

          {/* Right Stage — Open Unboxed 3D Shield Spatial Showcase */}
          <div className="gsap-hero-stage relative min-w-0 w-full">
            <div
              role="img"
              aria-label={`QuickCover Heritage Evergreen and Terracotta protection shield overview — ${stageMeta.title}: ${stageMeta.summary}`}
              className="relative w-full min-w-0"
            >
              {/* Floating Subtle HUD Row (directly over the hero canvas — no card wall) */}
              <div className="flex items-center justify-between gap-3 px-1 pb-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-brand-deep qc-slashed-zero dark:text-primary">
                  {stageMeta.index} · {stageMeta.title}
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-body dark:text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
                  Interactive 3D · Move cursor
                </span>
              </div>

              {/* Open Spatial Orbital Stage */}
              <div className="relative h-[300px] w-full sm:h-[360px] lg:h-[390px]">
                {/* Ambient Halo & Architectural Concentric Reticle Rings */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(218,97,25,0.14)_0%,transparent_66%)] dark:bg-[radial-gradient(circle_at_50%_48%,rgba(218,97,25,0.22)_0%,transparent_68%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="h-60 w-60 rounded-full border border-dashed border-primary/30 sm:h-72 sm:w-72 dark:border-primary/40" />
                  <div className="absolute h-80 w-80 rounded-full border border-primary/12 sm:h-96 sm:w-96 dark:border-white/10" />
                </div>

                {use3DShield ? (
                  <div className="relative z-10 h-full w-full">
                    <Suspense fallback={<ShieldSculptEmblem />}>
                      <LazyShieldScene
                        variant={stageMeta.variant}
                        interactive
                        onContextLost={() => setUse3DShield(false)}
                      />
                    </Suspense>
                  </div>
                ) : (
                  <div className="relative z-10 h-full w-full">
                    <ShieldSculptEmblem />
                  </div>
                )}

                <span className="pointer-events-none absolute bottom-3 left-2 z-10 rounded-full border border-border/80 bg-surface/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-heading shadow-xs backdrop-blur-md dark:border-white/12 dark:bg-[#072b1c]/90 dark:text-slate-100">
                  {stageMeta.highlight}
                </span>
              </div>

              {/* Anchored Floating Glass Command Dock */}
              <div className="relative z-20 rounded-[24px] border border-border bg-surface/90 p-4 shadow-[0_24px_60px_-24px_rgba(7,43,28,0.20)] backdrop-blur-2xl dark:border-[#185039] dark:bg-[#072b1c]/90">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Preview protection category in 3D showcase"
                >
                  {QUICK_LAUNCH_CATEGORIES.map(({ id, label, icon: Icon }) => {
                    const selected = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onChangeTab(id)}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-semibold transition-all duration-150 ${
                          selected
                            ? 'border-primary bg-primary text-white shadow-[0_6px_16px_-6px_rgba(218,97,25,0.55)]'
                            : 'border-border/90 bg-background/80 text-body hover:border-primary hover:text-heading dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-primary/70 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-border/75 pt-3.5 dark:border-white/10">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-display text-sm font-bold text-heading dark:text-white">
                      {stageMeta.title}
                    </p>
                    <p className="text-xs leading-snug text-body dark:text-slate-400">{stageMeta.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={scrollToQuoteStudio}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-button bg-primary px-4 font-display text-xs font-bold text-white shadow-xs transition-colors hover:bg-primary-hover"
                    >
                      Quote {stageMeta.title.split(' ')[0]}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <a
                      href={stageMeta.guideHref}
                      className="inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-button border border-border bg-background/80 px-3.5 font-display text-xs font-bold text-heading transition-colors hover:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
                    >
                      Guide
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  2. Monochrome Proof Strip (border-bottom hairline, single accent) */}
      {/* ================================================================== */}
      <section aria-label="Trust indicators" className="border-b border-border bg-surface py-10 lg:py-12">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <div className="gsap-stagger-group grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_INDICATORS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="gsap-stagger-item border-l border-border pl-5 transition-colors hover:border-primary"
                >
                  <Icon className="h-5 w-5 text-brand-deep dark:text-primary" strokeWidth={1.85} aria-hidden="true" />
                  <h2 className="mt-3 font-display text-sm font-bold text-heading">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-body">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  3. Quick Quote Studio — Split Architectural Workbench             */}
      {/* ================================================================== */}
      <section
        id="quote-studio"
        aria-labelledby="quote-heading"
        className="scroll-mt-32 border-b border-border bg-background py-16 lg:py-24"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <SectionHeading
            id="quote-heading"
            eyebrow="Quick estimate"
            title="Quick Quote Studio"
            description="Choose a category, share a few details and compare indicative structures. Save your draft in this browser and pick it up anytime."
            action={
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-body shadow-xs">
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                Browser-saved drafts · Local estimate
              </span>
            }
          />
          <QuoteStudio
            activeTab={activeTab}
            onChangeTab={onChangeTab}
            onSubmitQuote={onSubmitQuote}
            onOpenLogin={onOpenLogin}
            languageCode={languageCode}
          />
        </div>
      </section>

      {/* ================================================================== */}
      {/*  4. Insurance Categories — Spotlight Monochrome Bento (7 Covers)   */}
      {/* ================================================================== */}
      <section id="insurance-categories" aria-labelledby="categories-heading" className="bg-surface py-16 lg:py-24">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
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

          <div className="gsap-stagger-group grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {INSURANCE_CATEGORIES.map((category) => {
              const Icon = category.icon;
              const isFeatured = Boolean(category.featured);
              const spanClass = isFeatured
                ? 'md:col-span-2 lg:col-span-2 lg:row-span-2'
                : category.id === 'home' || category.id === 'business'
                  ? 'lg:col-span-2'
                  : '';

              return (
                <a
                  key={category.id}
                  href={category.href}
                  className={`gsap-stagger-item group block h-full ${spanClass}`}
                >
                  <SpotlightCard
                    dark={isFeatured}
                    className={`flex h-full flex-col justify-between rounded-[24px] border p-6 transition-all duration-200 hover:-translate-y-0.5 ${
                      isFeatured
                        ? 'border-[#185039] bg-[#072b1c] text-white shadow-[0_24px_60px_-24px_rgba(7,43,28,0.65)] hover:border-primary'
                        : 'border-border bg-surface text-heading shadow-[var(--shadow-card)] hover:border-primary hover:shadow-[var(--shadow-card-hover)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <span
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl transition-colors duration-200 ${
                            isFeatured
                              ? 'bg-primary text-white'
                              : 'bg-navy text-primary group-hover:bg-primary group-hover:text-white'
                          }`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                        </span>
                        <ArrowUpRight
                          className={`h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isFeatured ? 'text-slate-400 group-hover:text-primary' : 'text-muted group-hover:text-heading'
                          }`}
                          aria-hidden="true"
                        />
                      </div>

                      <h3
                        className={`mt-6 font-display font-extrabold tracking-tight ${
                          isFeatured ? 'text-2xl sm:text-3xl text-white' : 'text-lg text-heading'
                        }`}
                      >
                        {category.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${
                          isFeatured ? 'max-w-md text-slate-300' : 'text-body'
                        }`}
                      >
                        {category.description}
                      </p>

                      {isFeatured && (
                        <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-xs text-slate-300">
                          {[
                            'Comprehensive own-damage & mandatory third-party clarity',
                            'Zero Depreciation, Engine Protect & NCB transfer tracking',
                            'Indicative IDV & premium preview before proposal submission',
                          ].map((point) => (
                            <li key={point} className="flex items-start gap-2.5">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div
                      className={`mt-6 flex items-center justify-between gap-3 border-t pt-4 text-xs font-bold ${
                        isFeatured ? 'border-white/10 text-primary' : 'border-border text-heading'
                      }`}
                    >
                      <span className={isFeatured ? 'text-slate-300 font-medium' : 'text-muted font-medium'}>
                        {category.benefit}
                      </span>
                      <span className="shrink-0 whitespace-nowrap">Explore cover</span>
                    </div>
                  </SpotlightCard>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  5. How It Works — Scroll-Linked Gold Timeline Draw (01 -> 05)     */}
      {/* ================================================================== */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="border-y border-border bg-background py-16 lg:py-24"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <SectionHeading
            id="how-heading"
            eyebrow="How QuickCover works"
            title="Five clear steps from quote to policy"
            description="A guided path from your first estimate to receiving confirmation from the authorised insurer."
            align="center"
          />

          <div className="relative">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-6 hidden h-[2px] bg-border lg:block" />
            <div
              aria-hidden="true"
              className="gsap-timeline-fill pointer-events-none absolute inset-x-10 top-6 hidden h-[2px] origin-left bg-primary lg:block"
              style={{ transform: 'scaleX(0)' }}
            />
            <ol className="gsap-stagger-group relative grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <li key={step.step} className="gsap-stagger-item">
                  <div className="flex h-full flex-col">
                    <span className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-navy bg-navy font-mono text-sm font-bold text-primary shadow-[var(--shadow-navy)] qc-slashed-zero">
                      {String(step.step).padStart(2, '0')}
                    </span>
                    <h3 className="mt-5 font-display text-base font-bold leading-snug text-heading">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-body">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  6. Why QuickCover — Asymmetric 2 + 3 Monochrome Bento             */}
      {/* ================================================================== */}
      <section id="why-quickcover" aria-labelledby="why-heading" className="bg-surface py-16 lg:py-24">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <SectionHeading
            id="why-heading"
            eyebrow="Why QuickCover"
            title="Insurance that respects your time"
            description="Five practical commitments that guide how QuickCover explains and handles your protection."
          />

          <div className="gsap-stagger-group grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {WHY_QUICKCOVER_FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  className={`gsap-stagger-item h-full ${index < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}`}
                >
                  <SpotlightCard className="h-full rounded-[24px] border border-border bg-background/60 p-6 transition-all duration-200 hover:border-primary hover:bg-surface">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-primary">
                      <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold text-heading">{feature.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-body">{feature.description}</p>
                  </SpotlightCard>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  7. Claims Assistance — Scroll-Linked Obsidian Monolith            */}
      {/* ================================================================== */}
      <section
        id="claims-assistance"
        aria-labelledby="claims-heading"
        className="bg-surface py-8 lg:py-14"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <div className="gsap-claims-monolith relative overflow-hidden rounded-[32px] border border-[#185039] bg-[#072b1c] p-7 text-white shadow-[0_32px_70px_-28px_rgba(7,43,28,0.72)] sm:p-10 lg:p-14">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dot-grid-light opacity-20" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-primary/20 blur-3xl"
            />
            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                  Claims Assistance
                </p>
                <h2
                  id="claims-heading"
                  className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]"
                >
                  Support when you need to claim
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                  Get clear step-by-step guidance through intimation, documents, assessment and status tracking.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <MagneticWrap>
                    <PrimaryButton
                      size="lg"
                      onClick={() => onNavigate('claims')}
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Register a Claim
                    </PrimaryButton>
                  </MagneticWrap>
                  <button
                    type="button"
                    onClick={() => onNavigate('trackClaim')}
                    className="inline-flex min-h-14 cursor-pointer items-center justify-center whitespace-nowrap rounded-button border border-white/25 bg-transparent px-7 font-display text-base font-bold text-white transition-colors hover:border-primary hover:text-primary"
                  >
                    Track Existing Claim
                  </button>
                </div>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm">
                <p className="mb-5 inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  How claims support works
                </p>
                <ul className="space-y-4">
                  {CLAIM_SUPPORT_POINTS.map((item, index) => (
                    <li key={item.title} className="flex gap-3.5">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-extrabold text-white">
                        {index + 1}
                      </span>
                      <span>
                        <span className="block font-display text-sm font-bold text-white">{item.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-400">{item.description}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-white/10 pt-3.5 text-[11px] text-slate-400">
                  Final claim admissibility and settlement amounts are always determined by the authorised insurer.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  8. Learning Hub — Editorial Knowledge Bento + Depth Carousel      */}
      {/* ================================================================== */}
      <section id="learning-hub" aria-labelledby="learning-heading" className="bg-surface py-16 lg:py-24">
        <div className="w-full space-y-8 px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              id="learning-heading"
              eyebrow="Insurance Learning Hub"
              title="Understand your cover before you choose"
              description="Plain-language guides, glossary terms and calculators that explain how insurance works and what to check before buying."
              className="mb-0 max-w-2xl"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <OutlineButton onClick={() => onNavigate('glossary')} rightIcon={<ArrowUpRight className="h-4 w-4" />}>
                Browse Glossary
              </OutlineButton>
              <PrimaryButton onClick={() => onNavigate('resources')} rightIcon={<ArrowRight className="h-4 w-4" />}>
                Visit Resources
              </PrimaryButton>
            </div>
          </div>

          {/* Curated Topic Quick-Jump Bar */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-background/85 px-4 py-3">
            <span className="mr-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand-deep dark:text-primary">
              Popular Explainers
            </span>
            {[
              { label: 'How waiting periods work', href: '#/resources?guide=health-waiting-periods' },
              { label: 'NCB & IDV protection', href: '#/resources?guide=motor-comprehensive-vs-tp' },
              { label: 'Claim documents checklist', href: '#/claims' },
              { label: 'Compare calculators', href: '#/calculators' },
            ].map((pill) => (
              <a
                key={pill.label}
                href={pill.href}
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-heading transition-colors hover:border-primary hover:bg-primary-soft hover:text-brand-deep dark:hover:bg-[#0c3825] dark:hover:text-primary"
              >
                <span>{pill.label}</span>
                <ArrowUpRight className="h-3 w-3 text-primary" aria-hidden="true" />
              </a>
            ))}
          </div>

          {/* Asymmetric 5-Resource Bento Grid: 1 Featured Evergreen Anchor + Balanced 2x2 Companion Quad */}
          {(() => {
            const leadResource = LEARNING_HUB_RESOURCES[0];
            const secondaryResources = LEARNING_HUB_RESOURCES.slice(1);
            const LeadIcon = leadResource.icon;
            return (
              <div className="gsap-stagger-group grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Lead Resource Monolith */}
                <a
                  href={leadResource.href}
                  className="gsap-stagger-item group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#17523a] bg-[#072b1c] p-7 text-white shadow-[var(--shadow-navy)] transition-transform duration-200 hover:-translate-y-0.5 lg:col-span-5 lg:p-8"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/18 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="relative space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/40 bg-primary/15 text-[#f29a63]">
                        <LeadIcon className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />
                      </span>
                      <span className="qc-slashed-zero rounded-full border border-[#1c6246] bg-[#041910]/70 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#f29a63]">
                        01 / GUIDES LIBRARY
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-extrabold tracking-tight text-white">
                        {leadResource.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#c6d6cd]">
                        {leadResource.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 border-t border-[#17523a] pt-4">
                      {['Motor', 'Health', 'Term Life', 'Travel', 'Claims'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-[#1c6246] bg-[#0c3825] px-2.5 py-1 text-[11px] font-semibold text-[#c6d6cd]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span className="relative mt-7 inline-flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-display text-sm font-extrabold text-white transition-colors group-hover:bg-primary-hover">
                    {leadResource.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </a>

                {/* Balanced 2x2 Companion Bento Quad */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                  {secondaryResources.map((resource, idx) => {
                    const Icon = resource.icon;
                    return (
                      <a key={resource.id} href={resource.href} className="gsap-stagger-item group block h-full">
                        <SpotlightCard className="flex h-full flex-col justify-between rounded-[24px] border border-border bg-background/70 p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-surface dark:bg-[#072b1c]/90 dark:hover:bg-[#0c3825]">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/35 bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-white dark:bg-[#0c3825]">
                                <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                              </span>
                              <span className="qc-slashed-zero font-mono text-[11px] font-bold text-muted">
                                0{idx + 2}
                              </span>
                            </div>
                            <h3 className="mt-5 font-display text-lg font-extrabold text-heading">
                              {resource.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-body">
                              {resource.description}
                            </p>
                          </div>

                          <span className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-bold text-brand-deep dark:text-primary">
                            <span>{resource.cta}</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                          </span>
                        </SpotlightCard>
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      <section aria-label="Protection principles" className="border-t border-border bg-background py-16 lg:py-20">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <SectionHeading
            eyebrow="Clarity first"
            title="Principles behind every estimate"
            description="Always verify exact terms inside the authorised insurer's policy wording and CIS."
            align="center"
          />
          <CarouselDepth
            ariaLabel="QuickCover principles carousel"
            items={GUIDANCE_HIGHLIGHTS}
            renderItem={(item) => (
              <div className="rounded-[24px] border border-border bg-surface p-7 text-left shadow-[var(--shadow-card-hover)]">
                <blockquote className="qc-hanging-quote font-display text-lg font-bold leading-snug text-heading sm:text-xl">
                  {item.quote}
                </blockquote>
                <p className="mt-3 text-xs font-semibold text-muted">{item.source}</p>
              </div>
            )}
          />
        </div>
      </section>

      {/* ================================================================== */}
      {/*  9. FAQ                                                            */}
      {/* ================================================================== */}
      <section id="home-faq" aria-labelledby="faq-heading" className="border-t border-border bg-surface py-16 lg:py-24">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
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
          <div className="w-full">
            <Accordion items={faqItems} defaultOpenIds={[faqItems[0]?.id ?? '']} />
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/*  10. Final CTA                                                     */}
      {/* ================================================================== */}
      <section aria-label="Get started" className="bg-surface pb-20 pt-4">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <CTASection
            eyebrow="Ready when you are"
            title="Protection starts with one smart decision."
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
