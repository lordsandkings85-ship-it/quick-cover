import { useState, FormEvent } from 'react';
import {
  Smartphone,
  QrCode,
  CheckCircle2,
  Search,
  HeartPulse,
  ShieldCheck,
  Clock,
  FileText,
  ArrowRight,
  Star,
  Play,
} from 'lucide-react';

const APP_FEATURES = [
  {
    id: 'challans',
    title: 'Check Pending Challans',
    subtitle: 'Only on QuickCover App',
    detail: 'Get instant alerts for new e-challans across Indian RTOs with one-tap payment tracking.',
  },
  {
    id: 'puc',
    title: 'Check Vehicle PUC Expiry',
    subtitle: 'Automated Reminders',
    detail: 'Never miss emission compliance renewals with timely SMS & push notifications.',
  },
  {
    id: 'report',
    title: 'Vehicle Report Card',
    subtitle: 'All RC & Policy Insights',
    detail: 'Keep registration age, fitness validity, insurance history, and NCB in one dashboard.',
  },
  {
    id: 'credit',
    title: 'Check Credit Score for FREE',
    subtitle: 'Monthly Soft Pull',
    detail: 'Track factors affecting your credit score without any impact on your credit bureau rating.',
  },
];

const CLAIM_VIDEOS = [
  { id: 'h-file', title: 'File a Health Claim in Simple Steps through App', duration: '1:24' },
  { id: 'h-track', title: 'Track Health Claim Status in Real Time', duration: '0:58' },
  { id: 'm-file', title: 'File a Motor Claim through Self-Inspection', duration: '1:45' },
  { id: 'm-track', title: 'Track Motor Repair & Approval Milestones', duration: '1:05' },
  { id: 'dl-doc', title: 'Download Your Policy Document Instantly', duration: '0:42' },
];

const CLAIM_STEPS = [
  {
    step: '01',
    title: 'Register Claim Online',
    desc: 'Enter policy number or phone number and pick motor or health claim type.',
  },
  {
    step: '02',
    title: 'Smartphone Self-Inspection',
    desc: 'Capture guided photos of vehicle damage or upload hospital pre-auth slips.',
  },
  {
    step: '03',
    title: 'Instant Estimate Review',
    desc: 'Dedicated adjuster reviews photos and approves cashless workshop repairs.',
  },
  {
    step: '04',
    title: 'Track & Settle Fast',
    desc: 'Live SMS and dashboard milestones until final payout or cashless release.',
  },
];

interface ClaimRecord {
  id: string;
  policyType: string;
  status: string;
  stage: number;
  updatedAt: string;
  summary: string;
}

const SAMPLE_CLAIMS: Record<string, ClaimRecord> = {
  'CLM-2026-4821': {
    id: 'CLM-2026-4821',
    policyType: 'Comprehensive Car Insurance',
    status: 'Approved for Cashless Repair',
    stage: 3,
    updatedAt: 'Today, 11:40 AM',
    summary: 'Front bumper replacement approved at partner garage (Bengaluru).',
  },
  'CLM-2026-1094': {
    id: 'CLM-2026-1094',
    policyType: 'Health Infinity Wallet',
    status: 'Pre-Authorization In Review',
    stage: 2,
    updatedAt: 'Today, 12:15 PM',
    summary: 'Initial hospital estimate received; SLA response within 30 minutes.',
  },
};

