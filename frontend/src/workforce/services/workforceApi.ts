import { apiRequest } from '../../lib/apiClient';

export const employeeApi = {
  getDashboard: (token: string) => apiRequest<Record<string, unknown>>('/employee/dashboard', { token }),
  listTasks: (token: string) => apiRequest<unknown[]>('/employee/tasks', { token }),
  createTask: (token: string, payload: { title: string; priority?: string; dueDate?: string }) =>
    apiRequest('/employee/tasks', { method: 'POST', token, body: JSON.stringify(payload) }),
  updateTask: (token: string, id: string, payload: { status?: string; priority?: string; note?: string }) =>
    apiRequest(`/employee/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', token, body: JSON.stringify(payload) }),
  listCustomers: (token: string) => apiRequest<unknown[]>('/employee/customers', { token }),
  listLeads: (token: string) => apiRequest<unknown[]>('/employee/leads', { token }),
  listClaims: (token: string) => apiRequest<unknown[]>('/employee/claims', { token }),
  listTickets: (token: string) => apiRequest<unknown[]>('/employee/support-tickets', { token }),
  getPerformance: (token: string) => apiRequest<Record<string, unknown>>('/employee/performance', { token }),
};

export const agentApi = {
  getDashboard: (token: string) => apiRequest<Record<string, unknown>>('/agent/dashboard', { token }),
  getCredentials: (token: string) => apiRequest<unknown[]>('/agent/credentials', { token }),
  listLeads: (token: string) => apiRequest<unknown[]>('/agent/leads', { token }),
  createLead: (token: string, payload: { fullName: string; phone: string; productCode: string; estPremium?: number }) =>
    apiRequest('/agent/leads', { method: 'POST', token, body: JSON.stringify(payload) }),
  listCustomers: (token: string) => apiRequest<unknown[]>('/agent/customers', { token }),
  listProducts: (token: string) => apiRequest<unknown[]>('/agent/products', { token }),
  listPolicies: (token: string) => apiRequest<unknown[]>('/agent/policies', { token }),
  listCommissions: (token: string) => apiRequest<unknown[]>('/agent/commissions', { token }),
  submitDispute: (token: string, payload: { commissionId?: string; reason: string }) =>
    apiRequest('/agent/commission-disputes', { method: 'POST', token, body: JSON.stringify(payload) }),
};
