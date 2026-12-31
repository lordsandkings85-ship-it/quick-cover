import { useEffect, useState } from 'react';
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
  primaryColor,
  secondaryColor,
}: DonutChartProps) {
  const isDark = useDocumentDarkMode();
  const resolvedPrimary = primaryColor ?? (isDark ? '#158059' : '#072b1c');
  const resolvedSecondary = secondaryColor ?? '#da6119';
  const trackColor = isDark ? '#114730' : '#dbe3da';

  const total = Math.max(1, primaryValue + secondaryValue);
  const pRatio = primaryValue / total;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const primaryDash = circumference * pRatio;
  const secondaryDash = circumference * (1 - pRatio);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-44 w-44">
        <svg viewBox="0 0 148 148" className="h-full w-full -rotate-90" role="img" aria-label={`${primaryLabel} vs ${secondaryLabel} breakdown`}>
          <circle cx="74" cy="74" r={radius} fill="none" stroke={trackColor} strokeWidth="18" />
          <circle
            cx="74"
            cy="74"
            r={radius}
            fill="none"
            stroke={resolvedPrimary}
            strokeWidth="18"
            strokeDasharray={`${primaryDash} ${circumference}`}
            strokeLinecap="butt"
          />
          <circle
            cx="74"
            cy="74"
            r={radius}
            fill="none"
            stroke={resolvedSecondary}
            strokeWidth="18"
            strokeDasharray={`${secondaryDash} ${circumference}`}
            strokeDashoffset={-primaryDash}
            strokeLinecap="butt"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
            {centerTop}
          </span>
          <span className="qc-slashed-zero mt-0.5 font-display text-lg font-extrabold leading-tight tabular-nums text-heading">
            {centerMain}
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-border bg-surface p-3">
          <div className="flex items-center gap-1.5 font-medium text-muted">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: resolvedPrimary }} />
            <span className="truncate">{primaryLabel}</span>
          </div>
          <p className="qc-slashed-zero mt-1 font-display text-sm font-bold tabular-nums text-heading">
            ₹{Math.round(primaryValue).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-3">
          <div className="flex items-center gap-1.5 font-medium text-muted">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: resolvedSecondary }} />
            <span className="truncate">{secondaryLabel}</span>
          </div>
          <p className="qc-slashed-zero mt-1 font-display text-sm font-bold tabular-nums text-heading">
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
  const isDark = useDocumentDarkMode();
  const gridColor = isDark ? '#17523a' : '#dbe3da';
  const tickColor = isDark ? '#8ea99b' : '#536b5f';
  const investedStroke = isDark ? '#158059' : '#072b1c';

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
              <stop offset="0%" stopColor={investedStroke} stopOpacity={0.28} />
              <stop offset="100%" stopColor={investedStroke} stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickColor }} tickLine={false} axisLine={{ stroke: gridColor }} minTickGap={16} />
          <YAxis
            tick={{ fontSize: 11, fill: tickColor }}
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
            labelStyle={{ color: isDark ? '#f5f7f4' : '#072b1c', fontWeight: 700 }}
            contentStyle={{
              borderRadius: 12,
              border: `1px solid ${gridColor}`,
              backgroundColor: isDark ? '#072b1c' : '#ffffff',
              color: isDark ? '#f5f7f4' : '#072b1c',
              fontSize: 12,
            }}
          />
          <Area type="monotone" dataKey="invested" stroke={investedStroke} strokeWidth={2} fill="url(#qcGrowthInvested)" />
          <Area type="monotone" dataKey="value" stroke="#da6119" strokeWidth={2.5} fill="url(#qcGrowthValue)" />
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
  const isDark = useDocumentDarkMode();
  const gridColor = isDark ? '#17523a' : '#dbe3da';
  const tickColor = isDark ? '#8ea99b' : '#536b5f';
  const mutedBar = isDark ? '#17523a' : '#cbd7ca';

  return (
    <div className={`${height} w-full`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickColor }} tickLine={false} axisLine={{ stroke: gridColor }} interval={0} />
          <YAxis
            tick={{ fontSize: 11, fill: tickColor }}
            tickLine={false}
            axisLine={false}
            width={64}
            tickFormatter={(v: number) => compactTick(v)}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(218, 97, 25, 0.08)' : 'rgba(218, 97, 25, 0.06)' }}
            formatter={(v) => [valueFormatter(Number(v ?? 0)), seriesLabel]}
            labelStyle={{ color: isDark ? '#f5f7f4' : '#072b1c', fontWeight: 700 }}
            contentStyle={{
              borderRadius: 12,
              border: `1px solid ${gridColor}`,
              backgroundColor: isDark ? '#072b1c' : '#ffffff',
              color: isDark ? '#f5f7f4' : '#072b1c',
              fontSize: 12,
            }}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={56}>
            {data.map((entry) => (
              <Cell key={entry.label} fill={entry.highlight === false ? mutedBar : '#da6119'} />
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
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Body Mass Index</p>
        <p className="qc-slashed-zero mt-1 font-display text-5xl font-extrabold tabular-nums text-heading">{bmi}</p>
        <span className="mt-2 inline-flex rounded-full border border-border bg-surface px-3 py-1 text-xs font-bold text-heading">
          {category}
        </span>
      </div>
      <div>
        <div className="relative flex h-4 overflow-hidden rounded-full">
          <div className="w-[23%] bg-sky-500" title="Underweight (<18.5)" />
          <div className="w-[23%] bg-emerald-600" title="Normal (18.5–24.9)" />
          <div className="w-[18%] bg-amber-500" title="Overweight (25–29.9)" />
          <div className="flex-1 bg-rose-600" title="Obese (30+)" />
          <div
            className="absolute top-1/2 h-6 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded border-2 border-white bg-[#072b1c]"
            style={{ left: `${pct}%` }}
            aria-hidden="true"
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-muted">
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
      <div className="flex items-center gap-4 text-xs font-semibold text-body">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#072b1c] dark:bg-emerald-500" /> Motor Settlement %
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#da6119]" /> Health Settlement %
        </span>
      </div>
      <div className="grid h-44 grid-cols-4 items-end gap-3 pt-4 sm:grid-cols-8">
        {points.map((pt) => (
          <div key={pt.label} className="flex h-full flex-col items-center justify-end gap-2">
            <div className="flex h-32 w-full items-end justify-center gap-1">
              <div
                className="w-3 rounded-t-md bg-[#072b1c] transition-[height,background-color] duration-200 sm:w-3.5 dark:bg-emerald-500"
                style={{ height: `${Math.max(12, scale(pt.motor))}%` }}
                title={`${pt.label} Motor: ${pt.motor}%`}
              />
              <div
                className="w-3 rounded-t-md bg-[#da6119] transition-[height,background-color] duration-200 sm:w-3.5"
                style={{ height: `${Math.max(12, scale(pt.health))}%` }}
                title={`${pt.label} Health: ${pt.health}%`}
              />
            </div>
            <span className="text-[11px] font-bold text-muted">{pt.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
