import { describe, it, expect } from 'vitest';
import { hasAdminPermission, ROLE_PERMISSIONS } from '../../admin/types/admin.types';

describe('Phase 5 Admin RBAC permission boundaries', () => {
  it('grants SUPER_ADMIN platform-wide integration and role management permissions', () => {
    expect(hasAdminPermission('SUPER_ADMIN', 'roles:manage')).toBe(true);
    expect(hasAdminPermission('SUPER_ADMIN', 'integrations:manage')).toBe(true);
    expect(hasAdminPermission('SUPER_ADMIN', 'settings:manage')).toBe(true);
  });

  it('prevents ORGANIZATION_ADMIN from managing global integrations or platform roles', () => {
    expect(hasAdminPermission('ORGANIZATION_ADMIN', 'roles:manage')).toBe(false);
    expect(hasAdminPermission('ORGANIZATION_ADMIN', 'integrations:manage')).toBe(false);
    expect(hasAdminPermission('ORGANIZATION_ADMIN', 'customers:manage')).toBe(true);
  });

  it('enforces read-only access for AUDITOR', () => {
    expect(hasAdminPermission('AUDITOR', 'audit:view')).toBe(true);
    expect(hasAdminPermission('AUDITOR', 'finance:view')).toBe(true);
    expect(hasAdminPermission('AUDITOR', 'claims:approve')).toBe(false);
    expect(hasAdminPermission('AUDITOR', 'finance:approve')).toBe(false);
    expect(hasAdminPermission('AUDITOR', 'customers:manage')).toBe(false);
    expect(hasAdminPermission('AUDITOR', 'settings:manage')).toBe(false);
  });

  it('isolates finance approvals to FINANCE_MANAGER and claim approvals to CLAIMS_MANAGER', () => {
    expect(hasAdminPermission('FINANCE_MANAGER', 'finance:approve')).toBe(true);
    expect(hasAdminPermission('FINANCE_MANAGER', 'claims:approve')).toBe(false);
    expect(hasAdminPermission('CLAIMS_MANAGER', 'claims:approve')).toBe(true);
    expect(hasAdminPermission('CLAIMS_MANAGER', 'finance:approve')).toBe(false);
  });

  it('never grants privilege escalation permissions to SUPPORT_MANAGER', () => {
    expect(ROLE_PERMISSIONS.SUPPORT_MANAGER).not.toContain('roles:manage');
    expect(ROLE_PERMISSIONS.SUPPORT_MANAGER).not.toContain('settings:manage');
    expect(ROLE_PERMISSIONS.SUPPORT_MANAGER).not.toContain('finance:approve');
  });
});
