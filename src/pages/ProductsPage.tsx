import { useState, useMemo } from 'react';
import {
  Search,
  Car,
  HeartPulse,
  Briefcase,
  Plane,
  ShieldCheck,
  ArrowRight,
  Check,
  Minus,
  Sparkles,
  Download,
} from 'lucide-react';
import { CATALOG_GROUPS, ProductTabId } from '../data/insuranceData';
import { PageHeader } from '../components/PageHeader';

const GROUP_TO_SLUG: Record<string, string> = {
  motor: 'motor',
  health: 'health',
  business: 'business',
  'travel-property': 'travel',
  life: 'life',
};

interface ProductsPageProps {
  onLaunchQuote: (tab: ProductTabId) => void;
  onNavigateHash?: (hash: string) => void;
}

const ALL_GROUPS = [
  ...CATALOG_GROUPS,
  {
    id: 'life',
    title: 'Life Insurance',
    accent: 'from-amber-50 to-white',
    items: [
      { name: 'Glow Plus Term Life', subtitle: 'Pure protection up to ₹5 Cr', tab: 'health' as ProductTabId, badge: 'New' },
      { name: 'Glow Lite Term Life', subtitle: 'Simplified budget term plan', tab: 'health' as ProductTabId, badge: 'New' },
      { name: '1 Crore Term Insurance', subtitle: 'Starting ₹690/mo (est.)', tab: 'health' as ProductTabId },
      { name: 'Savings Plan', subtitle: 'Guaranteed maturity benefits', tab: 'health' as ProductTabId },
      { name: 'Retirement & Pension', subtitle: 'Steady post-work annuity', tab: 'health' as ProductTabId },
      { name: 'Group Life Products', subtitle: 'Employer protection suite', tab: 'commercial' as ProductTabId },
    ],
  },
];

const GROUP_ICONS: Record<string, typeof Car> = {
  motor: Car,
  health: HeartPulse,
  business: Briefcase,
  'travel-property': Plane,
  life: ShieldCheck,
};

const COMPARE_ROWS = [
  { feature: 'Third-Party Legal Liability', tp: true, comp: true, plus: true },
  { feature: 'Own Damage / Theft / Fire', tp: false, comp: true, plus: true },
  { feature: 'Cashless Network Garages / Hospitals', tp: false, comp: true, plus: true },
  { feature: 'Zero Depreciation / No Sub-Limits', tp: false, comp: true, plus: true },
  { feature: 'Consumables & Engine Cover', tp: false, comp: false, plus: true },
  { feature: 'Priority Claims Advisor', tp: false, comp: false, plus: true },
];

