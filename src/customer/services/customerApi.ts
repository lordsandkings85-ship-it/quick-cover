import { apiRequest } from '../../lib/apiClient';
import { CustomerConsentRecord, CustomerSessionRecord } from '../types';

/**
 * Typed REST client connecting the Customer Portal to Phase 4 NestJS endpoints
 * under `/api/v1/customer/*`. All requests attach the Bearer token when present.
 */
export const customerApi = {
  getDashboard: (token: string) => apiRequest<Record<string, unknown>>('/customer/dashboard', { token }),
  listPolicies: (token: string) => apiRequest<unknown[]>('/customer/policies', { token }),
  getPolicy: (token: string, id: string) => apiRequest<Record<string, unknown>>(`/customer/policies/${encodeURIComponent(id)}`, { token }),
  listClaims: (token: string) => apiRequest<unknown[]>('/customer/claims', { token }),
  registerClaim: (token: string, payload: { policyId: string; incidentDate: string; description: string }) =>
    apiRequest('/customer/claims', { method: 'POST', token, body: JSON.stringify(payload) }),
  listRenewals: (token: string) => apiRequest<unknown[]>('/customer/renewals', { token }),
  listPayments: (token: string) => apiRequest<unknown[]>('/customer/payments', { token }),
  listDocuments: (token: string) => apiRequest<unknown[]>('/customer/documents', { token }),
  getProfile: (token: string) => apiRequest<Record<string, unknown>>('/customer/profile', { token }),
  updateProfile: (token: string, payload: { fullName?: string; city?: string; pincode?: string }) =>
    apiRequest('/customer/profile', { method: 'PATCH', token, body: JSON.stringify(payload) }),
  listConsents: (token: string) => apiRequest<CustomerConsentRecord[]>('/customer/profile/consents', { token }),
  listSupport: (token: string) => apiRequest<unknown[]>('/customer/support', { token }),
  createSupport: (token: string, payload: { subject: string; policyNumber?: string; message?: string }) =>
    apiRequest('/customer/support', { method: 'POST', token, body: JSON.stringify(payload) }),
  listNotifications: (token: string) => apiRequest<unknown[]>('/customer/notifications', { token }),
  markAllRead: (token: string) => apiRequest('/customer/notifications/read-all', { method: 'PATCH', token }),
  listSessions: (token: string) => apiRequest<CustomerSessionRecord[]>('/customer/security/sessions', { token }),
  revokeSession: (token: string, id: string) =>
    apiRequest(`/customer/security/sessions/${encodeURIComponent(id)}`, { method: 'DELETE', token }),
  requestDataExport: (token: string) =>
    apiRequest('/customer/security/data-export', { method: 'POST', token }),
  requestAccountClosure: (token: string) =>
    apiRequest('/customer/security/account-closure', { method: 'POST', token }),
};
