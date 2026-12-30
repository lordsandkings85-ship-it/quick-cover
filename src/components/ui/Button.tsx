import { ComponentPropsWithRef, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cx } from './utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover border border-transparent shadow-[var(--shadow-primary)]',
  secondary: 'bg-navy text-white hover:bg-navy-secondary border border-transparent shadow-[var(--shadow-navy)]',
  outline: 'bg-surface text-heading border border-border hover:border-primary hover:bg-primary-soft',
  ghost: 'bg-transparent text-heading border border-transparent hover:bg-primary-soft',
  danger: 'bg-danger text-white hover:bg-danger/90 border border-transparent shadow-[var(--shadow-danger)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-4 text-sm rounded-button',
  md: 'min-h-12 px-5 text-sm rounded-button',
  lg: 'min-h-14 px-7 text-base rounded-button',
  icon: 'h-11 w-11 rounded-button',
};

export const buttonBaseClass =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-display font-bold leading-none transition-all duration-150 cursor-pointer select-none active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

/**
 * Base button. Prefer the named wrappers (PrimaryButton, SecondaryButton,
 * OutlineButton, IconButton, LoadingButton) in application code.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth = false,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonBaseClass, VARIANT_CLASSES[variant], SIZE_CLASSES[size], fullWidth && 'w-full', className)}
      {...rest}
    >
      {leftIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      {children}
      {rightIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
}

export function PrimaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="primary" {...props} />;
}

export function SecondaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="secondary" {...props} />;
}

export function OutlineButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="outline" {...props} />;
}

export interface LoadingButtonProps extends ButtonProps {
  loading?: boolean;
  loadingText?: string;
}

export function LoadingButton({
  loading = false,
  loadingText,
  disabled,
  leftIcon,
  children,
  ...rest
}: LoadingButtonProps) {
  return (
    <Button
      {...rest}
      disabled={loading || disabled}
      aria-busy={loading || undefined}
      leftIcon={loading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
    >
      {loading ? loadingText ?? children : children}
    </Button>
  );
}

export interface IconButtonProps
  extends Omit<ButtonProps, 'children' | 'leftIcon' | 'rightIcon' | 'size' | 'aria-label'> {
  icon: ReactNode;
  /** Icon-only controls must always carry a descriptive accessible name. */
  'aria-label': string;
  size?: 'sm' | 'md' | 'lg';
  variant?: ButtonVariant;
}

const ICON_SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-11 w-11 rounded-button',
  md: 'h-12 w-12 rounded-button',
  lg: 'h-14 w-14 rounded-button',
};

export function IconButton({ icon, size = 'sm', variant = 'outline', className, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={cx(buttonBaseClass, VARIANT_CLASSES[variant], ICON_SIZE_CLASSES[size], className)}
      {...rest}
    >
      <span className="inline-flex shrink-0" aria-hidden="true">
        {icon}
      </span>
    </button>
  );
}
