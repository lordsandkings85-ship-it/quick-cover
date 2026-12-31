import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calculator,
  Clock,
  Hash,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PageHero } from '../components/PageHeader';
import {
  Accordion,
  BentoCard,
  CTASection,
  Drawer,
  EmptyState,
  OutlineButton,
  PrimaryButton,
  Reveal,
  SectionHeading,
  TextInput,
} from '../components/ui';
import type { PageRoute } from '../components/AppShell';
import {
  POPULAR_TOPICS,
  RESOURCE_ARTICLES,
  RESOURCE_CATEGORIES,
  type ResourceArticle,
  type ResourceCategory,
} from '../data/resourcesContent';
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_TERMS,
  type GlossaryCategory,
  type GlossaryTerm,
} from '../data/glossaryContent';

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function useHashGuideParam(): string | null {
  const read = () => {
    const hash = window.location.hash.replace(/^#/, '');
    const queryIndex = hash.indexOf('?');
    if (queryIndex === -1) return null;
    const params = new URLSearchParams(hash.slice(queryIndex + 1));
    return params.get('guide');
  };
  const [guideId, setGuideId] = useState<string | null>(read);
  useEffect(() => {
    const onChange = () => setGuideId(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return guideId;
}

const chipClass = (active: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-xs font-bold transition-colors ${
    active
      ? 'border-primary bg-primary text-white shadow-[var(--shadow-primary)]'
      : 'border-border bg-surface text-body hover:border-primary hover:bg-primary-soft/60 hover:text-heading dark:hover:bg-[#0c3825]'
  }`;

/* -------------------------------------------------------------------------- */
/*  Resources page                                                            */
/* -------------------------------------------------------------------------- */

export function ResourcesPage({ onNavigate }: { onNavigate: (r: PageRoute) => void }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ResourceCategory>('All');
  const urlGuideId = useHashGuideParam();
  const [openGuideId, setOpenGuideId] = useState<string | null>(urlGuideId);

  useEffect(() => {
    if (urlGuideId && RESOURCE_ARTICLES.some((a) => a.id === urlGuideId)) {
      setOpenGuideId(urlGuideId);
    }
  }, [urlGuideId]);

  const activeGuide = useMemo(
    () => RESOURCE_ARTICLES.find((a) => a.id === openGuideId) ?? null,
    [openGuideId],
  );

  const featured = RESOURCE_ARTICLES.filter((a) => a.featured);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESOURCE_ARTICLES.filter((article) => {
      const matchesCategory = category === 'All' || article.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack = `${article.title} ${article.summary} ${article.category} ${article.sections
        .map((s) => `${s.heading} ${s.body.join(' ')}`)
        .join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
  };

  const featuredCard = (article: ResourceArticle, index: number, horizontal = false) => {
    const isLead = index === 0;
    return (
      <Reveal key={article.id} delay={index * 0.05} className="h-full">
        <article
          className={`flex h-full ${
            horizontal ? 'flex-col justify-between gap-4 sm:flex-row sm:items-center' : 'flex-col justify-between'
          } rounded-2xl border p-6 transition-[border-color,background-color] duration-150 ${
            isLead
              ? 'border-[#17523a] bg-[#072b1c] text-white shadow-[var(--shadow-card)] lg:p-8'
              : 'bento-card'
          }`}
        >
          <div className={horizontal ? 'min-w-0 flex-1' : ''}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span
                className={`rounded-lg border px-2.5 py-0.5 ${
                  isLead
                    ? 'border-[#1c6246] bg-[#0c3825] text-[#f29a63]'
                    : 'border-primary/35 bg-primary-soft text-brand-deep dark:bg-[#0c3825] dark:text-[#f29a63]'
                }`}
              >
                {article.category}
              </span>
              <span className={`qc-slashed-zero inline-flex items-center gap-1 tabular-nums ${isLead ? 'text-[#c6d6cd]' : 'text-muted'}`}>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {article.readMinutes} min read
              </span>
            </div>
            <h3 className={`mt-4 font-display font-extrabold leading-snug ${isLead ? 'text-2xl text-white' : 'text-lg text-heading'}`}>
              {article.title}
            </h3>
            <p className={`mt-2 text-sm leading-relaxed ${isLead ? 'text-[#c6d6cd]' : 'text-body'}`}>
              {article.summary}
            </p>
            {isLead && article.sections.length > 0 && (
              <div className="mt-5 border-t border-[#17523a] pt-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f29a63]">
                  Inside this guide
                </p>
                <ul className="mt-2.5 space-y-2 text-xs text-[#c6d6cd]">
                  {article.sections.slice(0, 4).map((sec, sIdx) => (
                    <li key={sec.heading} className="flex items-start gap-2.5">
                      <span className="qc-slashed-zero font-mono text-[11px] font-bold text-[#f29a63]">
                        0{sIdx + 1}
                      </span>
                      <span className="leading-snug text-white/95">{sec.heading}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpenGuideId(article.id)}
            className={`${horizontal ? 'shrink-0' : 'mt-6'} inline-flex min-h-11 w-fit cursor-pointer items-center gap-1.5 rounded-xl px-4 text-sm font-bold transition-colors ${
              isLead
                ? 'bg-primary text-white hover:bg-primary-hover'
                : 'border border-border bg-surface text-heading hover:border-primary hover:bg-primary-soft dark:hover:bg-[#0c3825]'
            }`}
          >
            Read guide
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </article>
      </Reveal>
    );
  };

  const leadFeatured = featured[0];
  const companionRight = featured.slice(1, 3);
  const companionOverflow = featured.slice(3);

  return (
    <div className="pb-4">
      <PageHero
        eyebrow="Resources & learning hub"
        title="Insurance guides, explained in plain language"
        description="Practical, jargon-free guides on motor, health, life, travel, home and business insurance — plus a glossary and calculators to help you make informed decisions."
        badge="Guides · Glossary · Calculators"
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: 'Resources' }]}
      >
        <div className="flex flex-wrap gap-3">
          <PrimaryButton onClick={() => onNavigate('glossary')} rightIcon={<ArrowRight className="h-4 w-4" />}>
            Open glossary
          </PrimaryButton>
          <OutlineButton onClick={() => onNavigate('calculators')}>Use calculators</OutlineButton>
        </div>
      </PageHero>

      <div className="w-full space-y-16 px-4 py-12 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-16">
        {/* Featured Editorial Bento Split */}
        <section aria-labelledby="featured-guides-heading">
          <SectionHeading
            id="featured-guides-heading"
            eyebrow="Featured guides"
            title="Start with the essentials"
            description="Foundational guides on how insurance works, choosing motor cover, understanding waiting periods and step-by-step claim preparation."
          />
          {leadFeatured && (
            <div className="space-y-5">
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-6">{featuredCard(leadFeatured, 0)}</div>
                <div className="grid gap-5 lg:col-span-6">
                  {companionRight.map((article, idx) => featuredCard(article, idx + 1))}
                </div>
              </div>
              {companionOverflow.length > 0 && (
                <div className={`grid gap-5 ${companionOverflow.length > 1 ? 'md:grid-cols-2' : ''}`}>
                  {companionOverflow.map((article, idx) => featuredCard(article, idx + 3, companionOverflow.length === 1))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* All guides with search and filters */}
        <section aria-labelledby="all-guides-heading">
          <SectionHeading
            id="all-guides-heading"
            eyebrow="All guides"
            title="Browse the library"
            description="Search by title, topic or keyword, or filter by category. Guides open in a side panel so you do not lose your place."
          />

          <div className="mb-6 space-y-4">
            <TextInput
              label="Search guides"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. waiting period, NCB, claim documents"
              hint={`${filtered.length} of ${RESOURCE_ARTICLES.length} guides shown`}
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter guides by category">
              {(['All', ...RESOURCE_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                  className={chipClass(category === cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No guides match those filters"
              description="Try a shorter search term or clear the category filter."
              action={<OutlineButton onClick={clearFilters}>Clear filters</OutlineButton>}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((article) => (
                <article key={article.id} className="bento-card flex h-full flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-muted">
                    <span className="rounded-full bg-background px-2.5 py-1 text-brand-deep">{article.category}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {article.readMinutes} min
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-bold leading-snug text-heading">{article.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-body">{article.summary}</p>
                  <button
                    type="button"
                    onClick={() => setOpenGuideId(article.id)}
                    className="mt-4 inline-flex min-h-11 w-fit cursor-pointer items-center gap-1.5 text-sm font-bold text-heading underline-offset-4 hover:text-brand-deep hover:underline"
                  >
                    Read guide
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Popular topics + hub links */}
        <section aria-labelledby="popular-topics-heading" className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <BentoCard padding="lg">
            <h2 id="popular-topics-heading" className="font-display text-xl font-extrabold text-heading">
              Popular topics
            </h2>
            <p className="mt-1 text-sm text-body">Jump straight to the tools and pages people ask about most.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {POPULAR_TOPICS.map((topic) => (
                <a
                  key={topic.label}
                  href={topic.href}
                  className="group flex items-start justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary hover:bg-primary-soft/50"
                >
                  <span>
                    <span className="block font-display text-sm font-bold text-heading">{topic.label}</span>
                    <span className="mt-0.5 block text-xs text-muted">{topic.description}</span>
                  </span>
                  <ArrowRight
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-deep"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </BentoCard>

          <div className="grid gap-4">
            <a
              href="#/resources/glossary"
              className="bento-card bento-card-interactive flex items-start gap-4 p-5"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-heading">
                <BookMarked className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-base font-bold text-heading">Insurance glossary</span>
                <span className="mt-1 block text-sm leading-relaxed text-body">
                  Look up IDV, NCB, co-payment, waiting period, portability and dozens of other policy terms.
                </span>
              </span>
            </a>
            <a href="#/calculators" className="bento-card bento-card-interactive flex items-start gap-4 p-5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-heading">
                <Calculator className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-base font-bold text-heading">Insurance & financial calculators</span>
                <span className="mt-1 block text-sm leading-relaxed text-body">
                  Estimate premiums, plan life cover, compare EMIs and project savings with transparent formulas.
                </span>
              </span>
            </a>
            <a href="#/insurance" className="bento-card bento-card-interactive flex items-start gap-4 p-5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-heading">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-base font-bold text-heading">Coverage explanations</span>
                <span className="mt-1 block text-sm leading-relaxed text-body">
                  Category-by-category summaries of what is covered, what is excluded and who each product suits.
                </span>
              </span>
            </a>
          </div>
        </section>

        <CTASection
          eyebrow="Still have a question?"
          title="Ask the support desk"
          description="If a guide does not answer your question, send us a message and we will create a tracked support ticket."
          primaryAction={{ label: 'Contact support', onClick: () => onNavigate('contact') }}
          secondaryAction={{ label: 'Visit Help Center', onClick: () => onNavigate('faq') }}
          tone="light"
        />
      </div>

      <GuideDrawer
        guide={activeGuide}
        onClose={() => setOpenGuideId(null)}
        onOpenCalculator={() => {
          setOpenGuideId(null);
          onNavigate('calculators');
        }}
        onNavigate={onNavigate}
      />
    </div>
  );
}

function GuideDrawer({
  guide,
  onClose,
  onOpenCalculator,
  onNavigate,
}: {
  guide: ResourceArticle | null;
  onClose: () => void;
  onOpenCalculator: () => void;
  onNavigate: (r: PageRoute) => void;
}) {
  return (
    <Drawer
      open={Boolean(guide)}
      onClose={onClose}
      title={guide?.title ?? 'Guide'}
      closeLabel="Close guide"
      className="w-[min(34rem,94vw)]"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-muted">
            General education only — not legal, tax or financial advice.
          </span>
          <OutlineButton size="sm" onClick={onClose}>
            Close
          </OutlineButton>
        </div>
      }
    >
      {guide && (
        <article className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full border border-primary/50 bg-primary-soft px-2.5 py-1 text-brand-deep">
              {guide.category}
            </span>
            <span className="inline-flex items-center gap-1 text-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {guide.readMinutes} min read
            </span>
            <span className="text-muted">Updated {guide.updated}</span>
          </div>
          <p className="text-sm font-semibold leading-relaxed text-heading">{guide.summary}</p>
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h3 className="font-display text-base font-extrabold text-heading">{section.heading}</h3>
              <div className="mt-2 space-y-2.5">
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="text-sm leading-relaxed text-body">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
          <div className="flex flex-wrap gap-3 border-t border-border pt-4">
            {guide.relatedCalculatorId && (
              <PrimaryButton size="sm" onClick={onOpenCalculator} rightIcon={<ArrowRight className="h-4 w-4" />}>
                Open related calculator
              </PrimaryButton>
            )}
            <OutlineButton size="sm" onClick={() => { onClose(); onNavigate('contact'); }}>
              Ask a question
            </OutlineButton>
          </div>
        </article>
      )}
    </Drawer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Glossary page                                                             */
/* -------------------------------------------------------------------------- */

const termSlug = (term: string) =>
  term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function GlossaryPage({ onNavigate }: { onNavigate: (r: PageRoute) => void }) {
  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string>('All');
  const [category, setCategory] = useState<'All' | GlossaryCategory>('All');
  const [highlighted, setHighlighted] = useState<string | null>(null);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const t of GLOSSARY_TERMS) set.add(t.term[0].toUpperCase());
    return set;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((t) => {
      if (letter !== 'All' && t.term[0].toUpperCase() !== letter) return false;
      if (category !== 'All' && t.category !== category) return false;
      if (!q) return true;
      return `${t.term} ${t.definition} ${t.example} ${t.category}`.toLowerCase().includes(q);
    }).sort((a, b) => a.term.localeCompare(b.term));
  }, [query, letter, category]);

  const grouped = useMemo(() => {
    const map = new Map<string, GlossaryTerm[]>();
    for (const t of filtered) {
      const key = t.term[0].toUpperCase();
      const list = map.get(key) ?? [];
      list.push(t);
      map.set(key, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const filtersActive = query.trim().length > 0 || letter !== 'All' || category !== 'All';

  const clearFilters = () => {
    setQuery('');
    setLetter('All');
    setCategory('All');
  };

  const jumpToTerm = (termName: string) => {
    const exists = GLOSSARY_TERMS.some((t) => t.term === termName);
    if (!exists) return;
    clearFilters();
    setHighlighted(termName);
    window.setTimeout(() => {
      const el = document.getElementById(`glossary-${termSlug(termName)}`);
      if (el) {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        el.focus({ preventScroll: true });
      }
    }, 60);
  };

  return (
    <div className="pb-4">
      <PageHero
        eyebrow="Resources · Glossary"
        title="Insurance glossary: terms made simple"
        description="Plain-language definitions for the policy words that matter — from IDV and NCB to co-payment, portability and waiting periods."
        badge={`${GLOSSARY_TERMS.length} terms`}
        breadcrumbs={[
          { label: 'Home', href: '#/' },
          { label: 'Resources', href: '#/resources' },
          { label: 'Glossary' },
        ]}
      >
        <PrimaryButton onClick={() => onNavigate('resources')} rightIcon={<ArrowRight className="h-4 w-4" />}>
          Read guides
        </PrimaryButton>
      </PageHero>

      <div className="w-full space-y-8 px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-14">
        {/* Search + category filters */}
        <section aria-label="Search the glossary" className="space-y-4">
          <TextInput
            label="Search terms"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. NCB, waiting period, deductible"
            hint={`${filtered.length} of ${GLOSSARY_TERMS.length} terms shown`}
          />
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            {(['All', ...GLOSSARY_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
                className={chipClass(category === cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* A–Z nav */}
          <nav aria-label="Jump to glossary letter" className="rounded-card border border-border bg-surface p-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={letter === 'All'}
                onClick={() => setLetter('All')}
                className={`min-h-10 cursor-pointer rounded-full px-3 text-xs font-bold transition-colors ${
                  letter === 'All'
                    ? 'bg-primary text-white shadow-[var(--shadow-primary)]'
                    : 'bg-background text-body hover:bg-primary-soft dark:hover:bg-[#0c3825]'
                }`}
              >
                All
              </button>
              {ALPHABET.map((l) => {
                const hasTerms = availableLetters.has(l);
                const active = letter === l;
                return (
                  <button
                    key={l}
                    type="button"
                    disabled={!hasTerms}
                    aria-pressed={active}
                    aria-label={`Terms starting with ${l}${hasTerms ? '' : ' (none available)'}`}
                    onClick={() => setLetter(l)}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      active
                        ? 'bg-primary text-white shadow-[var(--shadow-primary)]'
                        : hasTerms
                          ? 'cursor-pointer bg-background text-heading hover:bg-primary-soft dark:hover:bg-[#0c3825]'
                          : 'cursor-not-allowed bg-transparent text-muted/35'
                    }`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </nav>
        </section>

        {/* Terms */}
        {grouped.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No glossary terms found"
            description="Try a different keyword or reset the letter and category filters."
            action={<OutlineButton onClick={clearFilters}>Clear filters</OutlineButton>}
          />
        ) : (
          <div className="space-y-10">
            {grouped.map(([groupLetter, terms]) => (
              <section key={groupLetter} aria-labelledby={`glossary-group-${groupLetter}`}>
                <div className="mb-4 flex items-center gap-3">
                  <span
                    id={`glossary-group-${groupLetter}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/40 bg-primary-soft font-display text-base font-extrabold text-brand-deep dark:bg-[#0c3825] dark:text-primary"
                  >
                    {groupLetter}
                  </span>
                  <span className="h-px flex-1 bg-border" aria-hidden="true" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {terms.map((t) => {
                    const highlight = highlighted === t.term;
                    return (
                      <article
                        key={t.term}
                        id={`glossary-${termSlug(t.term)}`}
                        tabIndex={-1}
                        className={`rounded-card border bg-surface p-5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          highlight ? 'border-primary shadow-card' : 'border-border'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-base font-extrabold text-heading">{t.term}</h3>
                          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-bold text-body">
                            <Hash className="h-3 w-3" aria-hidden="true" />
                            {t.category}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-body">{t.definition}</p>
                        <p className="mt-2.5 rounded-xl bg-background px-3 py-2 text-xs leading-relaxed text-body">
                          <span className="font-bold text-heading">Example: </span>
                          {t.example}
                        </p>
                        {t.related.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Related</span>
                            {t.related.map((rel) => (
                              <button
                                key={rel}
                                type="button"
                                onClick={() => jumpToTerm(rel)}
                                className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-border bg-surface px-2.5 text-[11px] font-bold text-heading transition-colors hover:border-primary hover:bg-primary-soft"
                              >
                                {rel}
                              </button>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Helpful links */}
        <BentoCard padding="md" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-heading">Missing a term you expected?</p>
              <p className="mt-0.5 text-xs text-body">
                Ask support and we will consider adding it to the glossary.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {filtersActive && (
              <OutlineButton size="sm" leftIcon={<X className="h-4 w-4" />} onClick={clearFilters}>
                Clear filters
              </OutlineButton>
            )}
            <PrimaryButton size="sm" onClick={() => onNavigate('contact')} rightIcon={<ArrowRight className="h-4 w-4" />}>
              Ask support
            </PrimaryButton>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}

// Re-exported to keep the Accordion reference stable for future glossary FAQs.
void Accordion;
