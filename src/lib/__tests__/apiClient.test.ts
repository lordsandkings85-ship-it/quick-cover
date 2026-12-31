import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, quickcoverApi } from '../apiClient';

describe('apiClient', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('defaults to the same-origin /api/v1 prefix for Vercel Services routing', () => {
    expect(quickcoverApi.baseUrl).toBe('/api/v1');
  });

  it('treats non-JSON 404 or 5xx HTML responses from static/proxy servers as offline fallback', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response('<!doctype html><html>404</html>', {
        status: 404,
        headers: { 'content-type': 'text/html' },
      }),
    ) as typeof fetch;

    const result = await apiRequest('/claims/track', { method: 'POST', body: '{}' });
    expect(result.ok).toBe(false);
    expect(result.offline).toBe(true);
    expect(result.status).toBe(404);
  });

  it('preserves structured JSON API 404 errors from the NestJS backend', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: { message: 'Claim not found' } }), {
        status: 404,
        headers: { 'content-type': 'application/json' },
      }),
    ) as typeof fetch;

    const result = await apiRequest('/claims/track', { method: 'POST', body: '{}' });
    expect(result.ok).toBe(false);
    expect(result.offline).toBeUndefined();
    expect(result.status).toBe(404);
    expect(result.error).toBe('Claim not found');
  });
});
