import type {ReactNode} from 'react';

/**
 * Light-mode counterpart to the underline-input pattern used on the Contact
 * page. Account pages render on a parchment background, so this uses ink
 * tones instead of parchment tones, but keeps the same gold focus-state
 * language for consistency across the site.
 */
export function AccountFieldShell({
  htmlFor,
  label,
  required,
  children,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="group">
      <label
        htmlFor={htmlFor}
        className="font-body text-xs uppercase tracking-[0.2em] text-ink/50"
      >
        {label}
        {required && <span className="text-amber">*</span>}
      </label>
      <div className="mt-2 border-b border-ink/15 transition-colors group-focus-within:border-gold">
        {children}
      </div>
    </div>
  );
}

export const accountInputClasses =
  'w-full bg-transparent py-2.5 font-body text-[15px] text-ink placeholder:text-ink/30 outline-none';

export function AccountFieldError({message}: {message?: string | null}) {
  if (!message) return null;
  return (
    <p className="mt-2 font-body text-xs text-amber">
      {message}
    </p>
  );
}

export function AccountPrimaryButton({
  children,
  disabled,
  formMethod,
  type = 'submit',
}: {
  children: ReactNode;
  disabled?: boolean;
  formMethod?: 'POST' | 'PUT' | 'DELETE';
  type?: 'submit' | 'button';
}) {
  return (
    <button
      type={type}
      formMethod={formMethod}
      disabled={disabled}
      className="inline-flex items-center gap-2 bg-gold px-6 py-3 font-body text-sm font-medium text-ink transition-colors hover:bg-amber hover:text-parchment disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function AccountSecondaryButton({
  children,
  disabled,
  formMethod,
}: {
  children: ReactNode;
  disabled?: boolean;
  formMethod?: 'POST' | 'PUT' | 'DELETE';
}) {
  return (
    <button
      type="submit"
      formMethod={formMethod}
      disabled={disabled}
      className="font-body text-sm text-ink/50 underline decoration-ink/20 underline-offset-4 transition-colors hover:text-amber disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}
