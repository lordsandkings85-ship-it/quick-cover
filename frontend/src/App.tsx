import { Suspense, lazy, useEffect, useState } from 'react';
import { AppHeader, AppFooter, type PageRoute } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageTransition } from './components/three/PageTransition';
import { DashboardSkeleton, GlobalLoader } from './components/three/GlobalLoader';
import { ToastContainer } from './components/three/ToastContainer';
import { ScrollProgressBar } from './components/motion/GsapMotion';
import { CookieConsent } from './components/ui';
import { FullSiteTranslator } from './components/FullSiteTranslator';
import { StaffAuthGate, type StaffPortalKind, type StaffSession } from './components/StaffAuthGate';
import { QuoteRequest } from './lib/types';
import { LoginModal, QuoteModal, BackToTopButton } from './components/Modals';
import { ProductTabId } from './data/insuranceData';
import { PRODUCT_DETAILS, type ProductSlug } from './data/productCatalogDetails';
import { LANGUAGES_14, LanguageOption } from './data/extendedFeatures';
import {
  AppState,
  loadAppState,
  saveAppState,
  PolicyRecord,
  ClaimItem,
  TicketItem,
  getDateHelpers,
} from './lib/store';
import { useUiStore } from './lib/uiStore';
import { applyRouteSeo } from './lib/seo';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const InsuranceOverviewPage = lazy(() =>
  import('./pages/InsurancePages').then((m) => ({ default: m.InsuranceOverviewPage })),
);
const InsuranceDetailPage = lazy(() =>
  import('./pages/InsurancePages').then((m) => ({ default: m.InsuranceDetailPage })),
);
const ClaimsPage = lazy(() => import('./pages/ClaimsPage').then((m) => ({ default: m.ClaimsPage })));
const ClaimTrackPage = lazy(() => import('./pages/ClaimTrackPage').then((m) => ({ default: m.ClaimTrackPage })));
const UtilitiesPage = lazy(() => import('./pages/UtilitiesPage').then((m) => ({ default: m.UtilitiesPage })));
const CalculatorsPage = lazy(() => import('./pages/CalculatorsPage').then((m) => ({ default: m.CalculatorsPage })));
const ResourcesPage = lazy(() => import('./pages/ResourcesPages').then((m) => ({ default: m.ResourcesPage })));
const GlossaryPage = lazy(() => import('./pages/ResourcesPages').then((m) => ({ default: m.GlossaryPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const AdminControlCenter = lazy(() =>
  import('./admin/AdminControlCenter').then((m) => ({ default: m.AdminControlCenter })),
);
const EmployeePortalApp = lazy(() =>
  import('./workforce/employee/EmployeePortalApp').then((m) => ({ default: m.EmployeePortalApp })),
);
const AgentPortalApp = lazy(() =>
  import('./workforce/agent/AgentPortalApp').then((m) => ({ default: m.AgentPortalApp })),
);
const ContactPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.ContactPage })));
const FaqPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.FaqPage })));
const GrievancePage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.GrievancePage })));
const PrivacyPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.TermsPage })));
const NotFoundPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.NotFoundPage })));
const QuoteWizardPage = lazy(() => import('./pages/WorkflowPages').then((m) => ({ default: m.QuoteWizardPage })));
const QuoteResultsPage = lazy(() => import('./pages/WorkflowPages').then((m) => ({ default: m.QuoteResultsPage })));
const ProposalPage = lazy(() => import('./pages/WorkflowPages').then((m) => ({ default: m.ProposalPage })));
const PaymentPage = lazy(() => import('./pages/WorkflowPages').then((m) => ({ default: m.PaymentPage })));
const PolicyDetailPage = lazy(() => import('./pages/WorkflowPages').then((m) => ({ default: m.PolicyDetailPage })));
const RenewalsPage = lazy(() => import('./pages/WorkflowPages').then((m) => ({ default: m.RenewalsPage })));
const CustomerPortalApp = lazy(() =>
  import('./customer/pages/CustomerPortalApp').then((m) => ({ default: m.CustomerPortalApp })),
);
const CustomerAuthPage = lazy(() =>
  import('./customer/pages/AuthPages').then((m) => ({ default: m.CustomerAuthPage })),
);
import QuickCoverPreloader from './components/three/QuickCoverPreloader';

