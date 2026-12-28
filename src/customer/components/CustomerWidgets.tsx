import { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

export function DashboardMetricCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: 'default' | 'amber' | 'green';
}) {
  const ring =
    accent === 'amber'
      ? 'border-primary/70 bg-primary-soft/60'
      : accent === 'green'
        ? 'border-emerald-200 bg-emerald-50/50'
        : 'border-border bg-surface';

  return (
    <div className={`rounded-[20px] border p-5 shadow-xs ${ring}`}>
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold text-heading tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function ClaimStatusBadge({ status }: { status: string }) {
  const upper = status.toUpperCase();
  const tone =
    upper.includes('SETTLED') || upper.includes('APPROVED')
      ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
      : upper.includes('REJECT')
        ? 'bg-rose-100 text-rose-900 border-rose-200'
        : upper.includes('PENDING') || upper.includes('REQUIRED') || upper.includes('INSPECTION')
          ? 'bg-amber-100 text-amber-900 border-amber-200'
          : 'bg-sky-50 text-sky-900 border-sky-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tone}`}>
      {status}
    </span>
  );
}

export function CustomerEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-dashed border-border bg-surface p-10 text-center space-y-3">
      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-background text-muted">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="font-display text-base font-bold text-heading">{title}</h3>
      <p className="mx-auto max-w-sm text-xs text-muted">{description}</p>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export function CustomerLoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-label="Loading customer portal">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-28 rounded-[20px] bg-slate-200/70" />
        ))}
      </div>
      <div className="h-56 rounded-[20px] bg-slate-200/60" />
    </div>
  );
}
