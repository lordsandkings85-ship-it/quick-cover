import {
  ComponentPropsWithRef,
  ReactNode,
  useId,
  useState,
  ChangeEvent,
} from 'react';
import { AlertCircle, ChevronDown, UploadCloud } from 'lucide-react';
import { cx } from './utils';

/* -------------------------------------------------------------------------- */
/*  Shared field plumbing                                                     */
/* -------------------------------------------------------------------------- */

export interface FieldOwnProps {
  label?: ReactNode;
  error?: string | null;
  hint?: ReactNode;
  containerClassName?: string;
}

function useFieldIds(providedId: string | undefined, error: string | null | undefined, hint: ReactNode) {
  const autoId = useId();
  const id = providedId ?? `qc-${autoId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : undefined, hint && !error ? hintId : undefined].filter(Boolean).join(' ') || undefined;
  return { id, errorId, hintId, describedBy, invalid: Boolean(error) };
}

export const inputClass =
  'w-full min-h-11 rounded-input border border-border bg-surface px-4 text-sm font-medium text-heading placeholder:text-muted placeholder:font-normal transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:text-muted aria-[invalid=true]:border-danger';

function FieldFrame({
  id,
  label,
  required,
  hint,
  hintId,
  error,
  errorId,
  containerClassName,
  children,
}: {
  id: string;
  label?: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  hintId: string;
  error?: string | null;
  errorId: string;
  containerClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx('space-y-1.5', containerClassName)}>
      {label && (
        <label htmlFor={id} className="block text-xs font-bold text-heading">
          {label}
          {required && (
            <span className="text-danger" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      {children}
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      <FormError id={errorId} message={error} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  FormError                                                                 */
/* -------------------------------------------------------------------------- */

export function FormError({ id, message, className }: { id?: string; message?: string | null; className?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className={cx('flex items-start gap-1.5 text-xs font-semibold text-danger', className)}>
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/*  Text inputs                                                               */
/* -------------------------------------------------------------------------- */

export interface TextInputProps extends ComponentPropsWithRef<'input'>, FieldOwnProps {
  leadingAddon?: string;
  trailing?: ReactNode;
}

export function TextInput({
  label,
  error,
  hint,
  containerClassName,
  id: idProp,
  className,
  required,
  leadingAddon,
  trailing,
  ...rest
}: TextInputProps) {
  const f = useFieldIds(idProp, error, hint);

  if (leadingAddon || trailing) {
    return (
      <FieldFrame
        id={f.id}
        label={label}
        required={required}
        hint={hint}
        hintId={f.hintId}
        error={error}
        errorId={f.errorId}
        containerClassName={containerClassName}
      >
        <div
          className={cx(
            'flex min-h-11 items-stretch overflow-hidden rounded-input border border-border bg-surface transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40',
            f.invalid && 'border-danger',
          )}
        >
          {leadingAddon && (
            <span className="inline-flex items-center border-r border-border bg-surface-secondary px-3 text-xs font-semibold text-body">
              {leadingAddon}
            </span>
          )}
          <input
            id={f.id}
            required={required}
            aria-invalid={f.invalid || undefined}
            aria-describedby={f.describedBy}
            className={cx(
              'min-w-0 flex-1 bg-transparent px-3 text-sm font-medium text-heading outline-none placeholder:font-normal placeholder:text-muted focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:text-muted',
              className,
            )}
            {...rest}
          />
          {trailing && <span className="inline-flex items-center pr-3 text-muted">{trailing}</span>}
        </div>
      </FieldFrame>
    );
  }

  return (
    <FieldFrame
      id={f.id}
      label={label}
      required={required}
      hint={hint}
      hintId={f.hintId}
      error={error}
      errorId={f.errorId}
      containerClassName={containerClassName}
    >
      <input
        id={f.id}
        required={required}
        aria-invalid={f.invalid || undefined}
        aria-describedby={f.describedBy}
        className={cx(inputClass, className)}
        {...rest}
      />
    </FieldFrame>
  );
}

export interface MobileInputProps extends Omit<TextInputProps, 'type' | 'leadingAddon'> {
  /** Value is the 10-digit national number (without +91). */
  value: string;
}

/** Indian mobile number input with a fixed +91 prefix. */
export function MobileInput({ label = 'Mobile Number', placeholder = '9876543210', ...rest }: MobileInputProps) {
  return (
    <TextInput
      {...rest}
      label={label}
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      maxLength={10}
      placeholder={placeholder}
      leadingAddon="+91"
    />
  );
}

export type EmailInputProps = Omit<TextInputProps, 'type'>;

export function EmailInput(props: EmailInputProps) {
  return <TextInput {...props} type="email" inputMode="email" autoComplete="email" />;
}

export type DateInputProps = Omit<TextInputProps, 'type'>;

export function DateInput(props: DateInputProps) {
  return <TextInput {...props} type="date" />;
}

/* -------------------------------------------------------------------------- */
/*  SelectInput                                                               */
/* -------------------------------------------------------------------------- */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectInputProps extends ComponentPropsWithRef<'select'>, FieldOwnProps {
  options: SelectOption[];
  placeholder?: string;
}

export function SelectInput({
  label,
  error,
  hint,
  containerClassName,
  id: idProp,
  className,
  required,
  options,
  placeholder,
  ...rest
}: SelectInputProps) {
  const f = useFieldIds(idProp, error, hint);
  return (
    <FieldFrame
      id={f.id}
      label={label}
      required={required}
      hint={hint}
      hintId={f.hintId}
      error={error}
      errorId={f.errorId}
      containerClassName={containerClassName}
    >
      <div className="relative">
        <select
          id={f.id}
          required={required}
          aria-invalid={f.invalid || undefined}
          aria-describedby={f.describedBy}
          className={cx(inputClass, 'cursor-pointer appearance-none pr-10', className)}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>
    </FieldFrame>
  );
}

/* -------------------------------------------------------------------------- */
/*  CurrencyInput                                                             */
/* -------------------------------------------------------------------------- */

export interface CurrencyInputProps
  extends Omit<ComponentPropsWithRef<'input'>, 'value' | 'onChange' | 'type'>,
    FieldOwnProps {
  value: string;
  onValueChange: (value: string) => void;
}

/** INR amount input with a ₹ prefix. Sanitises input to digits and one decimal point. */
export function CurrencyInput({
  label,
  error,
  hint,
  containerClassName,
  id: idProp,
  className,
  required,
  value,
  onValueChange,
  ...rest
}: CurrencyInputProps) {
  const f = useFieldIds(idProp, error, hint);
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1');
    onValueChange(cleaned);
  };
  return (
    <FieldFrame
      id={f.id}
      label={label}
      required={required}
      hint={hint}
      hintId={f.hintId}
      error={error}
      errorId={f.errorId}
      containerClassName={containerClassName}
    >
      <div
        className={cx(
          'flex min-h-11 items-stretch overflow-hidden rounded-input border border-border bg-surface transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40',
          f.invalid && 'border-danger',
        )}
      >
        <span className="inline-flex items-center border-r border-border bg-surface-secondary px-3 text-sm font-semibold text-body" aria-hidden="true">
          ₹
        </span>
        <input
          id={f.id}
          type="text"
          inputMode="decimal"
          required={required}
          value={value}
          onChange={handleChange}
          aria-invalid={f.invalid || undefined}
          aria-describedby={f.describedBy}
          className={cx(
            'min-w-0 flex-1 bg-transparent px-3 text-sm font-semibold tabular-nums text-heading outline-none placeholder:font-normal placeholder:text-muted focus:outline-none',
            className,
          )}
          {...rest}
        />
      </div>
    </FieldFrame>
  );
}

/* -------------------------------------------------------------------------- */
/*  FileUpload                                                                */
/* -------------------------------------------------------------------------- */

export interface FileUploadProps
  extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'value' | 'onChange'>,
    FieldOwnProps {
  onFiles: (files: File[]) => void;
  maxSizeMb?: number;
  buttonLabel?: string;
}

export function FileUpload({
  label = 'Upload document',
  error,
  hint,
  containerClassName,
  id: idProp,
  className,
  required,
  onFiles,
  maxSizeMb = 5,
  accept,
  multiple,
  buttonLabel = 'Choose file',
  ...rest
}: FileUploadProps) {
  const f = useFieldIds(idProp, error, hint);
  const [sizeError, setSizeError] = useState<string | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []);
    const maxBytes = maxSizeMb * 1024 * 1024;
    const tooLarge = list.filter((file) => file.size > maxBytes);
    const accepted = list.filter((file) => file.size <= maxBytes);
    setSizeError(
      tooLarge.length > 0
        ? `${tooLarge.length === 1 ? `"${tooLarge[0].name}" exceeds` : `${tooLarge.length} files exceed`} the ${maxSizeMb} MB limit.`
        : null,
    );
    if (accepted.length > 0) onFiles(accepted);
  };

  const shownError = error || sizeError;

  return (
    <FieldFrame
      id={f.id}
      label={label}
      required={required}
      hint={hint}
      hintId={f.hintId}
      error={shownError}
      errorId={f.errorId}
      containerClassName={containerClassName}
    >
      <label
        htmlFor={f.id}
        className={cx(
          'flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-input border border-dashed border-border bg-surface-secondary px-4 text-sm font-semibold text-heading transition-colors hover:border-primary hover:bg-primary-soft focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-navy',
          shownError && 'border-danger',
          className,
        )}
      >
        <UploadCloud className="h-4 w-4 text-muted" aria-hidden="true" />
        <span>{buttonLabel}</span>
        <input
          id={f.id}
          type="file"
          className="sr-only"
          required={required}
          accept={accept}
          multiple={multiple}
          aria-invalid={Boolean(shownError) || undefined}
          aria-describedby={f.describedBy}
          onChange={handleChange}
          {...rest}
        />
      </label>
    </FieldFrame>
  );
}

/* -------------------------------------------------------------------------- */
/*  Checkbox                                                                  */
/* -------------------------------------------------------------------------- */

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'>, FieldOwnProps {}

export function Checkbox({
  label,
  error,
  hint,
  containerClassName,
  id: idProp,
  className,
  ...rest
}: CheckboxProps) {
  const f = useFieldIds(idProp, error, hint);
  return (
    <div className={cx('space-y-1', containerClassName)}>
      <label htmlFor={f.id} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-body">
        <input
          id={f.id}
          type="checkbox"
          className={cx('h-5 w-5 shrink-0 cursor-pointer rounded accent-navy', className)}
          aria-invalid={f.invalid || undefined}
          aria-describedby={f.describedBy}
          {...rest}
        />
        {label && <span>{label}</span>}
      </label>
      {hint && !error && (
        <p id={f.hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      <FormError id={f.errorId} message={error} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  RadioGroup                                                                 */
/* -------------------------------------------------------------------------- */

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: string;
}

export interface RadioGroupProps {
  name: string;
  legend: string;
  options: RadioOption[];
  value: string;
  onValueChange: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
  error?: string | null;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/*  Textarea                                                                  */
/* -------------------------------------------------------------------------- */

export interface TextareaProps extends ComponentPropsWithRef<'textarea'>, FieldOwnProps {
  rows?: number;
}

export function Textarea({
  label,
  error,
  hint,
  containerClassName,
  id: idProp,
  className,
  required,
  rows = 4,
  ...rest
}: TextareaProps) {
  const f = useFieldIds(idProp, error, hint);
  return (
    <FieldFrame
      id={f.id}
      label={label}
      required={required}
      hint={hint}
      hintId={f.hintId}
      error={error}
      errorId={f.errorId}
      containerClassName={containerClassName}
    >
      <textarea
        id={f.id}
        rows={rows}
        required={required}
        aria-invalid={f.invalid || undefined}
        aria-describedby={f.describedBy}
        className={cx(inputClass, 'min-h-28 resize-y py-3 leading-relaxed', className)}
        {...rest}
      />
    </FieldFrame>
  );
}

/** Spec alias kept for one consistent vocabulary with TextInput/SelectInput. */
export { TextInput as Input, SelectInput as Select, DateInput as DatePicker };

export function RadioGroup({
  name,
  legend,
  options,
  value,
  onValueChange,
  orientation = 'vertical',
  error,
  className,
}: RadioGroupProps) {
  const autoId = useId();
  const errorId = `${autoId}-error`;
  return (
    <fieldset className={cx('space-y-2', className)} aria-describedby={error ? errorId : undefined}>
      <legend className="text-xs font-bold text-heading">{legend}</legend>
      <div className={cx('flex gap-3', orientation === 'vertical' ? 'flex-col' : 'flex-wrap')}>
        {options.map((opt) => {
          const id = `${autoId}-${opt.value}`;
          const checked = value === opt.value;
          return (
            <label
              key={opt.value}
              htmlFor={id}
              className={cx(
                'flex min-h-11 cursor-pointer items-start gap-2.5 rounded-input border px-3 py-2.5 text-sm transition-colors',
                checked ? 'border-primary bg-primary-soft' : 'border-border bg-surface hover:border-border-strong',
              )}
            >
              <input
                id={id}
                type="radio"
                name={name}
                value={opt.value}
                checked={checked}
                onChange={() => onValueChange(opt.value)}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-navy"
              />
              <span>
                <span className="block font-semibold text-heading">{opt.label}</span>
                {opt.description && <span className="mt-0.5 block text-xs text-muted">{opt.description}</span>}
              </span>
            </label>
          );
        })}
      </div>
      <FormError id={errorId} message={error} />
    </fieldset>
  );
}
