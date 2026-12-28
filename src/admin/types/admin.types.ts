export type AdminRole =
  | 'SUPER_ADMIN'
  | 'ORGANIZATION_ADMIN'
  | 'INSURANCE_MANAGER'
  | 'CLAIMS_MANAGER'
  | 'FINANCE_MANAGER'
  | 'SUPPORT_MANAGER'
  | 'AUDITOR';

export type AdminPermission =
  | 'dashboard:view'
  | 'customers:manage'
  | 'employees:manage'
  | 'agents:manage'
  | 'roles:manage'
  | 'products:manage'
  | 'insurers:manage'
  | 'operations:view'
  | 'claims:approve'
  | 'finance:view'
  | 'finance:approve'
  | 'support:manage'
  | 'cms:manage'
  | 'reports:export'
  | 'audit:view'
  | 'settings:manage'
  | 'integrations:manage';

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ORGANIZATION_ADMIN: 'Organization Admin',
  INSURANCE_MANAGER: 'Insurance Manager',
  CLAIMS_MANAGER: 'Claims Manager',
  FINANCE_MANAGER: 'Finance Manager',
  SUPPORT_MANAGER: 'Support Manager',
  AUDITOR: 'Auditor (Read-Only)',
};

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  SUPER_ADMIN: [
    'dashboard:view', 'customers:manage', 'employees:manage', 'agents:manage', 'roles:manage',
    'products:manage', 'insurers:manage', 'operations:view', 'claims:approve', 'finance:view',
    'finance:approve', 'support:manage', 'cms:manage', 'reports:export', 'audit:view',
    'settings:manage', 'integrations:manage',
  ],
  ORGANIZATION_ADMIN: [
    'dashboard:view', 'customers:manage', 'employees:manage', 'agents:manage',
    'products:manage', 'insurers:manage', 'operations:view', 'claims:approve', 'finance:view',
    'finance:approve', 'support:manage', 'cms:manage', 'reports:export', 'audit:view',
    'settings:manage',
  ],
  INSURANCE_MANAGER: [
    'dashboard:view', 'products:manage', 'operations:view', 'reports:export', 'audit:view',
  ],
  CLAIMS_MANAGER: [
    'dashboard:view', 'operations:view', 'claims:approve', 'reports:export', 'audit:view',
  ],
  FINANCE_MANAGER: [
    'dashboard:view', 'finance:view', 'finance:approve', 'reports:export', 'audit:view',
  ],
  SUPPORT_MANAGER: [
    'dashboard:view', 'customers:manage', 'support:manage', 'reports:export',
  ],
  AUDITOR: [
    'dashboard:view', 'operations:view', 'finance:view', 'reports:export', 'audit:view',
  ],
};

export function hasAdminPermission(role: AdminRole, permission: AdminPermission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export type AdminModuleId =
  | 'dashboard'
  | 'analytics'
  | 'customers'
  | 'employees'
  | 'agents'
  | 'administrators'
  | 'roles'
  | 'products'
  | 'insurers'
  | 'quotes'
  | 'proposals'
  | 'underwriting'
  | 'policies'
  | 'claims'
  | 'renewals'
  | 'payments'
  | 'refunds'
  | 'reconciliation'
  | 'commissions'
  | 'tickets'
  | 'notifications'
  | 'feedback'
  | 'documents'
  | 'cms'
  | 'reports'
  | 'audit'
  | 'orgSettings'
  | 'systemSettings'
  | 'integrations'
  | 'security'
  | 'activity';
