import { apiRequest } from '../../lib/apiClient';

/**
 * Typed REST client for Phase 5 Admin Control Center endpoints under `/api/v1/admin/*`.
 * All endpoints require Bearer JWT and server-enforced RBAC roles.
 */
export const adminApi = {
  getDashboard: (token: string) => apiRequest<Record<string, unknown>>('/admin/dashboard', { token }),
  listCustomers: (token: string, page = 1, pageSize = 25) =>
    apiRequest<unknown[]>(`/admin/customers?page=${page}&pageSize=${pageSize}`, { token }),
  listEmployees: (token: string) => apiRequest<unknown[]>('/admin/employees', { token }),
  listAgents: (token: string) => apiRequest<unknown[]>('/admin/agents', { token }),
  listRoles: (token: string) => apiRequest<unknown[]>('/admin/roles', { token }),
  listPermissions: (token: string) => apiRequest<unknown[]>('/admin/permissions', { token }),
  listInsurers: (token: string) => apiRequest<unknown[]>('/admin/insurers', { token }),
  listProducts: (token: string) => apiRequest<unknown[]>('/admin/products', { token }),
  listQuotes: (token: string) => apiRequest<unknown[]>('/admin/quotes', { token }),
  listProposals: (token: string) => apiRequest<unknown[]>('/admin/proposals', { token }),
  listUnderwriting: (token: string) => apiRequest<unknown[]>('/admin/underwriting', { token }),
  listPolicies: (token: string) => apiRequest<unknown[]>('/admin/policies', { token }),
  listClaims: (token: string) => apiRequest<unknown[]>('/admin/claims', { token }),
  listPayments: (token: string) => apiRequest<unknown[]>('/admin/payments', { token }),
  listRefunds: (token: string) => apiRequest<unknown[]>('/admin/refunds', { token }),
  listCommissions: (token: string) => apiRequest<unknown[]>('/admin/commissions', { token }),
  listTickets: (token: string) => apiRequest<unknown[]>('/admin/support/tickets', { token }),
  getSettings: (token: string) => apiRequest<unknown[]>('/admin/settings', { token }),
  getIntegrations: (token: string) =>
    apiRequest<{ key: string; name: string; configured: boolean }[]>('/admin/integrations', { token }),
  getAuditLogs: (token: string, page = 1, pageSize = 25) =>
    apiRequest<unknown[]>(`/admin/audit-logs?page=${page}&pageSize=${pageSize}`, { token }),
};
