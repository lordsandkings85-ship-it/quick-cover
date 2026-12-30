import { FormEvent, ReactNode, useState } from 'react';
import { Briefcase, Eye, EyeOff, Lock, LogOut, ShieldCheck, UserCheck, ArrowRight } from 'lucide-react';
import { quickcoverApi, type StaffLoginResponse } from '../lib/apiClient';
import { Alert } from './ui';

export type StaffPortalKind = 'admin' | 'employee' | 'agent';

export interface StaffSession {
  portal: StaffPortalKind;
  accessToken: string;
  refreshToken: string;
  sessionId: string;
  user: StaffLoginResponse['user'];
}

const PORTAL_CONFIG: Record<
  StaffPortalKind,
  {
    title: string;
    eyebrow: string;
    heading: string;
    description: string;
    allowedRoles: readonly string[];
    placeholder: string;
    badge: string;
  }
> = {
  admin: {
    title: 'Admin Console',
    eyebrow: 'Restricted Internal Portal',
    heading: 'Admin Console Sign In',
    description:
      'Authorized platform administrators and operations managers only. Sign in with your provisioned corporate email or mobile number and password.',
    allowedRoles: [
      'SUPER_ADMIN',
      'ORGANIZATION_ADMIN',
      'ADMIN',
      'OPERATIONS_MANAGER',
      'INSURANCE_MANAGER',
      'CLAIMS_MANAGER',
      'FINANCE_MANAGER',
      'SUPPORT_MANAGER',
      'AUDITOR',
    ],
    placeholder: 'admin@company.example',
    badge: 'ADMIN ACCESS',
  },
  employee: {
    title: 'Employee Portal',
    eyebrow: 'Internal Operations Workspace',
    heading: 'Employee Portal Sign In',
    description:
      'QuickCover employees and operations executives only. Sign in with your staff email or mobile number and password to access assigned queues.',
    allowedRoles: [
      'SUPER_ADMIN',
      'ORGANIZATION_ADMIN',
      'ADMIN',
      'INSURANCE_MANAGER',
      'OPERATIONS_MANAGER',
      'SALES_EXECUTIVE',
      'UNDERWRITER',
      'CLAIMS_MANAGER',
      'CLAIMS_EXECUTIVE',
      'CUSTOMER_SUPPORT',
      'FINANCE_EXECUTIVE',
      'FINANCE_MANAGER',
      'SUPPORT_MANAGER',
    ],
    placeholder: 'employee@company.example',
    badge: 'STAFF ACCESS',
  },
  agent: {
    title: 'Agent Portal',
    eyebrow: 'Authorized Partner Workspace',
    heading: 'Agent Portal Sign In',
    description:
      'Authorized POSP agents only. Sign in with your registered agent email or mobile number and password to manage attributable leads and commissions.',
    allowedRoles: ['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'AGENT'],
    placeholder: 'agent@company.example',
    badge: 'AGENT ACCESS',
  },
};

function hasPortalAccess(portal: StaffPortalKind, roles: string[]): boolean {
  const allowed = PORTAL_CONFIG[portal].allowedRoles;
  return roles.some((role) => allowed.includes(role));
}

interface StaffAuthGateProps {
  portal: StaffPortalKind;
  session: StaffSession | null;
  onAuthenticated: (session: StaffSession) => void;
  onSignOut: (portal: StaffPortalKind) => void;
  children: ReactNode;
}

/**
 * Standalone, credential-gated shell for internal Admin and Employee portals.
 * Keeps staff sessions strictly in memory (never written to localStorage or sessionStorage)
 * and renders completely separate from the public customer-facing website chrome.
 */
export function StaffAuthGate({
  portal,
  session,
  onAuthenticated,
  onSignOut,
  children,
}: StaffAuthGateProps) {
  const config = PORTAL_CONFIG[portal];
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthorizedSession =
    session && session.portal === portal && hasPortalAccess(portal, session.user.roles);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedId = identifier.trim();
    if (!trimmedId) {
      setError('Enter your staff email address or registered mobile number.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await quickcoverApi.staffLogin(trimmedId, password);
      if (!res.ok || !res.data) {
        if (res.offline) {
          setError(
            'Authentication server is unreachable. Start the backend API and PostgreSQL database to sign in with staff credentials.',
          );
        } else {
          setError(res.error || 'Invalid credentials or account temporarily locked.');
        }
        return;
      }

      if (!hasPortalAccess(portal, res.data.user.roles)) {
        await quickcoverApi.staffLogout(res.data.accessToken);
        setError(
          `This account does not have permission to access the ${config.title}. Sign in with an authorized ${portal} account.`,
        );
        return;
      }

      setPassword('');
      onAuthenticated({
        portal,
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        sessionId: res.data.sessionId,
        user: res.data.user,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (session?.accessToken) {
      await quickcoverApi.staffLogout(session.accessToken);
    }
    onSignOut(portal);
  };

  const PortalIcon = portal === 'admin' ? ShieldCheck : portal === 'agent' ? UserCheck : Briefcase;

  if (!isAuthorizedSession) {
    return (
      <div className="min-h-[100svh] bg-[#041910] text-slate-100 flex flex-col">
        <header className="border-b border-[#17523a] bg-[#072b1c]/90 backdrop-blur">
          <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-10 xl:px-14">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-display text-lg font-extrabold text-white">
                Q
              </span>
              <div className="leading-tight">
                <p className="font-display text-sm font-extrabold text-white">
                  QuickCover <span className="text-[#f3a472]">{config.title}</span>
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300">
                  {config.eyebrow}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#17523a] bg-[#0c3825] px-3 py-1 text-[10px] font-bold tracking-wider text-slate-200">
              <Lock className="h-3 w-3 text-primary" aria-hidden="true" />
              {config.badge}
            </span>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="flex-1 flex items-center justify-center px-4 py-12 outline-none">
          <div className="w-full max-w-md rounded-3xl border border-[#17523a] bg-[#072b1c]/95 p-7 sm:p-8 shadow-2xl space-y-6">
            <div className="space-y-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 border border-primary/30 text-primary">
                <PortalIcon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
                {config.heading}
              </h1>
              <p className="text-sm leading-relaxed text-slate-400">
                {config.description}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor={`${portal}-identifier`}
                  className="block text-xs font-bold text-slate-200 mb-1.5"
                >
                  Corporate Email or Mobile Number
                </label>
                <input
                  id={`${portal}-identifier`}
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={config.placeholder}
                  className="h-12 w-full rounded-xl border border-[#1c6246] bg-[#041910] px-4 text-sm text-white placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div>
                <label
                  htmlFor={`${portal}-password`}
                  className="block text-xs font-bold text-slate-200 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id={`${portal}-password`}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-12 w-full rounded-xl border border-[#1c6246] bg-[#041910] pl-4 pr-12 text-sm text-white placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <Alert tone="danger">
                  {error}
                </Alert>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{submitting ? 'Verifying credentials…' : `Sign in to ${config.title}`}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="border-t border-[#17523a] pt-4 space-y-2 text-[11px] leading-relaxed text-slate-300">
              <p className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Lock className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                Protected by server-enforced JWT &amp; RBAC
              </p>
              <p>
                Failed attempts are rate-limited and trigger temporary account lockout. Session tokens are held strictly in memory and cleared on sign out or refresh.
              </p>
            </div>
          </div>
        </main>

        <footer className="border-t border-[#17523a] py-4 text-center text-[11px] text-slate-400">
          QuickCover Internal Operations · Not intended for customer access
        </footer>
      </div>
    );
  }

  const displayIdentity = session.user.email || session.user.phone;
  const primaryRole = session.user.roles[0] || session.user.userType;

  return (
    <div className="min-h-[100svh] flex flex-col bg-background text-body">
      <header className="sticky top-0 z-40 h-16 border-b border-[#17523a] bg-navy text-white shadow-sm">
        <div className="flex h-full w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-base font-extrabold text-white">
              Q
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-sm font-extrabold text-white">
                QuickCover <span className="text-primary">{config.title}</span>
              </p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                Separate Internal Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-xs font-bold text-white">{displayIdentity}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                {primaryRole.replace(/_/g, ' ')}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#17523a] bg-[#0c3825] px-3.5 text-xs font-bold text-slate-100 transition-colors hover:border-primary hover:text-primary"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
    </div>
  );
}
