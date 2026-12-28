import { ArrowRight, Car, HeartPulse, Briefcase, Plane, Sparkles } from 'lucide-react';
import { CATALOG_GROUPS, ProductTabId } from '../data/insuranceData';

interface ProductCatalogProps {
  onSelectProduct: (tab: ProductTabId) => void;
}

const GROUP_ICONS: Record<string, typeof Car> = {
  motor: Car,
  health: HeartPulse,
  business: Briefcase,
  'travel-property': Plane,
};

export function ProductCatalog({ onSelectProduct }: ProductCatalogProps) {
  return (
    <section id="protect" className="py-12 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Highlighted NCB Scaler Promo Banner matching captured layout */}
        <div className="mb-12 rounded-2xl overflow-hidden bg-gradient-to-r from-[#ffcf40] via-[#ffbb00] to-[#f0a500] border border-[#e5a800] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1a1a1a] text-[#ffbb00] text-[11px] font-bold uppercase px-3 py-1 mb-3">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Optional Add-On Cover
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1a1a] leading-tight">
              Now Get up to <span className="underline decoration-4 underline-offset-4">90% No Claim Bonus</span>
            </h2>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#2d2300]">
              With NCB Scaler* on Comprehensive Car Insurance — reward safe driving every renewal year.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectProduct('car')}
            className="shrink-0 h-12 px-7 rounded-full bg-[#1a1a1a] hover:bg-[#333333] text-[#ffbb00] font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <span>Check Now</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
            What Would you like to Protect Today?
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#5f6368]">
            Choose a policy category below to jump straight into an instant quote estimate.
          </p>
        </div>

        {/* 4 Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATALOG_GROUPS.map((group) => {
            const Icon = GROUP_ICONS[group.id] ?? Car;
            return (
              <div
                key={group.id}
                className={`rounded-2xl border border-gray-200 bg-gradient-to-b ${group.accent} p-5 flex flex-col`}
              >
                <div className="flex items-center gap-3 pb-4 mb-4 border-b border-gray-200/80">
                  <span className="w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-xs flex items-center justify-center text-[#1a1a1a]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display font-bold text-lg text-[#1a1a1a]">
                    {group.title}
                  </h3>
                </div>

                <ul className="space-y-2 flex-1">
                  {group.items.map((item) => (
                    <li key={item.name}>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(item.tab)}
                        className="w-full text-left flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-gray-100 hover:border-[#ffbb00] hover:bg-[#fffbe5]/70 shadow-2xs cursor-pointer transition-all group"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-[#1a1a1a] truncate">
                              {item.name}
                            </span>
                            {item.badge && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#ffbb00] text-[#1a1a1a] shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          {item.subtitle && (
                            <p className="text-xs text-[#5f6368] truncate">{item.subtitle}</p>
                          )}
                        </div>
                        <ArrowRight
                          className="w-4 h-4 text-gray-300 group-hover:text-[#1a1a1a] group-hover:translate-x-0.5 transition-all shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
