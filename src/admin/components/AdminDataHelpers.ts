export interface InspectorRecord {
  title: string;
  subtitle?: string;
  status?: string;
  source?: 'PostgreSQL' | 'Local Preview' | 'Configuration';
  fields: { label: string; value: string }[];
  raw?: Record<string, unknown>;
}

export function formatInr(amount: unknown): string {
  const numeric = Number(amount ?? 0);
  if (!Number.isFinite(numeric)) return '₹0';
  return `₹${numeric.toLocaleString('en-IN')}`;
}

export function formatShortDate(value: unknown): string {
  if (!value) return '—';
  const str = String(value);
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str.slice(0, 16);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function maskPhone(value: unknown): string {
  const s = String(value ?? '').trim();
  if (!s) return '—';
  if (s.length <= 4) return s;
  return `${'•'.repeat(Math.max(2, s.length - 4))}${s.slice(-4)}`;
}

export function maskEmail(value: unknown): string {
  const s = String(value ?? '').trim();
  if (!s || !s.includes('@')) return s || '—';
  const [local, domain] = s.split('@');
  if (local.length <= 2) return `${local[0] ?? '*'}*@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function exportRowsToCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function matchesSearch(record: unknown, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  try {
    return JSON.stringify(record).toLowerCase().includes(q);
  } catch {
    return true;
  }
}

export function readStr(obj: Record<string, unknown> | undefined | null, key: string, fallback = '—'): string {
  if (!obj) return fallback;
  const val = obj[key];
  if (val === null || val === undefined || val === '') return fallback;
  return String(val);
}

export function readNestedStr(
  obj: Record<string, unknown> | undefined | null,
  path: string[],
  fallback = '—',
): string {
  let current: unknown = obj;
  for (const key of path) {
    if (!current || typeof current !== 'object') return fallback;
    current = (current as Record<string, unknown>)[key];
  }
  if (current === null || current === undefined || current === '') return fallback;
  return String(current);
}
