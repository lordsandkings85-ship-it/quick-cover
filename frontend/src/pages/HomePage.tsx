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
import { useUiStore } from '../lib/uiStore';
import { PageRoute } from '../components/AppShell';
import { WebGLHeroCanvas } from '../components/three/WebGLHeroCanvas';
import type { ShieldVariant } from '../components/three/ShieldModel';

const LazyShieldScene = lazy(() => import('../components/three/ShieldScene'));
import { QuoteStudio } from '../components/home/QuoteStudio';
import CountUp from '../components/react-bits/CountUp';
import RubberSegment from '../components/react-bits/RubberSegment';
import {
  CarouselDepth,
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
    <svg viewBox="0 0 180 180" className="h-44 w-44 sm:h-52 sm:w-52">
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
  const theme = useUiStore((s) => s.theme);
  const isDark = theme === 'dark';
  const [use3DShield, setUse3DShield] = useState(false);
  const [stageMode, setStageMode] = useState<'auto' | ShieldVariant>('auto');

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
        className="relative isolate flex min-h-[min(84svh,760px)] items-center overflow-hidden border-b border-border bg-background text-heading dark:bg-[#041910] dark:text-white"
      >
        <WebGLHeroCanvas />

        <div className="relative z-10 grid w-full grid-cols-1 items-center gap-10 px-4 pb-10 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14 lg:px-10 lg:pb-12 lg:pt-10 xl:px-14 2xl:px-16">
          <div className="gsap-hero-copy min-w-0 max-w-3xl">
            <span className="gsap-hero-item inline-flex items-center gap-2 font-mono text-xs font-medium text-brand-deep dark:text-[#f29a63]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-deep dark:text-[#f29a63]" strokeWidth={1.6} aria-hidden="true" />
              <TextDecode text="Insurance · Claims · Calculators" triggerOnView={false} />
            </span>

            <h1
              id="hero-heading"
              className="gsap-hero-item mt-6 font-display text-[clamp(2.25rem,5vw,4.75rem)] font-semibold leading-[1.03] tracking-[-0.032em] text-heading dark:text-white"
            >
              Life moves fast.{' '}
              <span className="text-primary dark:text-[#f29a63]">Your protection</span>{' '}
              should keep up.
            </h1>

            <p className="gsap-hero-item mt-5 max-w-xl text-base leading-relaxed text-body dark:text-[#c6d6cd] sm:text-lg">
              Explore thoughtfully designed insurance solutions for your health, family, vehicle, travel and business.
            </p>

            <div className="gsap-hero-item mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticWrap>
                <PrimaryButton
                  size="lg"
                  onClick={() => onNavigate('insurance')}
                  rightIcon={<ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />}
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
                  className="inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-button border border-border bg-surface px-7 font-display text-base font-semibold text-heading shadow-xs transition-[border-color,background-color,color,transform] duration-150 hover:border-primary hover:bg-primary-soft active:scale-[0.99] dark:border-[#1c6246] dark:bg-[#072b1c] dark:text-white dark:hover:border-primary dark:hover:bg-[#0c3825] dark:hover:text-[#f29a63]"
                >
                  How QuickCover works
                </button>
              </MagneticWrap>
            </div>

            <div className="gsap-hero-item mt-10 grid grid-cols-3 divide-x divide-border border-t border-border pt-6 dark:divide-[#17523a] dark:border-[#17523a]">
              <div className="pr-4">
                <p className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl dark:text-white">
                  <CountUp to={7} mode="count" trigger="load" duration={0.55} />
                </p>
                <p className="mt-1 text-xs font-semibold text-heading dark:text-[#e4ede8]">Cover lines</p>
                <p className="text-[11px] text-muted dark:text-[#8ea99b]">Motor to business</p>
              </div>
              <div className="px-4">
                <p className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl dark:text-white">
                  <CountUp to={14} mode="count" trigger="load" duration={0.65} />
                </p>
                <p className="mt-1 text-xs font-semibold text-heading dark:text-[#e4ede8]">Free calculators</p>
                <p className="text-[11px] text-muted dark:text-[#8ea99b]">Premium, IDV &amp; NCB</p>
              </div>
              <div className="pl-4">
                <p className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl dark:text-white">
                  <span className="font-mono qc-slashed-zero">01–05</span>
                </p>
                <p className="mt-1 text-xs font-semibold text-heading dark:text-[#e4ede8]">Clear journey</p>
                <button
                  type="button"
                  onClick={() => onNavigate('claims')}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-brand-deep underline-offset-2 transition-colors hover:underline dark:text-[#f29a63]"
                >
                  <span>Claims &amp; tracking</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Stage — Open Unboxed 3D Shield Spatial Showcase */}
          <div className="gsap-hero-stage relative min-w-0 w-full">
            <div className="relative w-full min-w-0">
              {/* Subtle HUD Row with React Bits RubberSegment perspective switch */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
                <span className="font-mono text-xs font-medium text-brand-deep qc-slashed-zero dark:text-[#f29a63]">
                  <TextDecode text={`${stageMeta.index} · ${stageMeta.title}`} triggerOnView={false} />
                </span>
                <RubberSegment
                  aria-label="Inspect 3D shield perspective"
                  size="sm"
                  radius={10}
                  inset={3}
                  equalSlots={false}
                  trackColor={isDark ? '#072b1c' : '#ebeeea'}
                  thumbColor={isDark ? '#da6119' : '#072b1c'}
                  textColor={isDark ? '#c6d6cd' : '#364b40'}
                  activeTextColor="#ffffff"
                  value={stageMode}
                  onChange={(val) => setStageMode(val as 'auto' | ShieldVariant)}
                  items={[
                    { value: 'auto', label: 'Shield' },
                    { value: 'rings', label: 'Rings' },
                    { value: 'document', label: 'Policy' },
                  ]}
                />
              </div>

              {/* Open Spatial Orbital Stage */}
              <div
                role="img"
                aria-label={`QuickCover Heritage Evergreen and Terracotta protection shield overview — ${stageMeta.title}: ${stageMeta.summary}`}
                className="relative h-[300px] w-full sm:h-[360px] lg:h-[390px]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="h-64 w-64 rounded-full border border-border/60 sm:h-76 sm:w-76 dark:border-[#17523a]" />
                </div>

                {use3DShield ? (
                  <div className="relative z-10 h-full w-full">
                    <Suspense fallback={<ShieldSculptEmblem />}>
                      <LazyShieldScene
                        variant={stageMode === 'auto' ? stageMeta.variant : stageMode}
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

                <span className="pointer-events-none absolute bottom-3 left-2 z-10 rounded-lg border border-border bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-heading dark:border-[#17523a] dark:bg-[#072b1c] dark:text-[#e4ede8]">
                  {stageMeta.highlight}
                </span>
              </div>

              {/* Anchored Category Dock */}
              <div className="relative z-20 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] dark:border-[#17523a] dark:bg-[#072b1c]">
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
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-[color,background-color,border-color] duration-150 ${
                          selected
                            ? 'border-primary bg-primary text-white'
                            : 'border-border bg-background text-body hover:border-primary hover:text-heading dark:border-[#17523a] dark:bg-[#041910] dark:text-[#c6d6cd] dark:hover:border-primary dark:hover:text-white'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5 dark:border-[#17523a]">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-display text-sm font-semibold text-heading dark:text-white">
                      {stageMeta.title}
                    </p>
                    <p className="text-xs leading-snug text-body dark:text-[#8ea99b]">{stageMeta.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={scrollToQuoteStudio}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-button bg-primary px-4 font-display text-xs font-semibold text-white transition-colors duration-150 hover:bg-primary-hover"
                    >
                      Quote {stageMeta.title.split(' ')[0]}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <a
                      href={stageMeta.guideHref}
                      className="inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-button border border-border bg-background px-3.5 font-display text-xs font-semibold text-heading transition-colors duration-150 hover:border-primary dark:border-[#17523a] dark:bg-[#041910] dark:text-[#e4ede8]"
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
                    className={`flex h-full flex-col justify-between rounded-2xl border p-6 transition-[border-color,background-color] duration-150 ${
                      isFeatured
                        ? 'border-[#17523a] bg-[#072b1c] text-white shadow-[var(--shadow-card)] hover:border-primary'
                        : 'border-border bg-surface text-heading shadow-[var(--shadow-card)] hover:border-primary'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <span
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-150 ${
                            isFeatured
                              ? 'bg-primary text-white'
                              : 'bg-navy text-primary group-hover:bg-primary group-hover:text-white'
                          }`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                        </span>
                        <ArrowUpRight
                          className={`h-5 w-5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isFeatured ? 'text-[#8ea99b] group-hover:text-[#f29a63]' : 'text-muted group-hover:text-heading'
                          }`}
                          aria-hidden="true"
                        />
                      </div>

                      <h3
                        className={`mt-6 font-display font-semibold tracking-tight ${
                          isFeatured ? 'text-2xl sm:text-3xl text-white' : 'text-lg text-heading'
                        }`}
                      >
                        {category.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${
                          isFeatured ? 'max-w-md text-[#c6d6cd]' : 'text-body'
                        }`}
                      >
                        {category.description}
                      </p>

                      {isFeatured && (
                        <ul className="mt-6 space-y-2.5 border-t border-[#17523a] pt-5 text-xs text-[#c6d6cd]">
                          {[
                            'Comprehensive own-damage & mandatory third-party clarity',
                            'Zero Depreciation, Engine Protect & NCB transfer tracking',
                            'Indicative IDV & premium preview before proposal submission',
                          ].map((point) => (
                            <li key={point} className="flex items-start gap-2.5">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f29a63]" strokeWidth={1.6} aria-hidden="true" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div
                      className={`mt-6 flex items-center justify-between gap-3 border-t pt-4 text-xs font-semibold ${
                        isFeatured ? 'border-[#17523a] text-[#f29a63]' : 'border-border text-heading'
                      }`}
                    >
                      <span className={isFeatured ? 'text-[#c6d6cd] font-medium' : 'text-muted font-medium'}>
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
                  <SpotlightCard className="h-full rounded-2xl border border-border bg-background/60 p-6 transition-[border-color,background-color] duration-150 hover:border-primary hover:bg-surface">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-primary">
                      <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-lg font-semibold text-heading">{feature.title}</h3>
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
          <div className="gsap-claims-monolith relative overflow-hidden rounded-3xl border border-[#17523a] bg-[#072b1c] p-7 text-white shadow-[var(--shadow-card)] sm:p-10 lg:p-14">
            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="font-mono text-xs font-medium text-[#f29a63]">
                  Claims assistance
                </p>
                <h2
                  id="claims-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[42px]"
                >
                  Support when you need to claim
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#c6d6cd] sm:text-base">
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
                    className="inline-flex min-h-14 cursor-pointer items-center justify-center whitespace-nowrap rounded-button border border-[#1c6246] bg-[#0c3825] px-7 font-display text-base font-semibold text-white transition-[border-color,color] duration-150 hover:border-primary hover:text-[#f29a63]"
                  >
                    Track Existing Claim
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#17523a] bg-[#0c3825] p-6">
                <p className="mb-5 inline-flex items-center gap-2 font-mono text-xs font-medium text-[#f29a63]">
                  <FileCheck2 className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  How claims support works
                </p>
                <ul className="space-y-4">
                  {CLAIM_SUPPORT_POINTS.map((item, index) => (
                    <li key={item.title} className="flex gap-3.5">
                      <span className="qc-slashed-zero inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-semibold text-white">
                        {index + 1}
                      </span>
                      <span>
                        <span className="block font-display text-sm font-semibold text-white">{item.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-[#c6d6cd]">{item.description}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-[#17523a] pt-3.5 text-[11px] text-[#8ea99b]">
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
            <span className="mr-1 font-mono text-xs font-medium text-brand-deep dark:text-[#f29a63]">
              <TextDecode text="Popular explainers" />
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
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-heading transition-colors hover:border-primary hover:bg-primary-soft hover:text-brand-deep dark:hover:bg-[#0c3825] dark:hover:text-[#f29a63]"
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
                  className="gsap-stagger-item group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#17523a] bg-[#072b1c] p-7 text-white shadow-[var(--shadow-card)] transition-colors duration-150 hover:border-primary lg:col-span-5 lg:p-8"
                >
                  <div className="relative space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#1c6246] bg-[#0c3825] text-[#f29a63]">
                        <LeadIcon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <span className="qc-slashed-zero rounded-lg border border-[#1c6246] bg-[#041910] px-2.5 py-1 font-mono text-xs font-medium text-[#f29a63]">
                        <TextDecode text="01 · Guides library" />
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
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
                          className="rounded-lg border border-[#1c6246] bg-[#0c3825] px-2.5 py-1 text-xs font-medium text-[#c6d6cd]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span className="relative mt-7 inline-flex w-fit items-center gap-2 rounded-button bg-primary px-4 py-2.5 font-display text-sm font-semibold text-white transition-colors duration-150 group-hover:bg-primary-hover">
                    {leadResource.cta}
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </a>

                {/* Balanced 2x2 Companion Bento Quad */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                  {secondaryResources.map((resource, idx) => {
                    const Icon = resource.icon;
                    return (
                      <a key={resource.id} href={resource.href} className="gsap-stagger-item group block h-full">
                        <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-border bg-background/70 p-6 shadow-[var(--shadow-card)] transition-[border-color,background-color] duration-150 hover:border-primary hover:bg-surface dark:bg-[#072b1c] dark:hover:bg-[#0c3825]">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/35 bg-primary-soft text-primary transition-colors duration-150 group-hover:bg-primary group-hover:text-white dark:bg-[#0c3825]">
                                <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                              </span>
                              <span className="qc-slashed-zero font-mono text-xs font-medium text-muted">
                                0{idx + 2}
                              </span>
                            </div>
                            <h3 className="mt-5 font-display text-lg font-semibold text-heading">
                              {resource.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-body">
                              {resource.description}
                            </p>
                          </div>

                          <span className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-brand-deep dark:text-[#f29a63]">
                            <span>{resource.cta}</span>
                            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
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