export function ProductsPage({ onLaunchQuote, onNavigateHash }: ProductsPageProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_GROUPS.filter((g) => selectedGroup === 'all' || g.id === selectedGroup)
      .map((g) => ({
        ...g,
        items: q
          ? g.items.filter(
              (i) =>
                i.name.toLowerCase().includes(q) ||
                (i.subtitle ?? '').toLowerCase().includes(q)
            )
          : g.items,
      }))
      .filter((g) => g.items.length > 0);
  }, [selectedGroup, query]);

  const downloadWordings = (productName: string) => {
    const content = `QuickCover Insurance — Policy Wording Summary\nProduct: ${productName}\nGenerated: ${new Date().toLocaleDateString('en-IN')}\n\nSummary generated locally from the catalog specification. Attach an insurer-issued PDF wording URL for statutory schedules.`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${productName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-wordings.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Downloaded sample policy wordings for ${productName}.`);
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="pb-20">
      <PageHeader
        eyebrow="Insurance Marketplace"
        badge="31 Policies • General + Life"
        title="Protection plans built for clarity"
        description="Filter across motor, health, life, business, travel, and property cover. Compare tiers side by side, download wordings, or launch an instant quote."
      >
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search car, term life, health, marine..."
            aria-label="Search insurance products"
            className="w-full h-11 pl-10 pr-4 rounded-full border border-slate-300 bg-white text-sm font-medium text-slate-900"
          />
        </div>
      </PageHeader>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-10">
        {notice && (
          <div role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-900">
            {notice}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {[{ id: 'all', title: 'All Categories' }, ...ALL_GROUPS.map((g) => ({ id: g.id, title: g.title }))].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setSelectedGroup(pill.id)}
              className={`h-10 px-4 rounded-full text-xs sm:text-sm font-bold border cursor-pointer transition-colors ${
                selectedGroup === pill.id
                  ? 'bg-slate-900 text-[#ffbb00] border-slate-900'
                  : 'bg-white text-slate-600 border-slate-300 hover:border-[#ffbb00]'
              }`}
            >
              {pill.title}
            </button>
          ))}
        </div>

        {filteredGroups.length === 0 ? (
          <div className="bento-card p-12 text-center space-y-2">
            <p className="font-display font-bold text-lg text-slate-900">No matching products found</p>
            <p className="text-sm text-slate-600">Try searching &ldquo;Car&rdquo;, &ldquo;Term&rdquo;, &ldquo;Health&rdquo;, or &ldquo;Travel&rdquo;.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {filteredGroups.map((group) => {
              const Icon = GROUP_ICONS[group.id] ?? Car;
              return (
                <section key={group.id} className="space-y-5">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-[#fff9e6] border border-[#ffbb00]/60 text-slate-900 flex items-center justify-center">
                        <Icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <h2 className="font-display text-2xl font-extrabold text-slate-900">{group.title}</h2>
                    </div>
                    {onNavigateHash && GROUP_TO_SLUG[group.id] && (
                      <button
                        type="button"
                        onClick={() => onNavigateHash(`#/products/${GROUP_TO_SLUG[group.id]}`)}
                        className="text-xs font-bold text-[#9a6700] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        Full {group.title} Guide <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {group.items.map((item) => (
                      <div key={item.name} className="bento-card bento-card-interactive p-6 flex flex-col justify-between space-y-5">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display font-bold text-lg text-slate-900">{item.name}</h3>
                            {item.badge && (
                              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#ffbb00] text-slate-900 shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-600">{item.subtitle ?? 'Paperless digital coverage with transparent wordings.'}</p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => onLaunchQuote(item.tab)}
                            className="flex-1 h-11 px-4 rounded-xl bg-slate-900 hover:bg-[#ffbb00] hover:text-slate-900 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                          >
                            <span>Get Quote</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadWordings(item.name)}
                            aria-label={`Download policy wordings for ${item.name}`}
                            title="Download Policy Wordings"
                            className="w-11 h-11 rounded-xl border border-slate-300 bg-white hover:border-[#ffbb00] text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
                          >
                            <Download className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <section className="bento-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9a6700] mb-1">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Plan Tiers
              </span>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">Compare Coverage Levels</h2>
            </div>
            <button type="button" onClick={() => onLaunchQuote('car')} className="self-start sm:self-auto h-11 px-6 rounded-full bg-[#ffbb00] hover:bg-[#e5a800] text-slate-900 font-bold text-sm cursor-pointer">
              Price All 3 Tiers
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[540px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-900">
                  <th className="py-3 pr-4 font-display font-bold">Benefit</th>
                  <th className="py-3 px-4 text-center font-display font-bold">Third-Party</th>
                  <th className="py-3 px-4 text-center font-display font-bold bg-[#fff9e6] rounded-t-xl">Comprehensive</th>
                  <th className="py-3 pl-4 text-center font-display font-bold">Comp Plus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-3.5 pr-4 font-medium text-slate-700">{row.feature}</td>
                    <td className="py-3.5 px-4 text-center">{row.tp ? <Check className="w-5 h-5 text-emerald-600 mx-auto" aria-label="Included" /> : <Minus className="w-4 h-4 text-slate-300 mx-auto" aria-label="Not included" />}</td>
                    <td className="py-3.5 px-4 text-center bg-[#fff9e6]/70">{row.comp ? <Check className="w-5 h-5 text-emerald-600 mx-auto" aria-label="Included" /> : <Minus className="w-4 h-4 text-slate-300 mx-auto" aria-label="Not included" />}</td>
                    <td className="py-3.5 pl-4 text-center">{row.plus ? <Check className="w-5 h-5 text-emerald-600 mx-auto" aria-label="Included" /> : <Minus className="w-4 h-4 text-slate-300 mx-auto" aria-label="Not included" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
