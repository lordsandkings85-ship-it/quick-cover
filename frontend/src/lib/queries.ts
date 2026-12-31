import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from './apiClient';

export interface BackendAdminMetrics {
  totalCustomers: number;
  activeCustomers: number;
  totalPolicies: number;
  activePolicies: number;
  expiredPolicies: number;
  pendingRenewals: number;
  totalClaims: number;
  pendingClaims: number;
  approvedClaims: number;
  successfulPayments: number;
  premiumCollection: number;
}

export function useBackendAdminMetrics(token?: string) {
  return useQuery({
    queryKey: ['admin', 'metrics'],
    enabled: Boolean(token),
    retry: false,
    queryFn: async () => {
      const res = await apiRequest<BackendAdminMetrics>('/admin/dashboard', { token });
      if (!res.ok) throw new Error(res.error || 'Failed to load metrics');
      return res.data!;
    },
  });
}

export function useBackendProducts() {
  return useQuery({
    queryKey: ['products'],
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      const res = await apiRequest<any[]>('/products');
      if (!res.ok) throw new Error(res.error || 'Backend unavailable');
      return res.data ?? [];
    },
  });
}

export function useCreateQuoteMutation() {
  return useMutation({
    mutationFn: async (payload: {
      productCode: string;
      identifier: string;
      basePremiumInput: number;
      ncbPct?: number;
    }) => {
      const res = await apiRequest('/quotes', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(res.error || 'Quote request failed');
      return res.data;
    },
  });
}

export function useRequestOtpMutation() {
  return useMutation({
    mutationFn: async (phone: string) => {
      const res = await apiRequest<{ sent: boolean; expiresInSeconds: number }>('/auth/otp/request', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      });
      if (!res.ok) throw new Error(res.error || 'OTP request failed');
      return res.data!;
    },
  });
}