function shouldShowIntroForUrl(rawHash?: string): boolean {
  if (typeof window === 'undefined') return false;
  const hash = rawHash ?? window.location.hash ?? '#/';
  const cleanHash = hash.replace(/^#/, '').split('?')[0].replace(/\/+$/, '') || '/';
  if (hash.includes('intro=1') || window.location.search.includes('intro=1')) return true;
  return cleanHash === '/';
}
import type { CustomerSection } from './customer/types';

interface ParsedRoute {
  route: PageRoute;
  productSlug: ProductSlug | null;
  paramId?: string | null;
  rawHash: string;
}

interface ResolvedHash extends ParsedRoute {
  /** Present when a legacy route was requested and should be replaced in history. */
  redirectTo?: string;
}

const SIMPLE_ROUTES: Record<string, PageRoute> = {
  '': 'home',
  '/': 'home',
  '/insurance': 'insurance',
  '/claims': 'claims',
  '/claims/track': 'trackClaim',
  '/calculators': 'calculators',
  '/resources': 'resources',
  '/resources/glossary': 'glossary',
  '/about': 'about',
  '/contact': 'contact',
  '/faq': 'faq',
  '/grievance': 'grievance',
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/not-found': 'notFound',
  '/utilities': 'utilities',
  '/portal': 'portal',
  '/admin': 'admin',
  '/employee': 'employee',
  '/agent': 'agent',
  '/quote': 'quote',
  '/quote/results': 'quoteResults',
  '/renewals': 'renewals',
  '/login': 'auth',
  '/register': 'auth',
  '/verify-otp': 'auth',
  '/forgot-password': 'auth',
  '/account/recovery': 'auth',
  '/customer': 'portal',
};

/** Canonical hash for every PageRoute (spec uses `#/...` routes). */
const ROUTE_TO_HASH: Record<PageRoute, string> = {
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
  utilities: '#/utilities',
  portal: '#/portal',
  admin: '#/admin',
  employee: '#/employee',
  agent: '#/agent',
  quote: '#/quote',
  quoteResults: '#/quote/results',
  proposal: '#/quote',
  payment: '#/quote',
  policyDetail: '#/portal',
  renewals: '#/renewals',
  auth: '#/login',
  notFound: '#/not-found',
};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

function scrollToTop(smooth = false) {
  window.scrollTo({ top: 0, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
}

function resolveHash(rawHash: string): ResolvedHash {
  const safe = rawHash && rawHash.startsWith('#') ? rawHash : '#/';
  const withoutHash = safe.slice(1);
  const queryIndex = withoutHash.indexOf('?');
  const pathPart = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);
  const query = queryIndex === -1 ? '' : withoutHash.slice(queryIndex);
  const cleaned = pathPart.replace(/\/+$/, '') || '/';

  // Legacy aliases: /products*, /404 → canonical routes (history replaced, no duplicate route).
  if (cleaned === '/products') {
    return {
      route: 'insurance',
      productSlug: null,
      rawHash: `#/insurance${query}`,
      redirectTo: `#/insurance${query}`,
    };
  }
  const legacyProduct = cleaned.match(/^\/products\/([a-z]+)$/);
  if (legacyProduct) {
    const slug = legacyProduct[1];
    if (slug in PRODUCT_DETAILS) {
      return {
        route: 'insurance',
        productSlug: slug as ProductSlug,
        rawHash: `#/insurance/${slug}${query}`,
        redirectTo: `#/insurance/${slug}${query}`,
      };
    }
    return { route: 'notFound', productSlug: null, rawHash: `#/not-found${query}`, redirectTo: `#/not-found${query}` };
  }
  if (cleaned === '/404') {
    return { route: 'notFound', productSlug: null, rawHash: `#/not-found${query}`, redirectTo: `#/not-found${query}` };
  }

  if (cleaned in SIMPLE_ROUTES) {
    return { route: SIMPLE_ROUTES[cleaned], productSlug: null, rawHash: safe };
  }

  const insuranceMatch = cleaned.match(/^\/insurance\/([a-z]+)$/);
  if (insuranceMatch && insuranceMatch[1] in PRODUCT_DETAILS) {
    return { route: 'insurance', productSlug: insuranceMatch[1] as ProductSlug, rawHash: safe };
  }

  const propMatch = cleaned.match(/^\/proposal\/([^/]+)$/);
  if (propMatch) return { route: 'proposal', productSlug: null, paramId: decodeURIComponent(propMatch[1]), rawHash: safe };
  const payMatch = cleaned.match(/^\/payment\/([^/]+)$/);
  if (payMatch) return { route: 'payment', productSlug: null, paramId: decodeURIComponent(payMatch[1]), rawHash: safe };
  const polMatch = cleaned.match(/^\/policy\/([^/]+)$/);
  if (polMatch) return { route: 'policyDetail', productSlug: null, paramId: decodeURIComponent(polMatch[1]), rawHash: safe };

  if (cleaned.startsWith('/portal/')) return { route: 'portal', productSlug: null, rawHash: safe };
  if (cleaned.startsWith('/customer/')) {
    const seg = cleaned.split('/')[2] || 'dashboard';
    return { route: 'portal', productSlug: null, paramId: seg, rawHash: safe };
  }
  if (cleaned.startsWith('/admin/')) return { route: 'admin', productSlug: null, rawHash: safe };
  if (cleaned.startsWith('/employee/')) return { route: 'employee', productSlug: null, rawHash: safe };
  if (cleaned.startsWith('/agent/')) return { route: 'agent', productSlug: null, rawHash: safe };

  return { route: 'notFound', productSlug: null, rawHash: safe };
}

function normaliseLocation(): ParsedRoute {
  const resolved = resolveHash(window.location.hash);
  if (resolved.redirectTo) {
    const { pathname, search } = window.location;
    window.history.replaceState(null, '', `${pathname}${search}${resolved.redirectTo}`);
    return { route: resolved.route, productSlug: resolved.productSlug, paramId: resolved.paramId, rawHash: resolved.redirectTo };
  }
  return { route: resolved.route, productSlug: resolved.productSlug, paramId: resolved.paramId, rawHash: resolved.rawHash };
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [parsed, setParsed] = useState<ParsedRoute>(() => {
    const resolved = resolveHash(window.location.hash);
    return {
      route: resolved.route,
      productSlug: resolved.productSlug,
      paramId: resolved.paramId,
      rawHash: resolved.redirectTo ?? resolved.rawHash,
    };
  });
  const [activeTab, setActiveTab] = useState<ProductTabId>('car');
  const [quoteRequest, setQuoteRequest] = useState<QuoteRequest | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [customerToken, setCustomerToken] = useState<string | undefined>(undefined);
  const [staffSessions, setStaffSessions] = useState<Partial<Record<StaffPortalKind, StaffSession>>>({});
  const [showIntro, setShowIntro] = useState<boolean>(() => shouldShowIntroForUrl());
  const {
    languageCode,
    setLanguageCode,
    loaderActive,
    loaderVariant,
    loaderMessage,
    loaderProgress,
    showLoader,
    hideLoader,
    intendedRedirect,
    setIntendedRedirect,
    pushToast,
  } = useUiStore();
  const language: LanguageOption =
    LANGUAGES_14.find((l) => l.code === languageCode) ?? LANGUAGES_14[0];
  const setLanguage = (next: LanguageOption) => setLanguageCode(next.code, next.rtl);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    setParsed(normaliseLocation());

    const onHash = () => {
      const next = normaliseLocation();
      setParsed(next);
      if (next.rawHash.includes('intro=1')) setShowIntro(true);
      scrollToTop(false);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    applyRouteSeo(parsed.route, parsed.productSlug);
  }, [parsed]);

  const navigateHash = (hash: string) => {
    const target = resolveHash(hash);
    const canonical = target.redirectTo ?? hash;

    if (window.location.hash !== canonical) {
      window.location.hash = canonical;
    }
    setParsed({ route: target.route, productSlug: target.productSlug, paramId: target.paramId, rawHash: canonical });
    scrollToTop(true);
  };

  const navigate = (next: PageRoute) => {
    navigateHash(ROUTE_TO_HASH[next] ?? '#/not-found');
  };

  const scrollToQuoteStudio = () => {
    const tryScroll = (attemptsLeft: number) => {
      const el = document.getElementById('quote-studio');
      if (el) {
        el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        return;
      }
      if (attemptsLeft > 0) window.setTimeout(() => tryScroll(attemptsLeft - 1), 60);
    };
    tryScroll(50);
  };

  const handleHeaderRenewPolicy = () => {
    setActiveTab('renewals');
    const onHome = parsed.route === 'home';
    if (!onHome) navigateHash('#/');
    window.setTimeout(scrollToQuoteStudio, onHome ? 0 : 150);
  };

  const handleGetQuote = () => {
    const onHome = parsed.route === 'home';
    if (!onHome) navigateHash('#/');
    window.setTimeout(scrollToQuoteStudio, onHome ? 0 : 150);
  };

  const handleIssuePolicy = (policy: PolicyRecord) => {
    showLoader('policy', 'Saving policy draft locally...');
    window.setTimeout(() => {
      setState((prev) => ({ ...prev, policies: [policy, ...prev.policies] }));
      showLoader('success', `Local draft ${policy.id} saved.`);
      window.setTimeout(() => {
        hideLoader();
        pushToast('success', `Local policy draft ${policy.id} saved to your dashboard.`);
      }, 650);
    }, 450);
  };

  const handleResolveTicket = (id: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === id ? { ...t, status: 'Resolved', updatedAt: 'Just now' } : t,
      ),
    }));
    pushToast('success', `Ticket ${id} marked Resolved.`);
  };

  const handleRenewPolicy = (id: string) => {
    const { todayStr, addYearsStr } = getDateHelpers();
    setState((prev) => ({
      ...prev,
      policies: prev.policies.map((p) =>
        p.id === id ? { ...p, validFrom: todayStr(), validTill: addYearsStr(1), status: 'Active' } : p,
      ),
    }));
    pushToast('success', `Policy ${id} renewed locally for 1 year.`);
  };

  const handleToggleMandate = (id: string) => {
    setState((prev) => ({
      ...prev,
      policies: prev.policies.map((p) => (p.id === id ? { ...p, autoPay: !p.autoPay } : p)),
    }));
  };

  const handleUpdateNominee = (id: string, nominee: string) => {
    setState((prev) => ({
      ...prev,
      policies: prev.policies.map((p) => (p.id === id ? { ...p, nominee } : p)),
    }));
    pushToast('info', `Nominee updated on ${id}.`);
  };

  const handleAddClaim = (claim: ClaimItem) => {
    setState((prev) => ({ ...prev, claims: [claim, ...prev.claims] }));
    pushToast('success', `Claim ${claim.id} registered.`);
  };

  const handleAdvanceClaim = (id: string) => {
    const stages: Record<1 | 2 | 3 | 4, { stage: 1 | 2 | 3 | 4; status: ClaimItem['status'] }> = {
      1: { stage: 2, status: 'Inspection In Progress' },
      2: { stage: 3, status: 'Approved' },
      3: { stage: 4, status: 'Settled' },
      4: { stage: 4, status: 'Settled' },
    };
    setState((prev) => ({
      ...prev,
      claims: prev.claims.map((c) => {
        if (c.id !== id) return c;
        const next = stages[c.stage];
        return { ...c, stage: next.stage, status: next.status, updatedAt: 'Just now' };
      }),
    }));
  };

  const handleAddTicket = (ticket: TicketItem) => {
    setState((prev) => ({ ...prev, tickets: [ticket, ...prev.tickets] }));
    pushToast('success', `Support ticket ${ticket.id} created.`);
  };

  const handleOpenLogin = (redirectHash?: string) => {
    if (redirectHash) setIntendedRedirect(redirectHash);
    setLoginOpen(true);
  };

  const handleLoginSuccess = (phone: string, accessToken?: string) => {
    setCustomerToken(accessToken);
    setState((prev) => ({
      ...prev,
      user: prev.user?.phone === phone ? prev.user : { phone, name: 'Policyholder', email: '', city: 'Bengaluru' },
    }));
    const target = intendedRedirect || '#/portal';
    setIntendedRedirect(null);
    pushToast('success', 'Signed in to local customer portal.');
    navigateHash(target);
  };

  const isDashboardRoute =
    parsed.route === 'admin' || parsed.route === 'employee' || parsed.route === 'agent' || parsed.route === 'portal';

  const isSeparateInternalPortal =
    parsed.route === 'admin' || parsed.route === 'employee' || parsed.route === 'agent';

  const handleStaffAuthenticated = (session: StaffSession) => {
    setStaffSessions((prev) => ({ ...prev, [session.portal]: session }));
    const label =
      session.portal === 'admin' ? 'Admin Console' : session.portal === 'agent' ? 'Agent Portal' : 'Employee Portal';
    pushToast('success', `Signed in to ${label}.`);
  };

  const handleStaffSignOut = (portal: StaffPortalKind) => {
    setStaffSessions((prev) => {
      const next = { ...prev };
      delete next[portal];
      return next;
    });
    const label = portal === 'admin' ? 'Admin Console' : portal === 'agent' ? 'Agent Portal' : 'Employee Portal';
    pushToast('info', `Signed out of ${label}.`);
  };

  if (isSeparateInternalPortal) {
    const portalKind: StaffPortalKind =
      parsed.route === 'admin' ? 'admin' : parsed.route === 'agent' ? 'agent' : 'employee';
    const activeSession = staffSessions[portalKind] ?? null;
    return (
      <ErrorBoundary>
        <StaffAuthGate
          portal={portalKind}
          session={activeSession}
          onAuthenticated={handleStaffAuthenticated}
          onSignOut={handleStaffSignOut}
        >
          <Suspense fallback={<DashboardSkeleton />}>
            {portalKind === 'admin' ? (
              <AdminControlCenter
                state={state}
                accessToken={activeSession?.accessToken}
                onAdvanceClaim={handleAdvanceClaim}
                onRenewPolicy={handleRenewPolicy}
                onResolveTicket={handleResolveTicket}
              />
            ) : portalKind === 'agent' ? (
              <AgentPortalApp
                state={state}
                accessToken={activeSession?.accessToken}
                onNavigate={navigate}
              />
            ) : (
              <EmployeePortalApp
                state={state}
                accessToken={activeSession?.accessToken}
                onAdvanceClaim={handleAdvanceClaim}
                onResolveTicket={handleResolveTicket}
              />
            )}
          </Suspense>
        </StaffAuthGate>
        <ToastContainer />
      </ErrorBoundary>
    );
  }

  const transitionKey = parsed.route === 'insurance' && parsed.productSlug ? `insurance-${parsed.productSlug}` : parsed.route;

  return (
    <ErrorBoundary>
      <ScrollProgressBar />
      <div className="min-h-[100svh] flex flex-col bg-background text-body">
        <AppHeader
          route={parsed.route}
          onNavigate={navigate}
          onOpenLogin={() => handleOpenLogin('#/portal')}
          onRenewPolicy={handleHeaderRenewPolicy}
          onGetQuote={handleGetQuote}
          language={language}
          onSelectLanguage={setLanguage}
          signedInUser={state.user?.phone ?? null}
        />

        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          <Suspense
            fallback={
              isDashboardRoute ? (
                <DashboardSkeleton />
              ) : (
                <div className="py-24 text-center text-sm font-medium text-muted">Loading page…</div>
              )
            }
          >
            <PageTransition routeKey={transitionKey}>
              {parsed.route === 'home' && (
                <HomePage
                  activeTab={activeTab}
                  onChangeTab={setActiveTab}
                  onSubmitQuote={(req) => setQuoteRequest(req)}
                  onNavigate={navigate}
                  onOpenLogin={() => handleOpenLogin('#/portal')}
                  languageCode={language.code}
                />
              )}

              {parsed.route === 'insurance' &&
                (parsed.productSlug ? (
                  <InsuranceDetailPage
                    slug={parsed.productSlug}
                    onNavigate={navigate}
                    onSubmitQuote={(req) => setQuoteRequest(req)}
                  />
                ) : (
                  <InsuranceOverviewPage onNavigate={navigate} />
                ))}

              {parsed.route === 'claims' && (
                <ClaimsPage
                  policies={state.policies}
                  claims={state.claims}
                  tickets={state.tickets}
                  onAddClaim={handleAddClaim}
                  onAdvanceClaim={handleAdvanceClaim}
                  onAddTicket={handleAddTicket}
                  onCancelMandate={handleToggleMandate}
                  onNavigate={navigate}
                />
              )}
              {parsed.route === 'trackClaim' && <ClaimTrackPage onNavigate={navigate} />}
              {parsed.route === 'utilities' && <UtilitiesPage />}
              {parsed.route === 'calculators' && <CalculatorsPage onNavigate={navigate} />}
              {parsed.route === 'resources' && <ResourcesPage onNavigate={navigate} />}
              {parsed.route === 'glossary' && <GlossaryPage onNavigate={navigate} />}
              {parsed.route === 'about' && <AboutPage onNavigate={navigate} />}
              {parsed.route === 'contact' && <ContactPage onNavigate={navigate} />}
              {parsed.route === 'faq' && <FaqPage onNavigate={navigate} />}
              {parsed.route === 'grievance' && <GrievancePage onNavigate={navigate} />}
              {parsed.route === 'privacy' && <PrivacyPage onNavigate={navigate} />}
              {parsed.route === 'terms' && <TermsPage onNavigate={navigate} />}
              {parsed.route === 'quote' && <QuoteWizardPage onNavigateHash={navigateHash} />}
              {parsed.route === 'quoteResults' && <QuoteResultsPage onNavigateHash={navigateHash} />}
              {parsed.route === 'proposal' && (
                <ProposalPage proposalId={parsed.paramId || 'PRP-DRAFT'} onNavigateHash={navigateHash} />
              )}
              {parsed.route === 'payment' && (
                <PaymentPage proposalId={parsed.paramId || 'PRP-DRAFT'} onNavigateHash={navigateHash} />
              )}
              {parsed.route === 'policyDetail' && (
                <PolicyDetailPage
                  policyId={parsed.paramId || ''}
                  policies={state.policies}
                  onNavigateHash={navigateHash}
                />
              )}
              {parsed.route === 'renewals' && (
                <RenewalsPage
                  policies={state.policies}
                  onRenewPolicy={handleRenewPolicy}
                  onNavigateHash={navigateHash}
                />
              )}
              {parsed.route === 'auth' && (
                <CustomerAuthPage
                  mode={
                    parsed.rawHash.includes('register')
                      ? 'register'
                      : parsed.rawHash.includes('verify-otp')
                        ? 'verify-otp'
                        : parsed.rawHash.includes('forgot-password')
                          ? 'forgot-password'
                          : parsed.rawHash.includes('recovery')
                            ? 'recovery'
                            : 'login'
                  }
                  onLoginSuccess={handleLoginSuccess}
                  onNavigateHash={navigateHash}
                />
              )}
              {parsed.route === 'portal' &&
                (state.user ? (
                  <CustomerPortalApp
                    initialSection={
                      (['dashboard', 'policies', 'claims', 'renewals', 'payments', 'documents', 'support', 'notifications', 'profile', 'security'].includes(
                        parsed.paramId || '',
                      )
                        ? (parsed.paramId as CustomerSection)
                        : 'dashboard')
                    }
                    accessToken={customerToken}
                    user={state.user}
                    policies={state.policies}
                    claims={state.claims}
                    tickets={state.tickets}
                    onUpdateUser={(u) => setState((prev) => ({ ...prev, user: u }))}
                    onRenewPolicy={handleRenewPolicy}
                    onToggleMandate={handleToggleMandate}
                    onUpdateNominee={handleUpdateNominee}
                    onAddClaim={handleAddClaim}
                    onAddTicket={handleAddTicket}
                    onSignOut={() => {
                      setCustomerToken(undefined);
                      setState((prev) => ({ ...prev, user: null }));
                      navigate('home');
                    }}
                    onNavigateHash={navigateHash}
                  />
                ) : (
                  <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
                    <h1 className="font-display text-3xl font-semibold text-heading">Sign in to Customer Portal</h1>
                    <p className="text-sm text-body">
                      Access your policies, renewals, claims, documents, and support tickets.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleOpenLogin(parsed.rawHash)}
                        className="h-11 px-6 rounded-button bg-primary hover:bg-primary-hover text-white font-semibold text-sm cursor-pointer transition-colors"
                      >
                        Continue with Mobile OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateHash('#/login')}
                        className="h-11 px-6 rounded-button border border-border bg-surface text-heading font-semibold text-sm cursor-pointer transition-colors hover:border-primary"
                      >
                        Open Login Page
                      </button>
                    </div>
                  </div>
                ))}
              {parsed.route === 'notFound' && <NotFoundPage onNavigate={navigate} onGoHome={() => navigate('home')} />}
            </PageTransition>
          </Suspense>
        </main>

        <AppFooter onNavigate={navigate} onRenewPolicy={handleHeaderRenewPolicy} />
        <BackToTopButton />

        <GlobalLoader
          active={loaderActive}
          variant={loaderVariant}
          message={loaderMessage}
          progress={loaderProgress}
        />
        <QuickCoverPreloader active={showIntro} onComplete={handleIntroComplete} />
        <FullSiteTranslator />
        <ToastContainer />
        <CookieConsent />

        <QuoteModal
          request={quoteRequest}
          onClose={() => setQuoteRequest(null)}
          onIssuePolicy={handleIssuePolicy}
          onGoToPortal={() => navigate(state.user ? 'portal' : 'home')}
        />
        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} onLoginSuccess={handleLoginSuccess} />
      </div>
    </ErrorBoundary>
  );
}

export default App;
