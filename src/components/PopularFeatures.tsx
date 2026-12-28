import {
  FileWarning,
  Gauge,
  CarFront,
  HeartHandshake,
  Leaf,
  FolderLock,
  ClipboardCheck,
  ReceiptIndianRupee,
  ArrowRight,
  Stethoscope,
} from 'lucide-react';
import { POPULAR_FEATURES, PopularFeature, ProductTabId } from '../data/insuranceData';

interface PopularFeaturesProps {
  onSelectFeature: (feature: PopularFeature) => void;
  onSelectProduct: (tab: ProductTabId) => void;
}

const FEATURE_ICONS: Record<PopularFeature['icon'], typeof FileWarning> = {
  challan: FileWarning,
  credit: Gauge,
  vahan: CarFront,
  abha: HeartHandshake,
  puc: Leaf,
  digilocker: FolderLock,
  report: ClipboardCheck,
  fines: ReceiptIndianRupee,
};

export function PopularFeatures({ onSelectFeature, onSelectProduct }: PopularFeaturesProps) {
  return (
    <section id="features" className="py-12 sm:py-16 bg-[#f7f8fa] border-y border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#b47b00] mb-1">
              Free Utility Tools
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
              Popular Features you can Try!
            </h2>
          </div>
          <p className="text-sm text-[#5f6368] max-w-md">
            Click any card to test the interactive lookup preview (simulated local data).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {POPULAR_FEATURES.map((feat) => {
            const Icon = FEATURE_ICONS[feat.icon];
            return (
              <button
                key={feat.id}
                type="button"
                onClick={() => onSelectFeature(feat)}
                className="group relative text-left rounded-2xl bg-[#1a1a1a] hover:bg-[#262626] text-white p-5 flex flex-col justify-between min-h-[172px] border border-gray-800 hover:border-[#ffbb00] shadow-sm cursor-pointer transition-all overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-[#ffbb00]/10 group-hover:bg-[#ffbb00]/20 transition-colors"
                />
                <div className="relative flex items-start justify-between gap-3">
                  <span className="w-11 h-11 rounded-xl bg-[#ffbb00]/15 border border-[#ffbb00]/30 text-[#ffbb00] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-gray-500 group-hover:text-[#ffbb00] group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
                <div className="relative mt-5">
                  <h3 className="font-display font-bold text-base text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-300 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Secondary Health Insurance Banner matching captured layout */}
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#1a1a1a] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-gray-800">
          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-2xl bg-[#ffbb00] text-[#1a1a1a] flex items-center justify-center shrink-0">
              <Stethoscope className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wide text-[#ffbb00] mb-1">
                0% GST on Eligible Health Plans
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold">
                Looking for Cashless Family Health Cover?
              </h3>
              <p className="mt-1 text-sm text-gray-300">
                Infinity Wallet, no room-rent capping, OPD add-on, and 16,500+ network hospitals.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectProduct('health')}
            className="shrink-0 h-11 px-6 rounded-full bg-[#ffbb00] hover:bg-[#e5a800] text-[#1a1a1a] font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <span>View Health Plans</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
