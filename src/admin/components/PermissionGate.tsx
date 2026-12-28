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
 * UI-level permission helper. Always enforce authorization server-side via NestJS Guards.
 */
export function PermissionGate({ role, permission, children, fallback }: PermissionGateProps) {
  if (hasAdminPermission(role, permission)) {
    return <>{children}</>;
  }
  return fallback !== undefined ? (
    <>{fallback}</>
  ) : (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-center gap-2">
      <ShieldAlert className="h-4 w-4 shrink-0" />
      <span>
        Your current role view (<strong>{role}</strong>) does not include <code>{permission}</code>. Server-side RBAC blocks unauthorized calls.
      </span>
    </div>
  );
}
