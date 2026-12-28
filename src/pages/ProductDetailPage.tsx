import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  FileDown,
  ChevronDown,
  Sparkles,
  Info,
} from 'lucide-react';
import { PRODUCT_DETAILS, PRODUCT_SLUG_LIST, ProductSlug } from '../data/productCatalogDetails';
import { ProductTabId } from '../data/insuranceData';
import { PageHeader } from '../components/PageHeader';
import { openPrintableDocument } from '../lib/store';
import { escapeHtml } from '../lib/security';

interface ProductDetailPageProps {
  slug: ProductSlug;
  onNavigateHash: (hash: string) => void;
  onLaunchQuote: (tab: ProductTabId) => void;
}

export function ProductDetailPage({ slug, onNavigateHash, onLaunchQuote }: ProductDetailPageProps) {
  const detail = PRODUCT_DETAILS[slug];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleDownloadWording = () => {
    const html = `
      <h2>${escapeHtml(detail.categoryLabel)} — Policy Summary &amp; Checklist</h2>
      <p>${escapeHtml(detail.explanation)}</p>
      <h3>Key Coverages</h3>
      <ul>${detail.coverages.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
      <h3>Important Exclusions</h3>
      <ul>${detail.exclusions.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>
      <h3>Eligibility</h3>
      <ul>${detail.eligibility.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>
      <h3>Policy Wording Summary</h3>
      <p>${escapeHtml(detail.wordingSummary)}</p>
      <p><strong>Tax &amp; Regulatory Note:</strong> ${escapeHtml(detail.taxNote)}</p>
    `;
    openPrintableDocument(`${detail.categoryLabel} Summary`, html);
  };

  return (
    <div className="pb-20 space-y-10">
      <PageHeader
        eyebrow={detail.eyebrow}
        badge="Plain-English Product Guide"
        title={detail.title}
        description={detail.heroSummary}
      >
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onLaunchQuote(detail.quoteTab)}
            className="h-11 px-6 rounded-full bg-[#FFBB00] hover:bg-[#E5A800] text-slate-900 font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <span>Get Indicative Quote</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleDownloadWording}
            className="h-11 px-5 rounded-full border border-slate-300 bg-white hover:border-[#FFBB00] text-slate-900 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>Wording Summary PDF</span>
          </button>
        </div>
      </PageHeader>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Back & Category switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigateHash('#/products')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            All Insurance Products
          </button>
          <div className="flex flex-wrap gap-1.5">
            {PRODUCT_SLUG_LIST.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onNavigateHash(`#/products/${s}`)}
                className={`h-8 px-3 rounded-full text-xs font-bold capitalize border cursor-pointer transition-colors ${
                  s === slug
                    ? 'bg-slate-900 text-[#FFBB00] border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#FFBB00]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Explanation + Who Needs It */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bento-card p-7 space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              How {detail.categoryLabel} works
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{detail.explanation}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {detail.plans.map((plan) => (
                <span
                  key={plan}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                >
                  {plan}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#0F172A] text-white p-7 space-y-4">
            <h3 className="font-display text-lg font-extrabold text-[#FFBB00]">Who needs this policy?</h3>
            <ul className="space-y-3 text-sm text-slate-200">
              {detail.whoNeedsIt.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#FFBB00] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Coverage vs Exclusions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bento-card p-7 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
              What is covered
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {detail.coverages.map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 shrink-0" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bento-card p-7 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-600" aria-hidden="true" />
              Important exclusions
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {detail.exclusions.map((e) => (
                <li key={e} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                  <span>{e}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Eligibility & Add-ons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bento-card p-7 space-y-3">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Eligibility &amp; onboarding</h2>
            <ul className="space-y-2 text-sm text-slate-700">
              {detail.eligibility.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bento-card p-7 space-y-3">
            <h2 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#9a6700]" aria-hidden="true" />
              Optional add-ons &amp; riders
            </h2>
            <div className="flex flex-wrap gap-2">
              {detail.addons.map((addon) => (
                <span
                  key={addon}
                  className="px-3 py-1.5 rounded-full bg-[#FFF9E6] border border-[#FFBB00]/70 text-xs font-bold text-slate-900"
                >
                  {addon}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Plan Comparison */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-slate-900">Compare coverage tiers</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {detail.comparisonTiers.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-3xl p-6 border flex flex-col justify-between space-y-5 ${
                  tier.recommended
                    ? 'bg-[#FFF9E6] border-[#FFBB00] shadow-md'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  {tier.recommended && (
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-900 text-[#FFBB00]">
                      Popular Structure
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-slate-900">{tier.name}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{tier.tagline}</p>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-700 pt-2">
                    {tier.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchQuote(detail.quoteTab)}
                  className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#FFBB00] font-bold text-xs cursor-pointer transition-colors"
                >
                  Check Indicative Estimate
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Wording & Tax Note */}
        <div className="rounded-3xl bg-slate-100 border border-slate-200 p-6 space-y-2 text-xs text-slate-700">
          <p className="font-bold text-slate-900">Policy Wording &amp; Regulatory Note</p>
          <p>{detail.wordingSummary}</p>
          <p>{detail.taxNote}</p>
        </div>

        {/* FAQ */}
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-extrabold text-slate-900">Frequently asked questions</h2>
          <div className="space-y-2.5">
            {detail.faqs.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={f.q} className="bento-card overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left text-sm font-bold text-slate-900 cursor-pointer"
                  >
                    <span>{f.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                  {isOpen && <p className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{f.a}</p>}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