export function AppAndClaims() {
  const [activeAppIdx, setActiveAppIdx] = useState(0);
  const [activeClaimVid, setActiveClaimVid] = useState(CLAIM_VIDEOS[0]);
  const [claimVidPlaying, setClaimVidPlaying] = useState(false);
  const [claimQuery, setClaimQuery] = useState('CLM-2026-4821');
  const [claimResult, setClaimResult] = useState<ClaimRecord | null>(SAMPLE_CLAIMS['CLM-2026-4821']);
  const [claimNotFound, setClaimNotFound] = useState(false);

  const handleTrackClaim = (e: FormEvent) => {
    e.preventDefault();
    const key = claimQuery.trim().toUpperCase();
    if (SAMPLE_CLAIMS[key]) {
      setClaimResult(SAMPLE_CLAIMS[key]);
      setClaimNotFound(false);
    } else if (key.length >= 4) {
      setClaimResult({
        id: key,
        policyType: 'Demo Insurance Policy',
        status: 'Self-Inspection Link Sent',
        stage: 2,
        updatedAt: 'Just now (Simulated)',
        summary: 'Sample tracking record generated locally for preview.',
      });
      setClaimNotFound(false);
    } else {
      setClaimResult(null);
      setClaimNotFound(true);
    }
  };

  const activeFeature = APP_FEATURES[activeAppIdx];

  return (
    <>
      {/* Exclusive App Features */}
      <section id="app" className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
              Exclusive Features on QuickCover App
            </h2>
            <p className="mt-2 text-sm text-[#5f6368]">
              Rated 4.8★ on Play Store (1.3L+ Reviews) &amp; 4.2★ on App Store (27K+ Reviews)
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-[#1a1a1a] text-white p-6 sm:p-10 overflow-hidden">
            <div className="lg:col-span-6 space-y-3">
              {APP_FEATURES.map((feat, idx) => {
                const selected = idx === activeAppIdx;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => setActiveAppIdx(idx)}
                    className={`w-full text-left p-4 rounded-2xl border cursor-pointer transition-all ${
                      selected
                        ? 'bg-[#ffbb00] text-[#1a1a1a] border-[#ffbb00]'
                        : 'bg-white/5 text-white border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <p className="font-display font-bold text-base">{feat.title}</p>
                    <p className={`text-xs mt-1 ${selected ? 'text-[#2d2300]' : 'text-gray-300'}`}>
                      {feat.detail}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-8">
              <div className="w-60 rounded-[2.2rem] bg-[#111] border-4 border-gray-700 p-4 shadow-2xl">
                <div className="w-16 h-1.5 rounded-full bg-gray-700 mx-auto mb-5" />
                <div className="rounded-2xl bg-gradient-to-br from-[#fffbe5] to-white text-[#1a1a1a] p-4 min-h-[260px] flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#ffbb00] text-[#1a1a1a]">
                      {activeFeature.subtitle}
                    </span>
                    <h3 className="mt-3 font-display font-extrabold text-lg leading-snug">
                      {activeFeature.title}
                    </h3>
                    <p className="mt-2 text-xs text-gray-600 leading-relaxed">
                      {activeFeature.detail}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-[#ffbb00] text-[#ffbb00]" aria-hidden="true" />
                      4.8 App
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#b47b00]">
                      <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                      Live Sync
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white text-[#1a1a1a] p-5 text-center w-48 shrink-0">
                <div className="w-28 h-28 mx-auto rounded-xl bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center">
                  <QrCode className="w-16 h-16 text-[#1a1a1a]" aria-hidden="true" />
                </div>
                <p className="mt-3 text-xs font-bold">Scan to Download</p>
                <p className="text-[11px] text-gray-500 mt-0.5">iOS &amp; Android (Demo QR)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Claim Filing & Status Tracking + Walkthrough Videos */}
      <section id="claims" className="py-14 sm:py-20 bg-[#f7f8fa] border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
              Claim Filing &amp; Status Tracking made Simple
            </h2>
            <p className="mt-2 text-sm text-[#5f6368]">
              Watch step-by-step walkthroughs or track a sample claim ID like{' '}
              <code className="px-1.5 py-0.5 rounded bg-white border border-gray-200 text-xs font-semibold">
                CLM-2026-4821
              </code>
              .
            </p>
          </div>

          {/* 5 Walkthrough Video Switcher */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-10">
            <div className="lg:col-span-7 rounded-2xl bg-[#1a1a1a] text-white p-6 sm:p-8 flex flex-col justify-between min-h-[240px]">
              <span className="self-start text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#ffbb00] text-[#1a1a1a]">
                Guided Walkthrough • {activeClaimVid.duration}
              </span>
              <div className="my-5">
                <button
                  type="button"
                  onClick={() => setClaimVidPlaying((v) => !v)}
                  aria-label="Play claim walkthrough preview"
                  className="w-14 h-14 rounded-full bg-[#ffbb00] hover:bg-[#e5a800] text-[#1a1a1a] flex items-center justify-center cursor-pointer transition-transform hover:scale-105 mb-4"
                >
                  <Play className="w-6 h-6 fill-current ml-0.5" aria-hidden="true" />
                </button>
                <h3 className="font-display text-xl font-extrabold">{activeClaimVid.title}</h3>
                {claimVidPlaying && (
                  <p className="mt-2 text-xs text-[#ffbb00] font-medium">
                    Walkthrough preview active (simulated local player).
                  </p>
                )}
              </div>
            </div>
            <div className="lg:col-span-5 space-y-2">
              {CLAIM_VIDEOS.map((cv) => {
                const active = cv.id === activeClaimVid.id;
                return (
                  <button
                    key={cv.id}
                    type="button"
                    onClick={() => {
                      setActiveClaimVid(cv);
                      setClaimVidPlaying(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#fffbe5] border-[#ffbb00] text-[#1a1a1a]'
                        : 'bg-white border-gray-200 hover:border-[#ffbb00]/60 text-[#333333]'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold">{cv.title}</span>
                    <span className="text-[11px] font-bold text-gray-500 shrink-0">{cv.duration}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {CLAIM_STEPS.map((s) => (
              <div key={s.step} className="rounded-2xl bg-white border border-gray-200 p-5">
                <span className="font-display text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#fff1cc] text-[#5c3d00]">
                  Step {s.step}
                </span>
                <h3 className="mt-3 font-display font-bold text-base text-[#1a1a1a]">{s.title}</h3>
                <p className="mt-1.5 text-xs text-[#5f6368] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Interactive Claim Tracker */}
          <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-gray-200 shadow-sm p-6">
            <form onSubmit={handleTrackClaim} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={claimQuery}
                  onChange={(e) => setClaimQuery(e.target.value)}
                  placeholder="Enter Claim ID (e.g. CLM-2026-4821)"
                  aria-label="Claim ID"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-300 text-sm font-semibold text-[#1a1a1a] focus:border-[#ffbb00] focus:ring-2 focus:ring-[#ffbb00]/30"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-6 rounded-xl bg-[#ffbb00] hover:bg-[#e5a800] text-[#1a1a1a] font-bold text-sm cursor-pointer transition-colors"
              >
                Track Claim
              </button>
            </form>

            {claimNotFound && (
              <p className="mt-4 text-sm text-red-700">Please enter at least 4 characters to check claim status.</p>
            )}

            {claimResult && (
              <div className="mt-5 pt-5 border-t border-gray-100">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <p className="text-xs text-gray-500 font-medium">{claimResult.policyType}</p>
                    <p className="font-display font-bold text-lg text-[#1a1a1a]">{claimResult.id}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {claimResult.status}
                  </span>
                </div>
                <p className="text-sm text-[#444444]">{claimResult.summary}</p>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {['Registered', 'Inspection', 'Approved', 'Settled'].map((label, i) => {
                    const done = i < claimResult.stage;
                    return (
                      <div key={label} className="text-center">
                        <div className={`h-2 rounded-full ${done ? 'bg-[#ffbb00]' : 'bg-gray-200'}`} />
                        <p className={`mt-1.5 text-[11px] font-semibold ${done ? 'text-[#1a1a1a]' : 'text-gray-400'}`}>
                          {label}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-[11px] text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  Last updated: {claimResult.updatedAt}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Wellness Benefits Banner */}
      <section className="py-12 sm:py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-emerald-50 via-[#fffbe5] to-amber-50 border border-emerald-200/70 p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 text-white text-[11px] font-bold uppercase px-3 py-1 mb-3">
                <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
                Complimentary Benefits
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1a1a]">
                Wellness Benefits with Health Insurance
              </h2>
              <p className="mt-2 text-sm text-[#444444]">
                12+ wellness partners offering tele-consultations, diagnostic discounts, pharmacy savings, and preventive health checkups.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-[#1a1a1a]">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  24×7 Doctor Calls
                </span>
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  Lab &amp; Health Vault
                </span>
              </div>
            </div>
            <a
              href="#quote"
              className="shrink-0 h-12 px-6 rounded-full bg-[#1a1a1a] hover:bg-[#333333] text-[#ffbb00] font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <span>Explore Now</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
