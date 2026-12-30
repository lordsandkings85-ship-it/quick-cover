import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { ClaimItem, PolicyRecord } from '../lib/store';

function useDocumentDarkMode(): boolean {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  return dark;
}

const CHART_COLORS_LIGHT = ['#da6119', '#072b1c', '#aa5b28', '#059669', '#d97706'];
const CHART_COLORS_DARK = ['#da6119', '#10b981', '#ea7835', '#f29a63', '#fbbf24'];

export function AdminCharts({
  policies,
  claims,
  dark: explicitDark,
}: {
  policies: PolicyRecord[];
  claims: ClaimItem[];
  dark?: boolean;
}) {
  const observedDark = useDocumentDarkMode();
  const isDark = explicitDark ?? observedDark;

  const palette = isDark ? CHART_COLORS_DARK : CHART_COLORS_LIGHT;
  const gridColor = isDark ? '#17523a' : '#dbe3da';
  const tickColor = isDark ? '#8ea99b' : '#536b5f';
  const tooltipStyle = {
    borderRadius: 12,
    border: `1px solid ${isDark ? '#17523a' : '#dbe3da'}`,
    backgroundColor: isDark ? '#072b1c' : '#ffffff',
    color: isDark ? '#f5f7f4' : '#072b1c',
    fontSize: 12,
    boxShadow: isDark ? '0 16px 32px -12px rgba(0, 0, 0, 0.55)' : '0 14px 28px -12px rgba(7, 43, 28, 0.16)',
  };

  const categoryTotals = policies.reduce<Record<string, number>>((acc, p) => {
    const key = p.category || 'Other';
    acc[key] = (acc[key] || 0) + (p.totalPremium ?? p.basePremium ?? 0);
    return acc;
  }, {});

  const categoryData = Object.entries(categoryTotals).map(([name, premium]) => ({
    name: name.toUpperCase(),
    premium,
  }));

  const claimStatuses = claims.reduce<Record<string, number>>((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, {});

  const claimData = Object.entries(claimStatuses).map(([name, value]) => ({ name, value }));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="bento-card p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-deep dark:text-primary">
              Portfolio mix
            </p>
            <h3 className="mt-0.5 font-display text-sm font-extrabold text-heading">
              Written Premium by Category (₹)
            </h3>
          </div>
          <span className="qc-slashed-zero rounded-full border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-bold tabular-nums text-body">
            {categoryData.length} lines
          </span>
        </div>

        <div className="h-56 w-full">
          {categoryData.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted">
              No policy premium records available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: tickColor }} axisLine={{ stroke: gridColor }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(218, 97, 25, 0.08)' : 'rgba(218, 97, 25, 0.06)' }}
                  formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Premium']}
                  contentStyle={tooltipStyle}
                />
                <Bar dataKey="premium" fill="#da6119" radius={[8, 8, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bento-card p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-deep dark:text-primary">
              Claims queue
            </p>
            <h3 className="mt-0.5 font-display text-sm font-extrabold text-heading">
              Claims Status Distribution
            </h3>
          </div>
          <span className="qc-slashed-zero rounded-full border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-bold tabular-nums text-body">
            {claims.length} claims
          </span>
        </div>

        <div className="h-56 w-full flex flex-col sm:flex-row items-center gap-3">
          {claimData.length === 0 ? (
            <div className="flex h-full w-full items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted">
              No claims recorded yet.
            </div>
          ) : (
            <>
              <div className="h-44 w-full sm:w-3/5">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={claimData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={70}
                      paddingAngle={claimData.length > 1 ? 3 : 0}
                      stroke={isDark ? '#072b1c' : '#ffffff'}
                      strokeWidth={2}
                    >
                      {claimData.map((entry, idx) => (
                        <Cell key={entry.name} fill={palette[idx % palette.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="w-full sm:w-2/5 space-y-1.5 text-xs">
                {claimData.map((c, idx) => (
                  <li key={c.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0 text-body">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: palette[idx % palette.length] }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="qc-slashed-zero font-bold tabular-nums text-heading">{c.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
