import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bike,
  BookMarked,
  BookOpen,
  Building2,
  Calculator,
  Car,
  ChevronDown,
  Contrast,
  Eye,
  Facebook,
  FileCheck2,
  HeartPulse,
  Home as HomeIcon,
  Instagram,
  Languages,
  LayoutGrid,
  Linkedin,
  LogIn,
  Mail,
  MapPin,
  Menu,
  Moon,
  Plane,
  RefreshCw,
  Search,
  Shield,
  Stethoscope,
  Sun,
  Twitter,
  Type,
  UserCircle2,
  X,
  Youtube,
} from 'lucide-react';
import { LANGUAGES_14, LanguageOption } from '../data/extendedFeatures';
import { hasLocalizedCopy, translateUiLabel, useCopy } from '../lib/translations';
import { useUiStore } from '../lib/uiStore';
import { QuickCoverLogo } from './QuickCoverLogo';
import { PrimaryButton } from './ui/Button';
import { MegaMenu, MobileNavigation, navPillClass } from './ui/Navigation';
import { cx } from './ui/utils';
import type { MegaMenuGroup, MobileNavItem } from './ui/Navigation';

export type PageRoute =
  | 'home'
  | 'insurance'
  | 'claims'
  | 'trackClaim'
  | 'calculators'
  | 'resources'
  | 'glossary'
  | 'about'
  | 'contact'
  | 'faq'
  | 'grievance'
  | 'privacy'
  | 'terms'
  | 'utilities'
  | 'portal'
  | 'admin'
  | 'employee'
  | 'agent'
  | 'quote'
  | 'quoteResults'
  | 'proposal'
  | 'payment'
  | 'policyDetail'
  | 'renewals'
  | 'auth'
  | 'notFound';

/* -------------------------------------------------------------------------- */
/*  Navigation models                                                         */
/* -------------------------------------------------------------------------- */

const PRIMARY_NAV: { id: PageRoute; label: string; also?: PageRoute[] }[] = [
  { id: 'home', label: 'Home' },
  { id: 'claims', label: 'Claims', also: ['trackClaim'] },
  { id: 'calculators', label: 'Calculators' },
  { id: 'resources', label: 'Resources', also: ['glossary'] },
  { id: 'about', label: 'About' },
];

const INSURANCE_MEGA_GROUPS: MegaMenuGroup[] = [
  {
    title: 'Motor & property',
    links: [
      { label: 'Car Insurance', description: 'Third-party, own damage & comprehensive cover', icon: Car, href: '#/insurance/car' },
      { label: 'Bike Insurance', description: 'Two-wheeler & EV scooter protection', icon: Bike, href: '#/insurance/bike' },
      { label: 'Home Insurance', description: 'Building, contents, fire & burglary', icon: HomeIcon, href: '#/insurance/home' },
      { label: 'Business Insurance', description: 'Property, liability, cyber & workforce', icon: Building2, href: '#/insurance/business' },
    ],
  },
  {
    title: 'Health, life & travel',
    links: [
      { label: 'Health Insurance', description: 'Individual & family floater plans', icon: Stethoscope, href: '#/insurance/health' },
      { label: 'Life Insurance', description: 'Term cover & long-term protection', icon: HeartPulse, href: '#/insurance/life' },
      { label: 'Travel Insurance', description: 'Domestic & international trip cover', icon: Plane, href: '#/insurance/travel' },
      { label: 'All Insurance', description: 'Compare every category in one place', icon: LayoutGrid, href: '#/insurance' },
    ],
  },
  {
    title: 'Explore & support',
    links: [
      { label: 'Insurance Calculators', description: 'Premium, loan, tax & savings tools', icon: Calculator, href: '#/calculators' },
      { label: 'Claims Assistance', description: 'Register a claim or track its status', icon: FileCheck2, href: '#/claims' },
      { label: 'Resources & Guides', description: 'Plain-language insurance explainers', icon: BookOpen, href: '#/resources' },
      { label: 'Insurance Glossary', description: 'Definitions for policy terms', icon: BookMarked, href: '#/resources/glossary' },
    ],
  },
];

interface FooterLink {
  label: string;
  route?: PageRoute;
  href?: string;
  action?: 'renew';
}

