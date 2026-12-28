import { ReactNode, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Inbox,
  RotateCw,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cx } from './utils';
import { LoadingButton, OutlineButton } from './Button';

/* -------------------------------------------------------------------------- */
/*  Alert                                                                     */
/* -------------------------------------------------------------------------- */

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const ALERT_TONES: Record<AlertTone, { wrap: string; icon: string; Icon: LucideIcon }> = {
  info: { wrap: 'border-info/25 bg-info/5 text-body', icon: 'text-info', Icon: Info },
  success: { wrap: 'border-success/25 bg-success/5 text-body', icon: 'text-success', Icon: CheckCircle2 },
  warning: { wrap: 'border-warning/30 bg-warning/5 text-body', icon: 'text-warning', Icon: AlertTriangle },
  danger: { wrap: 'border-danger/25 bg-danger/5 text-body', icon: 'text-danger', Icon: XCircle },
};

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function Alert({ tone = 'info', title, children, onDismiss, className }: AlertProps) {
  const { wrap, icon, Icon } = ALERT_TONES[tone];
  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cx('flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm', wrap, className)}
    >
      <Icon className={cx('mt-0.5 h-4 w-4 shrink-0', icon)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-display text-sm font-bold text-heading">{title}</p>}
        <div className={cx('leading-relaxed', title && 'mt-0.5 text-xs')}>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-black/5 hover:text-heading"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Toast (presentational — live toasts are driven by ToastContainer)          */
/* -------------------------------------------------------------------------- */

export type ToastTone = 'success' | 'info' | 'warning' | 'error';

const TOAST_TONES: Record<ToastTone, { wrap: string; Icon: LucideIcon }> = {
  success: { wrap: 'border-success/40 bg-navy text-emerald-50', Icon: CheckCircle2 },
  info: { wrap: 'border-white/15 bg-navy text-white', Icon: Info },
  warning: { wrap: 'border-warning/40 bg-navy text-amber-50', Icon: AlertTriangle },
  error: { wrap: 'border-danger/40 bg-navy text-rose-50', Icon: XCircle },
};

export interface ToastProps {
  tone?: ToastTone;
  message: string;
  onDismiss?: () => void;
  className?: string;
}

export function Toast({ tone = 'info', message, onDismiss, className }: ToastProps) {
  const { wrap, Icon } = TOAST_TONES[tone];
  return (
    <div
      role="status"
      className={cx(
        'pointer-events-auto flex max-w-sm items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl',
        wrap,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span className="flex-1 leading-relaxed">{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-70 hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ConfirmationDialog                                                        */
/* -------------------------------------------------------------------------- */

export interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = 'qc-confirm-title';
  const descId = 'qc-confirm-desc';

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-navy/60 p-4 backdrop-blur-xs"
      onClick={() => !loading && onCancel()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="w-full max-w-md rounded-dialog border border-border bg-surface p-6 shadow-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span
            className={cx(
              'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
              tone === 'danger' ? 'bg-danger/10 text-danger' : 'bg-primary-soft text-heading',
            )}
          >
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-lg font-extrabold text-heading">
              {title}
            </h2>
            <p id={descId} className="mt-1.5 text-sm leading-relaxed text-body">
              {description}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <OutlineButton ref={cancelRef} onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </OutlineButton>
          <LoadingButton
            variant={tone === 'danger' ? 'danger' : 'primary'}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </LoadingButton>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  EmptyState / ErrorState                                                   */
/* -------------------------------------------------------------------------- */

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cx('flex flex-col items-center justify-center rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center', className)}>
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-heading">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-base font-bold text-heading">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this section. Please try again.',
  onRetry,
  retryLabel = 'Try again',
  className,
}: ErrorStateProps) {
  return (
    <div role="alert" className={cx('flex flex-col items-center justify-center rounded-card border border-danger/25 bg-danger/5 px-6 py-12 text-center', className)}>
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
        <ShieldAlert className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-base font-bold text-heading">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-body">{description}</p>
      {onRetry && (
        <OutlineButton className="mt-5" onClick={onRetry} leftIcon={<RotateCw className="h-4 w-4" />}>
          {retryLabel}
        </OutlineButton>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  SkeletonLoader                                                            */
/* -------------------------------------------------------------------------- */

export interface SkeletonLoaderProps {
  variant?: 'text' | 'card' | 'metric' | 'table';
  lines?: number;
  label?: string;
  className?: string;
}

export function SkeletonLoader({ variant = 'card', lines = 3, label = 'Loading content', className }: SkeletonLoaderProps) {
  const block = 'animate-pulse rounded-xl bg-slate-200';
  return (
    <div role="status" aria-label={label} className={cx('w-full', className)}>
      <div className="animate-pulse space-y-3" aria-hidden="true">
        {variant === 'text' &&
          Array.from({ length: lines }).map((_, i) => (
            <div key={i} className={cx(block, 'h-3.5', i === lines - 1 ? 'w-2/3' : 'w-full')} />
          ))}
        {variant === 'card' && (
          <div className="space-y-4 rounded-card border border-border bg-surface p-6">
            <div className={cx(block, 'h-11 w-11 rounded-2xl')} />
            <div className={cx(block, 'h-4 w-1/2')} />
            {Array.from({ length: lines }).map((_, i) => (
              <div key={i} className={cx(block, 'h-3', i === lines - 1 ? 'w-2/3' : 'w-full')} />
            ))}
          </div>
        )}
        {variant === 'metric' && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2.5 rounded-2xl border border-border bg-surface p-5">
                <div className={cx(block, 'h-3 w-16')} />
                <div className={cx(block, 'h-7 w-24')} />
              </div>
            ))}
          </div>
        )}
        {variant === 'table' && (
          <div className="space-y-2.5 rounded-card border border-border bg-surface p-5">
            <div className={cx(block, 'h-8 w-full')} />
            {Array.from({ length: lines }).map((_, i) => (
              <div key={i} className={cx(block, 'h-10 w-full')} />
            ))}
          </div>
        )}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
