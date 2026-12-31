import { ComponentPropsWithoutRef, ReactNode } from 'react';
import { ArrowRight, Check, Quote, ShieldCheck, Star } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReviewItem } from '../../data/insuranceData';
import { cx } from './utils';
import { OutlineButton, PrimaryButton } from './Button';
import { TextDecode } from '../motion/MotionPrimitives';

/* -------------------------------------------------------------------------- */
/*  BentoCard                                                                 */
/* -------------------------------------------------------------------------- */

export interface BentoCardProps extends ComponentPropsWithoutRef<'div'> {
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const BENTO_PADDING: Record<NonNullable<BentoCardProps['padding']>, string> = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function BentoCard({
  interactive = false,
  padding = 'md',
  className,
  children,
  ...rest
}: BentoCardProps) {
  return (
    <div
      className={cx('bento-card', interactive && 'bento-card-interactive', BENTO_PADDING[padding], className)}
      {...rest}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  FeatureCard                                                               */
/* -------------------------------------------------------------------------- */

export interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

export function FeatureCard({ icon: Icon, title, description, className }: FeatureCardProps) {
  return (
    <BentoCard interactive className={cx('h-full', className)}>
      <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-heading">
        <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h3 className="font-display text-base font-bold text-heading">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-body">{description}</p>
    </BentoCard>
  );
}

/* -------------------------------------------------------------------------- */
/*  MetricCard                                                                */
/* -------------------------------------------------------------------------- */

export interface MetricCardProps {
  value: string;
  label: string;
  hint?: string;
  className?: string;
}

export function MetricCard({ value, label, hint, className }: MetricCardProps) {
  return (
    <div className={cx('rounded-2xl border border-primary/40 bg-primary-soft p-5', className)}>
      <p className="font-display text-2xl font-extrabold tabular-nums text-heading sm:text-3xl">{value}</p>
      <p className="mt-1 text-xs font-semibold text-body">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  InsuranceProductCard                                                      */
/* -------------------------------------------------------------------------- */

export interface InsuranceProductCardProps {
  title: string;
  description: string;
  benefit: string;
  icon: LucideIcon;
  /** Hash route, e.g. "#/products/health" (rendered as a real link). */
  href: string;
  ctaLabel?: string;
  className?: string;
}

export function InsuranceProductCard({
  title,
  description,
  benefit,
  icon: Icon,
  href,
  ctaLabel = 'Explore',
  className,
}: InsuranceProductCardProps) {
  return (
    <a
      href={href}
      className={cx(
        'bento-card bento-card-interactive group flex h-full flex-col p-5 sm:p-6 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/50 bg-primary-soft text-heading transition-colors group-hover:bg-primary">
          <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <ArrowRight
          className="mt-1 h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-heading"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-heading">{title}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-body">{description}</p>
      <p className="mt-4 flex items-start gap-1.5 rounded-xl bg-background px-3 py-2 text-xs font-semibold text-body">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
        <span>{benefit}</span>
      </p>
      <span className="mt-4 inline-flex items-center gap-1.5 font-display text-sm font-bold text-heading group-hover:text-brand-deep">
        {ctaLabel}
        <span className="sr-only"> {title}</span>
      </span>
    </a>
  );
}

/** Public spec name for the insurance category card. */
export const InsuranceCard = InsuranceProductCard;
export type InsuranceCardProps = InsuranceProductCardProps;

/* -------------------------------------------------------------------------- */
/*  ReviewCard                                                                */
/* -------------------------------------------------------------------------- */

export interface ReviewCardProps {
  review: ReviewItem;
  expanded?: boolean;
  onToggleExpand?: () => void;
  className?: string;
}

const REVIEW_TRUNCATE_AT = 165;

export function ReviewCard({ review, expanded = false, onToggleExpand, className }: ReviewCardProps) {
  const isLong = review.text.length > REVIEW_TRUNCATE_AT;
  return (
    <article className={cx('bento-card flex h-full flex-col justify-between p-6', className)}>
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="inline-flex gap-0.5" role="img" aria-label={`${review.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cx('h-4 w-4', i < review.rating ? 'fill-primary text-primary' : 'text-border')}
                aria-hidden="true"
              />
            ))}
          </span>
          <span className="rounded-lg bg-surface-secondary px-2.5 py-0.5 text-xs font-medium text-body">
            {review.category}
          </span>
        </div>
        <Quote className="mb-2 h-5 w-5 text-primary" aria-hidden="true" />
        <p className={cx('text-sm leading-relaxed text-body', !expanded && isLong && 'line-clamp-4')}>{review.text}</p>
        {isLong && onToggleExpand && (
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={expanded}
            className="mt-2 inline-flex min-h-11 cursor-pointer items-center text-xs font-bold text-brand-deep hover:underline"
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
        <div>
          <p className="font-bold text-heading">{review.name}</p>
          <p className="text-muted">{review.city}</p>
        </div>
        <span className="tabular-nums text-muted">{review.date}</span>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  QuoteCard                                                                 */
/* -------------------------------------------------------------------------- */

export interface QuoteCardProps {
  planName: string;
  insurer?: string;
  premium: number;
  billingCycle?: string;
  sumInsured?: string;
  features?: string[];
  recommended?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  selectLabel?: string;
  className?: string;
}

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function QuoteCard({
  planName,
  insurer,
  premium,
  billingCycle = 'year',
  sumInsured,
  features = [],
  recommended = false,
  selected = false,
  onSelect,
  selectLabel = 'Select plan',
  className,
}: QuoteCardProps) {
  return (
    <article
      className={cx(
        'relative flex h-full flex-col rounded-card border bg-surface p-6 shadow-card transition-colors',
        selected ? 'border-primary ring-2 ring-primary/30' : 'border-border',
        className,
      )}
    >
      {recommended && (
        <span className="absolute -top-3 left-5 rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white">
          Recommended
        </span>
      )}
      <div className="flex items-start justify-between gap-3">
        <div>
          {insurer && <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{insurer}</p>}
          <h3 className="mt-0.5 font-display text-lg font-bold text-heading">{planName}</h3>
        </div>
        {selected && (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white" aria-hidden="true">
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="font-display text-3xl font-extrabold tabular-nums text-heading">{inr.format(premium)}</span>
        <span className="text-xs font-medium text-muted">/ {billingCycle}</span>
      </div>
      {sumInsured && (
        <p className="mt-1 text-xs font-semibold text-body">
          Sum insured: <span className="tabular-nums">{sumInsured}</span>
        </p>
      )}

      {features.length > 0 && (
        <ul className="mt-4 flex-1 space-y-2 text-sm text-body">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      )}

      {onSelect && (
        <div className="mt-6">
          {selected ? (
            <OutlineButton fullWidth onClick={onSelect} leftIcon={<Check className="h-4 w-4" />}>
              {selectLabel}
            </OutlineButton>
          ) : (
            <PrimaryButton fullWidth onClick={onSelect}>
              {selectLabel}
            </PrimaryButton>
          )}
        </div>
      )}
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  SectionHeading (small shared helper for home/section rhythm)              */
/* -------------------------------------------------------------------------- */

export interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({ id, eyebrow, title, description, align = 'left', action, className }: SectionHeadingProps) {
  return (
    <div
      className={cx(
        'mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={cx('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && (
          <p className="type-overline mb-1.5 text-brand-deep dark:text-primary">
            <TextDecode text={eyebrow} />
          </p>
        )}
        <h2 id={id} className="type-section-title">
          {title}
        </h2>
        {description && <p className="mt-2.5 text-sm leading-relaxed text-body sm:text-base">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
