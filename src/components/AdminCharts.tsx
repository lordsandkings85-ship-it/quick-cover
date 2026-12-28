import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AppState } from '../lib/store';

const PIE_COLORS = ['#FFBB00', '#0F172A', '#059669', '#0284C7', '#D97706', '#64748B'];

export function AdminCharts({ state }: { state: AppState }) {
  const categoryPremiumMap = new Map<string, number>();
  for (const p of state.policies) {
    categoryPremiumMap.set(p.category, (categoryPremiumMap.get(p.category) ?? 0) + p.totalPremium);
  }
  const premiumData = Array.from(categoryPremiumMap.entries()).map(([category, premium]) => ({
    category,
    premium,
  }));

  const claimStatusMap = new Map<string, number>();
  for (const c of state.claims) {
    claimStatusMap.set(c.status, (claimStatusMap.get(c.status) ?? 0) + 1);
  }
  const claimData = Array.from(claimStatusMap.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bento-card p-5 space-y-3">
        <div>
          <h3 className="font-display text-sm font-extrabold text-slate-900">Premium by Category</h3>
          <p className="text-[11px] text-slate-500">Computed from active policy records (INR)</p>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={premiumData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Premium']} />
              <Bar dataKey="premium" fill="#FFBB00" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bento-card p-5 space-y-3">
        <div>
          <h3 className="font-display text-sm font-extrabold text-slate-900">Claims Status Distribution</h3>
          <p className="text-[11px] text-slate-500">Live breakdown from registered claims</p>
        </div>
        <div className="h-56">
          {claimData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              No claims recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={claimData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {claimData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="flex flex-wrap gap-3 text-[11px] text-slate-600">
          {claimData.map((entry, idx) => (
            <span key={entry.name} className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
              {entry.name} ({entry.value})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