const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Insurance',
    links: [
      { label: 'Car Insurance', href: '#/insurance/car' },
      { label: 'Bike Insurance', href: '#/insurance/bike' },
      { label: 'Health Insurance', href: '#/insurance/health' },
      { label: 'Life Insurance', href: '#/insurance/life' },
      { label: 'Travel Insurance', href: '#/insurance/travel' },
      { label: 'Home Insurance', href: '#/insurance/home' },
      { label: 'Business Insurance', href: '#/insurance/business' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Claims Assistance', route: 'claims' },
      { label: 'Track Claim', route: 'trackClaim' },
      { label: 'Renew Policy', action: 'renew' },
      { label: 'Contact Us', route: 'contact' },
      { label: 'FAQs', route: 'faq' },
      { label: 'Grievance Redressal', route: 'grievance' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', route: 'about' },
      { label: 'Careers', href: '#/about?focus=careers' },
      { label: 'Partners', href: '#/about?focus=partners' },
      { label: 'Privacy Policy', route: 'privacy' },
      { label: 'Terms and Conditions', route: 'terms' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Insurance Glossary', route: 'glossary' },
      { label: 'Insurance Guides', route: 'resources' },
      { label: 'Insurance Calculators', route: 'calculators' },
      { label: 'Help Center', route: 'faq' },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com', Icon: Linkedin },
  { label: 'X (Twitter)', href: 'https://x.com', Icon: Twitter },
  { label: 'Instagram', href: 'https://www.instagram.com', Icon: Instagram },
  { label: 'YouTube', href: 'https://www.youtube.com', Icon: Youtube },
  { label: 'Facebook', href: 'https://www.facebook.com', Icon: Facebook },
];

export const SUPPORT_EMAIL = 'support@quickcover.example';
export const SUPPORT_LOCATION = 'Bengaluru, Karnataka, India';

/* -------------------------------------------------------------------------- */
/*  MainNavbar (AppHeader)                                                    */
/* -------------------------------------------------------------------------- */

interface AppHeaderProps {
  route: PageRoute;
  onNavigate: (r: PageRoute) => void;
  onOpenLogin: () => void;
  onRenewPolicy: () => void;
  onGetQuote: () => void;
  language: LanguageOption;
  onSelectLanguage: (l: LanguageOption) => void;
  signedInUser: string | null;
}

export function AppHeader({
  route,
  onNavigate,
  onOpenLogin,
  onRenewPolicy,
  onGetQuote,
  language,
  onSelectLanguage,
  signedInUser,
}: AppHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useUiStore();
  const copy = useCopy();
  const langRootRef = useRef<HTMLDivElement>(null);
  const a11yRootRef = useRef<HTMLDivElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('a11y-large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    document.documentElement.classList.toggle('a11y-high-contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.lang = language.code.toLowerCase();
    document.documentElement.dir = language.rtl ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!langRootRef.current?.contains(target)) setLangOpen(false);
      if (!a11yRootRef.current?.contains(target)) setA11yOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setA11yOpen(false);
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Close transient mobile drawer whenever navigation changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [route]);

  const filteredLangs = LANGUAGES_14.filter(
    (l) =>
      l.name.toLowerCase().includes(langQuery.toLowerCase()) ||
      l.native.toLowerCase().includes(langQuery.toLowerCase()),
  );

  const go = (r: PageRoute) => {
    onNavigate(r);
    setMobileOpen(false);
  };

  const localizedMegaGroups: MegaMenuGroup[] = INSURANCE_MEGA_GROUPS.map((group) => ({
    ...group,
    links: group.links.map((link) => ({
      ...link,
      label: translateUiLabel(link.label, language.code),
    })),
  }));

  const mobileItems: MobileNavItem[] = [
    { id: 'home', label: copy.navHome, icon: HomeIcon, active: route === 'home', onClick: () => go('home') },
    { id: 'insurance', label: copy.navInsurance, icon: LayoutGrid, active: route === 'insurance', onClick: () => go('insurance') },
    { id: 'claims', label: copy.navClaims, icon: FileCheck2, active: route === 'claims', onClick: () => go('claims') },
    { id: 'trackClaim', label: copy.trackClaim, icon: Shield, active: route === 'trackClaim', onClick: () => go('trackClaim') },
    { id: 'calculators', label: copy.navCalculators, icon: Calculator, active: route === 'calculators', onClick: () => go('calculators') },
    { id: 'resources', label: copy.navResources, icon: BookOpen, active: route === 'resources' || route === 'glossary', onClick: () => go('resources') },
    { id: 'about', label: copy.navAbout, icon: BookMarked, active: route === 'about', onClick: () => go('about') },
    ...(signedInUser
      ? [{ id: 'portal', label: copy.myPolicies, icon: UserCircle2, active: route === 'portal', onClick: () => go('portal') }]
      : []),
  ];

  return (
    <>
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main');
          if (!main) return;
          main.focus({ preventScroll: true });
          main.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary"
      >
        Skip to main content
      </a>

      <header
        data-scrolled={scrolled ? 'true' : 'false'}
        className={cx(
          'sticky top-0 z-40 w-full border-b border-border bg-surface transition-shadow',
          scrolled && 'shadow-[var(--shadow-card)]',
        )}
      >
        {/* Utility strip */}
        <div className="border-b border-border/80 bg-background text-xs text-body">
          <div className="flex min-h-11 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
            <div className="hidden items-center gap-3 md:flex">
              <button type="button" onClick={() => go('utilities')} className="inline-flex min-h-11 cursor-pointer items-center font-medium transition-colors hover:text-heading">
                {copy.freeVehicleChecks}
              </button>
            </div>

            <div className="ml-auto flex items-center gap-3 sm:gap-4">
              {/* Language selector */}
              <div
                className="relative"
                ref={langRootRef}
                onBlur={(e) => {
                  if (!langRootRef.current?.contains(e.relatedTarget as Node | null)) setLangOpen(false);
                }}
              >
                <button
                  type="button"
                  aria-expanded={langOpen}
                  aria-controls="lang-popover"
                  aria-label={`Select preferred language (current: ${language.name})`}
                  onClick={() => {
                    setLangOpen((v) => !v);
                    setA11yOpen(false);
                  }}
                  className="inline-flex h-11 cursor-pointer items-center gap-1 font-semibold transition-colors hover:text-heading"
                >
                  <Languages className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} aria-hidden="true" />
                  <span>{language.code}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </button>

                {langOpen && (
                  <div
                    id="lang-popover"
                    data-no-translate
                    className="fixed inset-x-4 top-[124px] z-50 w-auto space-y-2.5 rounded-card border border-border bg-surface p-3 shadow-dialog sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72"
                  >
                    <p className="px-1 text-xs font-bold text-heading">{copy.selectLanguageTitle}</p>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" aria-hidden="true" />
                      <input
                        type="search"
                        value={langQuery}
                        onChange={(e) => setLangQuery(e.target.value)}
                        placeholder={copy.searchLanguage}
                        aria-label="Search language"
                        className="min-h-11 w-full rounded-xl border border-border bg-background pl-8 pr-3 text-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                    </div>
                    <div className="grid max-h-56 grid-cols-1 gap-1 overflow-y-auto">
                      {filteredLangs.length === 0 ? (
                        <p className="py-3 text-center text-xs text-muted">{copy.noLanguageFound}</p>
                      ) : (
                        filteredLangs.map((l) => {
                          const translated = hasLocalizedCopy(l.code);
                          const selected = language.code === l.code;
                          return (
                            <button
                              key={l.code}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                onSelectLanguage(l);
                                setLangOpen(false);
                                setLangQuery('');
                              }}
                              className={cx(
                                'flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors',
                                selected
                                  ? 'border border-primary bg-primary-soft font-bold text-heading'
                                  : 'text-body hover:bg-background',
                              )}
                            >
                              <span>
                                {l.native}
                                {!translated && <span className="ml-1.5 text-[9px] text-muted">(EN fallback)</span>}
                              </span>
                              <span className="text-[10px] font-bold text-muted">{l.rtl ? 'RTL' : l.code}</span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Light / Dark theme toggle with animated View Transition wipe */}
              <button
                type="button"
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                aria-pressed={theme === 'dark'}
                onClick={toggleTheme}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap font-semibold transition-colors hover:text-heading"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{theme === 'dark' ? copy.light : copy.dark}</span>
              </button>

              {/* Accessibility controls */}
              <div
                className="relative"
                ref={a11yRootRef}
                onBlur={(e) => {
                  if (!a11yRootRef.current?.contains(e.relatedTarget as Node | null)) setA11yOpen(false);
                }}
              >
                <button
                  type="button"
                  aria-expanded={a11yOpen}
                  aria-controls="a11y-popover"
                  onClick={() => {
                    setA11yOpen((v) => !v);
                    setLangOpen(false);
                  }}
                  className="inline-flex h-11 cursor-pointer items-center gap-1 font-semibold transition-colors hover:text-heading"
                >
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span className="hidden sm:inline">{copy.accessibility}</span>
                  <span className="sm:hidden">{copy.display}</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {a11yOpen && (
                  <div
                    id="a11y-popover"
                    className="fixed inset-x-4 top-[124px] z-50 w-auto space-y-2 rounded-card border border-border bg-surface p-3 shadow-dialog sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-60"
                  >
                    <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-muted">{copy.displayControls}</p>
                    <button
                      type="button"
                      aria-pressed={largeText}
                      onClick={() => setLargeText((v) => !v)}
                      className={cx(
                        'flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors',
                        largeText
                          ? 'border-primary bg-primary-soft text-heading'
                          : 'border-border bg-background text-body hover:bg-surface-secondary',
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Type className="h-3.5 w-3.5" aria-hidden="true" /> {copy.largerText}
                      </span>
                      <span>{largeText ? 'ON' : 'OFF'}</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={highContrast}
                      onClick={() => setHighContrast((v) => !v)}
                      className={cx(
                        'flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors',
                        highContrast
                          ? 'border-primary bg-primary-soft text-heading'
                          : 'border-border bg-background text-body hover:bg-surface-secondary',
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Contrast className="h-3.5 w-3.5" aria-hidden="true" /> {copy.highContrast}
                      </span>
                      <span>{highContrast ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main navigation bar — 76px */}
        <div className="relative flex h-[76px] w-full items-center justify-between gap-2 px-4 sm:px-6 lg:gap-3 lg:px-10 xl:px-14 2xl:px-16">
          <button
            type="button"
            onClick={() => go('home')}
            className="group flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5"
            aria-label="QuickCover Insurance — Home"
          >
            <QuickCoverLogo size="md" />
            <span className="flex flex-col text-left leading-none">
              <span className="font-display text-[19px] font-bold tracking-tight text-heading">
                Quick<span className="text-brand-deep">Cover</span>
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-muted">Insurance</span>
            </span>
          </button>

          <nav
            aria-label="Primary"
            className="relative hidden items-center gap-0.5 rounded-full border border-border/80 bg-surface-secondary/75 p-1 lg:flex"
          >
            <button
              type="button"
              aria-current={route === 'home' ? 'page' : undefined}
              onClick={() => go('home')}
              className={navPillClass(route === 'home')}
            >
              {copy.navHome}
            </button>
            <MegaMenu
              id="insurance-mega"
              label={copy.navInsurance}
              groups={localizedMegaGroups}
              active={route === 'insurance'}
              footer={
                <>
                  <span className="font-semibold text-body">
                    Not sure which cover fits? <span className="font-normal text-muted">Compare categories and understand what each plan covers.</span>
                  </span>
                  <a
                    href="#/insurance"
                    className="inline-flex items-center gap-1 font-bold text-heading transition-colors hover:text-brand-deep"
                  >
                    {copy.viewAllInsurance}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </>
              }
            />
            {PRIMARY_NAV.filter((item) => item.id !== 'home').map((item) => {
              const active = route === item.id || Boolean(item.also?.includes(route));
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={route === item.id ? 'page' : undefined}
                  onClick={() => go(item.id)}
                  className={navPillClass(active)}
                >
                  {translateUiLabel(item.label, language.code)}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onRenewPolicy}
              aria-label="Renew Policy"
              title="Renew Policy"
              className="hidden h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold text-body transition-colors hover:bg-primary-soft hover:text-heading lg:inline-flex xl:px-3"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">{copy.renewPolicy}</span>
            </button>

            <button
              type="button"
              onClick={() => go('trackClaim')}
              aria-label="Track Claim"
              title="Track Claim"
              aria-current={route === 'trackClaim' ? 'page' : undefined}
              className={cx(
                'hidden h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold transition-colors lg:inline-flex xl:px-3',
                route === 'trackClaim'
                  ? 'bg-primary-soft text-heading'
                  : 'text-body hover:bg-primary-soft hover:text-heading',
              )}
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">{copy.trackClaim}</span>
            </button>

            {signedInUser ? (
              <button
                type="button"
                onClick={() => go('portal')}
                aria-label="My Policies"
                aria-current={route === 'portal' ? 'page' : undefined}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-navy px-3 text-[13px] font-bold text-primary transition-colors hover:bg-navy-secondary xl:px-4"
              >
                <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline">{copy.myPolicies}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                aria-label="Login to customer portal"
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-[13px] font-bold text-heading transition-colors hover:border-primary hover:bg-primary-soft xl:px-4"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline">{copy.login}</span>
              </button>
            )}

            <div className="hidden sm:block">
              <PrimaryButton size="sm" onClick={onGetQuote} rightIcon={<ArrowRight className="h-4 w-4" />}>
                <span className="whitespace-nowrap">{copy.getQuote}</span>
              </PrimaryButton>
            </div>

            <button
              ref={mobileToggleRef}
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-heading lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <MobileNavigation
          id="mobile-nav"
          open={mobileOpen}
          items={mobileItems}
          onNavigate={() => setMobileOpen(false)}
          primaryAction={{
            label: 'Get a Quote',
            onClick: () => {
              onGetQuote();
            },
          }}
          footer={
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onRenewPolicy();
                }}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-bold text-heading transition-colors hover:border-primary hover:bg-primary-soft"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Renew Policy
              </button>
            </div>
          }
        />
      </header>
    </>
  );
}

/**
 * Spec names for the global navigation shell. `AppHeader` implements the
 * MainNavbar and `AppFooter` implements the site Footer.
 */
export const MainNavbar = AppHeader;
export const Footer = AppFooter;

/* -------------------------------------------------------------------------- */
/*  Footer                                                                    */
/* -------------------------------------------------------------------------- */

interface AppFooterProps {
  onNavigate: (r: PageRoute) => void;
  onRenewPolicy: () => void;
}

const footerLinkClass =
  'inline-flex min-h-11 cursor-pointer items-center break-words text-left text-[13px] text-[#8ea99b] transition-colors hover:text-[#f29a63] sm:min-h-0 sm:py-1';

export function AppFooter({ onNavigate, onRenewPolicy }: AppFooterProps) {
  const languageCode = useUiStore((s) => s.languageCode);
  const copy = useCopy();
  const columnTitleMap: Record<string, string> = {
    Insurance: copy.footerInsurance,
    Support: copy.footerSupport,
    Company: copy.footerCompany,
    Resources: copy.footerResources,
  };
  return (
    <footer className="mt-auto border-t border-[#17523a] bg-navy text-[#c6d6cd]">
      <div className="w-full px-4 py-12 sm:px-6 lg:px-10 lg:py-14 xl:px-14 2xl:px-16">
        {/* Brand intro */}
        <div className="flex flex-col gap-4 border-b border-[#17523a] pb-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2.5"
              aria-label="QuickCover Insurance — Home"
            >
              <QuickCoverLogo size="md" />
              <span className="font-display text-lg font-bold text-white">
                Quick<span className="text-primary">Cover</span> Insurance
              </span>
            </button>
            <p className="max-w-xl text-sm leading-relaxed text-[#8ea99b]">
              {copy.footerTagline}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#17523a] bg-navy-secondary px-3 py-1.5 text-xs font-medium text-[#c6d6cd]">
            <Shield className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {copy.demoPlatform}
          </span>
        </div>

        {/* Exactly four footer columns */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 pb-10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="min-w-0">
              <h3 className="mb-3 font-display text-xs font-semibold text-white">{columnTitleMap[col.title] ?? col.title}</h3>
              <ul className="flex flex-col">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <a href={link.href} className={cx(footerLinkClass, 'break-words')}>
                        {translateUiLabel(link.label, languageCode)}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (link.action === 'renew') onRenewPolicy();
                          else if (link.route) onNavigate(link.route);
                        }}
                        className={footerLinkClass}
                      >
                        {translateUiLabel(link.label, languageCode)}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact + social + legal */}
        <div className="space-y-5 border-t border-[#17523a] pt-6 text-xs leading-relaxed text-[#8ea99b]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <ul className="flex flex-col gap-2 text-xs text-[#c6d6cd] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
              <li>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex min-h-11 items-center gap-2 break-all transition-colors hover:text-[#f29a63] sm:min-h-0">
                  <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {SUPPORT_EMAIL}
                </a>
              </li>
              <li className="inline-flex min-h-11 items-center gap-2 sm:min-h-0">
                <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {SUPPORT_LOCATION}
              </li>
            </ul>
            <div className="flex flex-wrap items-center gap-2">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (external platform homepage — official QuickCover profile not yet configured)`}
                  title={`${label} — external platform; official profile not yet configured`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#17523a] bg-navy-secondary text-[#c6d6cd] transition-colors hover:border-primary hover:text-[#f29a63]"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <p className="flex items-start gap-1.5">
            <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Regulatory disclosure: QuickCover is a demonstration insurance platform. Quotes shown without live insurer
              integration are indicative estimates; coverage, premiums and policy issuance are subject to the authorised
              insurer&apos;s underwriting and policy wording. Portal data is stored locally in this browser. QuickCover does
              not claim to be an insurer, intermediary or registered corporate agent, and no registration number is
              displayed because none has been verified. Contact details above are demonstration channels until an
              authorised entity&apos;s verified details are published.
            </span>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>{copy.footerCopyright}</p>
            <p>Social icons link to external platform homepages until official profiles are verified.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
