import { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { AdminPermission, AdminRole, hasAdminPermission } from '../types/admin.types';

interface PermissionGateProps {
  role: AdminRole;
  permission: AdminPermission;
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * UI-level RBAC gate. Mirrors backend role policy; real authorization is always
 * enforced server-side on every `/api/v1/admin/*` endpoint.
 */
export function PermissionGate({ role, permission, children, fallback }: PermissionGateProps) {
  if (hasAdminPermission(role, permission)) {
    return <>{children}</>;
  }
  return fallback !== undefined ? (
    <>{fallback}</>
  ) : (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-primary/35 bg-primary-soft/65 p-4 text-xs text-heading dark:border-primary/40 dark:bg-[#0c3825] dark:text-[#f5f7f4]"
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0 leading-relaxed">
        <p className="font-bold">Permission boundary enforced</p>
        <p className="mt-0.5 text-muted">
          Role view <strong className="text-heading">{role.replace(/_/g, ' ')}</strong> does not include{' '}
          <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-brand-deep dark:bg-[#072b1c] dark:text-primary">
            {permission}
          </code>
          . Protected API requests are rejected server-side.
        </p>
      </div>
    </div>
  );
}
