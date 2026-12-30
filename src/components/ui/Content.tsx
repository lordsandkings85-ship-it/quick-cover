import {
  KeyboardEvent,
  ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Cookie,
  Loader2,
  Minus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cx } from './utils';
import { OutlineButton, PrimaryButton } from './Button';
import { EmptyState } from './Feedback';
import { FormError } from './Form';

/* -------------------------------------------------------------------------- */
/*  FormField (generic label/error/hint wrapper for custom controls)          */
/* -------------------------------------------------------------------------- */

export interface FormFieldProps {
  label?: ReactNode;
  htmlFor?: string;
  error?: string | null;
  hint?: ReactNode;
  required?: boolean;
  optionalLabel?: string;
  className?: string;
  children: ReactNode;
}

export function FormField({ label, htmlFor, error, hint, required, optionalLabel, className, children }: FormFieldProps) {
  return (
    <div className={cx('space-y-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-2 text-xs font-bold text-heading">
          <span>
            {label}
            {required && (
              <span className="text-danger" aria-hidden="true">
                {' '}
                *
              </span>
            )}
          </span>
          {optionalLabel && <span className="text-[11px] font-medium text-muted">{optionalLabel}</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs leading-relaxed text-muted">{hint}</p>}
      <FormError message={error} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Reveal — subtle scroll-triggered entrance (respects reduced motion)        */
/* -------------------------------------------------------------------------- */

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className, delay = 0, y = 14 }: RevealProps) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 1, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Accordion                                                                 */
/* -------------------------------------------------------------------------- */

export interface AccordionItemData {
  id: string;
  question: string;
  answer: ReactNode;
  category?: string;
}

export interface AccordionProps {
  items: AccordionItemData[];
  /** Allow more than one panel to stay open at once. Defaults to false. */
  allowMultiple?: boolean;
  defaultOpenIds?: string[];
  openIds?: string[];
  onOpenChange?: (ids: string[]) => void;
  idPrefix?: string;
  className?: string;
  itemClassName?: string;
}

export function Accordion({
  items,
  allowMultiple = false,
  defaultOpenIds = [],
  openIds: controlledOpenIds,
  onOpenChange,
  idPrefix,
  className,
  itemClassName,
}: AccordionProps) {
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const prefix = idPrefix ?? `acc-${autoId}`;
  const reduced = useReducedMotion();
  const [internalOpen, setInternalOpen] = useState<string[]>(defaultOpenIds);
  const openIds = controlledOpenIds ?? internalOpen;
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const setOpen = (next: string[]) => {
    if (controlledOpenIds === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const toggle = (id: string) => {
    const isOpen = openIds.includes(id);
    if (isOpen) {
      setOpen(openIds.filter((x) => x !== id));
    } else {
      setOpen(allowMultiple ? [...openIds, id] : [id]);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1;
    let next = index;
    if (event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else return;
    event.preventDefault();
    buttonRefs.current[next]?.focus();
  };

  return (
    <div className={cx('space-y-3', className)}>
      {items.map((item, index) => {
        const isOpen = openIds.includes(item.id);
        const buttonId = `${prefix}-button-${item.id}`;
        const panelId = `${prefix}-panel-${item.id}`;
        return (
          <div
            key={item.id}
            className={cx(
              'overflow-hidden rounded-card border bg-surface transition-colors',
              isOpen ? 'border-primary/70 shadow-card' : 'border-border',
              itemClassName,
            )}
          >
            <h3>
              <button
                ref={(el) => {
                  buttonRefs.current[index] = el;
                }}
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-background/70"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  {item.category && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-deep">
                      {item.category}
                    </span>
                  )}
                  <span className="font-display text-sm font-bold text-heading sm:text-base">{item.question}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={cx(
                    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors',
                    isOpen ? 'border-primary bg-primary text-white' : 'border-border bg-background text-muted',
                  )}
                >
                  <ChevronDown className={cx('h-4 w-4 transition-transform duration-200', isOpen && 'rotate-180')} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-body">{item.answer}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  FAQSection — searchable, filterable FAQ built on Accordion                 */
/* -------------------------------------------------------------------------- */

export interface FAQItem {
  id?: string;
  q: string;
  a: string;
  cat?: string;
  category?: string;
}

export interface FAQSectionProps {
  items: FAQItem[];
  searchable?: boolean;
  searchPlaceholder?: string;
  categories?: string[];
  showCategories?: boolean;
  showRelated?: boolean;
  defaultOpenId?: string;
  allowMultiple?: boolean;
  idPrefix?: string;
  className?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function FAQSection({
  items,
  searchable = true,
  searchPlaceholder = 'Search questions...',
  categories,
  showCategories = true,
  showRelated = false,
  defaultOpenId,
  allowMultiple = false,
  idPrefix,
  className,
  emptyTitle = 'No matching questions',
  emptyDescription = 'Try a different keyword or clear the category filter.',
}: FAQSectionProps) {
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const prefix = idPrefix ?? `faq-${autoId}`;
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenId ? [defaultOpenId] : []);

  const normalized = useMemo(
    () =>
      items.map((item, index) => ({
        id: item.id ?? `faq-${index}`,
        question: item.q,
        answer: item.a,
        category: item.category ?? item.cat ?? 'General',
      })),
    [items],
  );

  const categoryList = useMemo(
    () => categories ?? ['All', ...Array.from(new Set(normalized.map((item) => item.category)))],
    [categories, normalized],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return normalized.filter((item) => {
      if (showCategories && cat !== 'All' && item.category !== cat) return false;
      if (q && !`${item.question} ${String(item.answer)} ${item.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [normalized, query, cat, showCategories]);

  useEffect(() => {
    if (openIds.length === 0) return;
    const visible = new Set(filtered.map((item) => item.id));
    const next = openIds.filter((id) => visible.has(id));
    if (next.length !== openIds.length) setOpenIds(next);
  }, [filtered, openIds]);

  const openItem = filtered.find((item) => item.id === openIds[openIds.length - 1]);
  const related = openItem && showRelated
    ? normalized
        .filter((item) => item.category === openItem.category && !openIds.includes(item.id))
        .slice(0, 4)
    : [];

  const jumpToQuestion = (id: string) => {
    setQuery('');
    setCat('All');
    setOpenIds([id]);
    window.setTimeout(() => {
      const el = document.getElementById(`${prefix}-button-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
        el.focus({ preventScroll: true });
      }
    }, 30);
  };

  return (
    <div className={className}>
      {(searchable || showCategories) && (
        <div className="mb-5 space-y-3">
          {searchable && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="min-h-12 w-full rounded-2xl border border-border bg-surface pl-11 pr-4 text-sm font-medium text-heading shadow-card placeholder:font-normal placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          )}
          {showCategories && categoryList.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter questions by category">
              {categoryList.map((category) => {
                const active = cat === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCat(category)}
                    className={cx(
                      'min-h-11 cursor-pointer rounded-full border px-4 text-xs font-bold transition-colors',
                      active
                        ? 'border-navy bg-navy text-primary'
                        : 'border-border bg-surface text-body hover:border-primary hover:text-heading',
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}
          {searchable && (
            <p role="status" aria-live="polite" className="text-xs font-medium text-muted">
              Showing {filtered.length} of {normalized.length} questions
            </p>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title={emptyTitle}
          description={emptyDescription}
          action={
            (query || cat !== 'All') && (
              <OutlineButton
                onClick={() => {
                  setQuery('');
                  setCat('All');
                }}
              >
                Clear filters
              </OutlineButton>
            )
          }
        />
      ) : (
        <Accordion
          items={filtered}
          openIds={openIds}
          onOpenChange={setOpenIds}
          allowMultiple={allowMultiple}
          idPrefix={prefix}
        />
      )}

      {showRelated && related.length > 0 && (
        <div className="mt-6 rounded-card border border-border bg-surface p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-deep">Related questions</p>
          <ul className="mt-2 divide-y divide-border">
            {related.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => jumpToQuestion(item.id)}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left text-sm font-semibold text-heading transition-colors hover:text-brand-deep"
                >
                  <span>{item.question}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ComparisonTable                                                           */
/* -------------------------------------------------------------------------- */

export interface ComparisonColumn {
  id: string;
  label: string;
  sublabel?: string;
  highlight?: boolean;
}

export interface ComparisonRow {
  feature: string;
  values: Record<string, boolean | string>;
  note?: string;
}

export interface ComparisonTableProps {
  columns: ComparisonColumn[];
  rows: ComparisonRow[];
  featureLabel?: string;
  caption?: string;
  className?: string;
}

export function ComparisonTable({
  columns,
  rows,
  featureLabel = 'Feature',
  caption,
  className,
}: ComparisonTableProps) {
  return (
    <div className={cx('overflow-x-auto rounded-card border border-border bg-surface', className)}>
      <table className="w-full min-w-[620px] border-collapse text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-border bg-background/70">
            <th scope="col" className="w-[32%] px-4 py-4 font-display text-xs font-bold uppercase tracking-wider text-muted sm:px-5">
              {featureLabel}
            </th>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className={cx(
                  'px-4 py-4 text-center align-bottom sm:px-5',
                  column.highlight && 'bg-primary-soft',
                )}
              >
                <span className="block font-display text-sm font-extrabold text-heading">{column.label}</span>
                {column.sublabel && <span className="mt-0.5 block text-[11px] font-medium text-muted">{column.sublabel}</span>}
                {column.highlight && (
                  <span className="mt-1.5 inline-flex rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                    Commonly chosen
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.feature} className="align-top">
              <th scope="row" className="px-4 py-4 font-semibold text-heading sm:px-5">
                {row.feature}
                {row.note && <span className="mt-1 block text-xs font-normal text-muted">{row.note}</span>}
              </th>
              {columns.map((column) => {
                const value = row.values[column.id];
                return (
                  <td
                    key={column.id}
                    className={cx('px-4 py-4 text-center text-xs text-body sm:px-5', column.highlight && 'bg-primary-soft/60')}
                  >
                    {typeof value === 'boolean' ? (
                      value ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-success-text">
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">Included</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-muted">
                          <Minus className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">Not included</span>
                        </span>
                      )
                    ) : value ? (
                      <span className="font-medium leading-relaxed text-heading">{value}</span>
                    ) : (
                      <Minus className="mx-auto h-4 w-4 text-muted" aria-hidden="true" />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  CoverageCard                                                              */
/* -------------------------------------------------------------------------- */

export type CoverageTone = 'included' | 'excluded' | 'neutral' | 'addon';

const COVERAGE_TONES: Record<CoverageTone, { wrap: string; iconWrap: string; Icon: LucideIcon }> = {
  included: {
    wrap: 'border-border bg-surface',
    iconWrap: 'border-success/25 bg-success/10 text-success-text',
    Icon: CheckCircle2,
  },
  excluded: {
    wrap: 'border-border bg-surface',
    iconWrap: 'border-danger/25 bg-danger/10 text-danger-text',
    Icon: X,
  },
  neutral: {
    wrap: 'border-border bg-surface',
    iconWrap: 'border-border bg-background text-heading',
    Icon: ShieldCheck,
  },
  addon: {
    wrap: 'border-primary/40 bg-primary-soft/60',
    iconWrap: 'border-primary/60 bg-surface text-brand-deep',
    Icon: Check,
  },
};

export interface CoverageCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  tone?: CoverageTone;
  badge?: string;
  className?: string;
}

export function CoverageCard({ title, description, icon, tone = 'included', badge, className }: CoverageCardProps) {
  const meta = COVERAGE_TONES[tone];
  const Icon = icon ?? meta.Icon;
  return (
    <article className={cx('flex h-full items-start gap-3 rounded-2xl border p-4 sm:p-5', meta.wrap, className)}>
      <span className={cx('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border', meta.iconWrap)}>
        <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-sm font-bold text-heading">{title}</h3>
          {badge && (
            <span className="rounded-full border border-primary/40 bg-surface px-2 py-0.5 text-[10px] font-bold text-brand-deep">
              {badge}
            </span>
          )}
        </div>
        {description && <p className="mt-1 text-sm leading-relaxed text-body">{description}</p>}
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  TrustSection — qualitative trust indicators (no unverified metrics)        */
/* -------------------------------------------------------------------------- */

export interface TrustIndicator {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface TrustSectionProps {
  items: TrustIndicator[];
  eyebrow?: string;
  title?: string;
  description?: string;
  className?: string;
}

export function TrustSection({ items, eyebrow = 'Why you can rely on us', title = 'Built for confidence at every step', description, className }: TrustSectionProps) {
  return (
    <section aria-labelledby="trust-section-heading" className={className}>
      <div className="mb-8 max-w-2xl">
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-brand-deep">{eyebrow}</p>
        <h2 id="trust-section-heading" className="font-display text-2xl font-extrabold text-heading sm:text-4xl">
          {title}
        </h2>
        {description && <p className="mt-2 text-sm leading-relaxed text-body sm:text-base">{description}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <Reveal key={item.id} delay={index * 0.05}>
              <div className="bento-card h-full p-5 sm:p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-heading">
                  <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-heading">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-body">{item.description}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  CTASection                                                                */
/* -------------------------------------------------------------------------- */

export interface CTAAction {
  label: string;
  onClick: () => void;
  href?: string;
}

export interface CTASectionProps {
  eyebrow?: string;
  title: string;
  description: string;
  primaryAction: CTAAction;
  secondaryAction?: CTAAction;
  tone?: 'dark' | 'light';
  className?: string;
}

export function CTASection({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  tone = 'dark',
  className,
}: CTASectionProps) {
  const dark = tone === 'dark';
  return (
    <section
      aria-labelledby="cta-section-heading"
      className={cx(
        'relative overflow-hidden rounded-card-lg p-6 sm:p-10 lg:p-12',
        dark ? 'bg-navy text-white' : 'border border-primary/50 bg-primary-soft text-heading',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl',
          dark ? 'bg-primary/20' : 'bg-primary/25',
        )}
      />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          {eyebrow && (
            <p className={cx('text-xs font-bold uppercase tracking-wider', dark ? 'text-primary' : 'text-brand-deep')}>
              {eyebrow}
            </p>
          )}
          <h2 id="cta-section-heading" className={cx('mt-2 font-display text-2xl font-extrabold sm:text-4xl', dark ? 'text-white' : 'text-heading')}>
            {title}
          </h2>
          <p className={cx('mt-3 text-sm leading-relaxed sm:text-base', dark ? 'text-slate-300' : 'text-body')}>{description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <PrimaryButton size="lg" onClick={primaryAction.onClick} rightIcon={<ArrowRight className="h-4 w-4" />}>
            {primaryAction.label}
          </PrimaryButton>
          {secondaryAction && (
            <OutlineButton
              size="lg"
              onClick={secondaryAction.onClick}
              className={dark ? 'border-white/25 bg-transparent text-white hover:border-primary hover:bg-primary hover:text-white' : undefined}
            >
              {secondaryAction.label}
            </OutlineButton>
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  LoadingState                                                              */
/* -------------------------------------------------------------------------- */

export interface LoadingStateProps {
  label?: string;
  description?: string;
  className?: string;
  compact?: boolean;
}

export function LoadingState({ label = 'Loading', description, className, compact = false }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx(
        'flex flex-col items-center justify-center text-center',
        compact ? 'gap-2 py-4' : 'gap-3 rounded-card border border-border bg-surface px-6 py-12',
        className,
      )}
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-brand-deep">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      </span>
      <span className="font-display text-sm font-bold text-heading">{label}</span>
      {description && <span className="max-w-sm text-xs leading-relaxed text-muted">{description}</span>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  CookieConsent — essential-only storage notice                             */
/* -------------------------------------------------------------------------- */

const CONSENT_KEY = 'quickcover.cookie-notice.v1';

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(CONSENT_KEY)) setVisible(true);
    } catch {
      /* Storage unavailable: keep the notice hidden rather than blocking the page. */
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ essential: true, analytics: false, at: new Date().toISOString() }));
    } catch {
      /* ignore */
    }
    setVisible(false);
    // Restore a predictable sequential focus starting point after removing the
    // focused banner button; otherwise Chromium resumes tabbing from the end.
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLAnchorElement>('a[href="#main"]')?.focus({ preventScroll: true });
    });
  };

  return (
    <div
      role="region"
      aria-label="Cookie and storage notice"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-card border border-border bg-surface p-4 shadow-dialog sm:inset-x-6 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-heading">
          <Cookie className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-body sm:text-sm">
          <span className="font-display font-bold text-heading">Your privacy matters.</span> QuickCover uses essential
          browser storage to keep this session, your accessibility choices and saved quote drafts working. No advertising
          or optional analytics trackers are enabled in this build.{' '}
          <a href="#/privacy" className="font-bold text-brand-deep underline underline-offset-2 hover:text-heading">
            Read the privacy policy
          </a>
          .
        </p>
        <PrimaryButton size="sm" onClick={dismiss} className="shrink-0">
          Got it
        </PrimaryButton>
      </div>
    </div>
  );
}

/* Re-exported for convenience where a compact validation summary is needed. */
export function FormAlert({ message, className }: { message?: string | null; className?: string }) {
  if (!message) return null;
  return (
    <div role="alert" className={cx('flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/5 px-3.5 py-2.5 text-xs font-semibold text-danger-text', className)}>
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
