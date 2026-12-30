import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface DonutChartProps {
  primaryLabel: string;
  primaryValue: number;
  secondaryLabel: string;
  secondaryValue: number;
  centerTop: string;
  centerMain: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export function DonutBreakdownChart({
  primaryLabel,
  primaryValue,
  secondaryLabel,
  secondaryValue,
  centerTop,
  centerMain,
  primaryColor = '#072b1c',
  secondaryColor = '#da6119',
}: DonutChartProps) {
  const total = Math.max(1, primaryValue + secondaryValue);
  const pRatio = primaryValue / total;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const primaryDash = circumference * pRatio;
  const secondaryDash = circumference * (1 - pRatio);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-44 h-44">
        <svg viewBox="0 0 148 148" className="w-full h-full -rotate-90" role="img" aria-label={`${primaryLabel} vs ${secondaryLabel} breakdown`}>
          <circle cx="74" cy="74" r={radius} fill="none" stroke="#e5e5eb" strokeWidth="18" />
          <circle
            cx="74"
            cy="74"
            r={radius}
            fill="none"
            stroke={primaryColor}
            strokeWidth="18"
            strokeDasharray={`${primaryDash} ${circumference}`}
            strokeLinecap="butt"
          />
          <circle
            cx="74"
            cy="74"
            r={radius}
            fill="none"
            stroke={secondaryColor}
            strokeWidth="18"
            strokeDasharray={`${secondaryDash} ${circumference}`}
            strokeDashoffset={-primaryDash}
            strokeLinecap="butt"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {centerTop}
          </span>
          <span className="font-display text-lg font-extrabold text-slate-900 leading-tight mt-0.5">
            {centerMain}
          </span>
        </div>
      </div>

      <div className="w-full grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl bg-white border border-slate-200 p-3">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
            <span className="truncate">{primaryLabel}</span>
          </div>
          <p className="mt-1 font-display font-bold text-slate-900 text-sm">
            ₹{Math.round(primaryValue).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-3">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: secondaryColor }} />
            <span className="truncate">{secondaryLabel}</span>
          </div>
          <p className="mt-1 font-display font-bold text-slate-900 text-sm">
            ₹{Math.round(secondaryValue).toLocaleString('en-IN')}
          </p>
        </div>
      </div>
    </div>
  );
}

export interface GrowthPoint {
  label: string;
  invested: number;
  value: number;
}

/** Responsive invested-vs-value projection chart used by savings calculators. */
export function GrowthProjectionChart({
  data,
  investedLabel = 'Invested / contributions',
  valueLabel = 'Projected value',
  height = 'h-64',
}: {
  data: GrowthPoint[];
  investedLabel?: string;
  valueLabel?: string;
  height?: string;
}) {
  return (
    <div className={`${height} w-full`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="qcGrowthValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#da6119" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#da6119" stopOpacity={0.04} />
            </linearGradient>
            <linearGradient id="qcGrowthInvested" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#072b1c" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#072b1c" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#dbe3da" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#536b5f' }} tickLine={false} axisLine={{ stroke: '#dbe3da' }} minTickGap={16} />
          <YAxis
            tick={{ fontSize: 11, fill: '#536b5f' }}
            tickLine={false}
            axisLine={false}
            width={64}
            tickFormatter={(v: number) => compactTick(v)}
          />
          <Tooltip
            formatter={(v, name) => [
              `₹${Math.round(Number(v ?? 0)).toLocaleString('en-IN')}`,
              name === 'value' ? valueLabel : investedLabel,
            ]}
            labelStyle={{ color: '#072b1c', fontWeight: 700 }}
            contentStyle={{ borderRadius: 12, border: '1px solid #dbe3da', fontSize: 12 }}
          />
          <Area type="monotone" dataKey="invested" stroke="#072b1c" strokeWidth={2} fill="url(#qcGrowthInvested)" />
          <Area type="monotone" dataKey="value" stroke="#aa5b28" strokeWidth={2.5} fill="url(#qcGrowthValue)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function compactTick(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (abs >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
  return `₹${Math.round(value)}`;
}

export interface SimpleBarDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

/** Responsive bar chart for plan comparisons and tax-slab breakdowns. */
export function SimpleBarChart({
  data,
  valueFormatter = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`,
  seriesLabel = 'Amount',
  height = 'h-60',
}: {
  data: SimpleBarDatum[];
  valueFormatter?: (value: number) => string;
  seriesLabel?: string;
  height?: string;
}) {
  return (
    <div className={`${height} w-full`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5eb" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#777785' }} tickLine={false} axisLine={{ stroke: '#e5e5eb' }} interval={0} />
          <YAxis
            tick={{ fontSize: 11, fill: '#777785' }}
            tickLine={false}
            axisLine={false}
            width={64}
            tickFormatter={(v: number) => compactTick(v)}
          />
          <Tooltip
            formatter={(v) => [valueFormatter(Number(v ?? 0)), seriesLabel]}
            labelStyle={{ color: '#072b1c', fontWeight: 700 }}
            contentStyle={{ borderRadius: 12, border: '1px solid #dbe3da', fontSize: 12 }}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.label} fill={entry.highlight === false ? '#dbe3da' : '#da6119'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface BmiGaugeProps {
  bmi: number;
  category: string;
}

export function BmiGauge({ bmi, category }: BmiGaugeProps) {
  const clamped = Math.max(12, Math.min(40, bmi));
  const pct = ((clamped - 12) / (40 - 12)) * 100;

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Body Mass Index</p>
        <p className="font-display text-5xl font-extrabold text-slate-900 mt-1">{bmi}</p>
        <span className="mt-2 inline-flex px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-900">
          {category}
        </span>
      </div>
      <div>
        <div className="relative h-4 rounded-full overflow-hidden flex">
          <div className="w-[23%] bg-sky-400" title="Underweight (<18.5)" />
          <div className="w-[23%] bg-emerald-500" title="Normal (18.5–24.9)" />
          <div className="w-[18%] bg-amber-400" title="Overweight (25–29.9)" />
          <div className="flex-1 bg-rose-500" title="Obese (30+)" />
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-6 rounded bg-slate-900 border-2 border-white shadow"
            style={{ left: `${pct}%` }}
            aria-hidden="true"
          />
        </div>
        <div className="flex justify-between text-[10px] font-semibold text-slate-500 mt-1.5">
          <span>12</span>
          <span>18.5</span>
          <span>25</span>
          <span>30</span>
          <span>40</span>
        </div>
      </div>
    </div>
  );
}

interface BarTrendChartProps {
  points: { label: string; motor: number; health: number }[];
}

export function SettlementTrendChart({ points }: BarTrendChartProps) {
  const minVal = 92;
  const maxVal = 98;
  const scale = (v: number) => ((Math.max(minVal, Math.min(maxVal, v)) - minVal) / (maxVal - minVal)) * 100;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#072b1c]" /> Motor Settlement %
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#da6119]" /> Health Settlement %
        </span>
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 items-end h-44 pt-4">
        {points.map((pt) => (
          <div key={pt.label} className="flex flex-col items-center h-full justify-end gap-2">
            <div className="flex items-end gap-1 h-32 w-full justify-center">
              <div
                className="w-3 sm:w-3.5 rounded-t-md bg-[#072b1c] transition-all"
                style={{ height: `${Math.max(12, scale(pt.motor))}%` }}
                title={`${pt.label} Motor: ${pt.motor}%`}
              />
              <div
                className="w-3 sm:w-3.5 rounded-t-md bg-[#da6119] transition-all"
                style={{ height: `${Math.max(12, scale(pt.health))}%` }}
                title={`${pt.label} Health: ${pt.health}%`}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-600">{pt.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
