import { useState, FormEvent, useMemo } from 'react';
import {
  FileWarning,
  Gauge,
  CarFront,
  HeartHandshake,
  Leaf,
  FolderLock,
  ClipboardCheck,
  ReceiptIndianRupee,
  Search,
  Info,
  MapPin,
  BookA,
  Wrench,
  Phone,
  Star,
} from 'lucide-react';
import { POPULAR_FEATURES, PopularFeature } from '../data/insuranceData';
import { CASHLESS_NETWORK, INSURANCE_DICTIONARY } from '../data/extendedFeatures';
import { PageHeader } from '../components/PageHeader';
import StatusMark from '../components/react-bits/StatusMark';
import {
  parseIndianVehiclePlate,
  parseIndianPAN,
  decodeIndianPincode,
  MV_ACT_2019_FINES,
} from '../lib/validators';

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

type UtilTab = 'checks' | 'network' | 'dictionary';

export function UtilitiesPage() {
  const [utilTab, setUtilTab] = useState<UtilTab>('checks');
  const [selected, setSelected] = useState<PopularFeature>(POPULAR_FEATURES[2]); // Default to real VAHAN plate decoder
  const [inputVal, setInputVal] = useState('KA04DK8337');
  const [submitted, setSubmitted] = useState<string | null>('KA04DK8337');
  const [error, setError] = useState<string | null>(null);

  const [cityFilter, setCityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Hospital' | 'Garage'>('All');
  const [netQuery, setNetQuery] = useState('');

  const [dictQuery, setDictQuery] = useState('');
  const [dictCat, setDictCat] = useState<'All' | 'Motor' | 'Health' | 'Life' | 'General'>('All');

  const cities = ['All', ...Array.from(new Set(CASHLESS_NETWORK.map((n) => n.city)))];

  const filteredNetwork = useMemo(() => {
    const q = netQuery.trim().toLowerCase();
    return CASHLESS_NETWORK.filter((n) => {
      if (cityFilter !== 'All' && n.city !== cityFilter) return false;
      if (typeFilter !== 'All' && n.type !== typeFilter) return false;
      if (q && !`${n.name} ${n.area} ${n.city}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [cityFilter, typeFilter, netQuery]);

  const filteredTerms = useMemo(() => {
    const q = dictQuery.trim().toLowerCase();
    return INSURANCE_DICTIONARY.filter((d) => {
      if (dictCat !== 'All' && d.category !== dictCat) return false;
      if (q && !`${d.term} ${d.definition}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [dictQuery, dictCat]);

  const handleSelect = (feat: PopularFeature) => {
    setSelected(feat);
    setSubmitted(null);
    setError(null);
    setInputVal('');
  };

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const val = (inputVal.trim() || selected.placeholder).toUpperCase();
    if (['vahan', 'challans', 'puc', 'report'].includes(selected.id)) {
      if (!parseIndianVehiclePlate(val)) {
        setError('Invalid Indian registration format. Try e.g. KA04DK8337, MH12DE1433, or 22BH1234AA.');
        return;
      }
    }
    if (selected.id === 'credit') {
      if (!parseIndianPAN(val)) {
        setError('Enter a valid 10-character PAN (e.g. ABCDE1234F).');
        return;
      }
    }
    setSubmitted(val);
  };

  const ActiveIcon = FEATURE_ICONS[selected.icon];
  const plateInfo = submitted && ['vahan', 'challans', 'puc', 'report'].includes(selected.id) ? parseIndianVehiclePlate(submitted) : null;
  const panInfo = submitted && selected.id === 'credit' ? parseIndianPAN(submitted) : null;
  const pinInfo = submitted && selected.id === 'abha' ? decodeIndianPincode(submitted) : null;

  return (
    <div className="pb-20">
      <PageHeader
        eyebrow="Live Validators & Resources"
        badge="Real Indian Format Parsers"
        title="Vehicle, health & knowledge workbench"
        description="Real client-side Indian RTO plate decoding, PAN entity validation, MV Act 2019 fine schedules, cashless network locator, and A–Z dictionary."
        precisionGrid
      />

      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 mt-8 space-y-8">
        <div role="tablist" aria-label="Utility workspaces" className="flex flex-wrap gap-2">
          {[
            { id: 'checks' as UtilTab, label: '8 Utility & Validator Tools', icon: Wrench },
            { id: 'network' as UtilTab, label: 'Cashless Hospitals & Garages', icon: MapPin },
            { id: 'dictionary' as UtilTab, label: 'Insurance Dictionary (A–Z)', icon: BookA },
          ].map((t) => {
            const Icon = t.icon;
            const active = utilTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setUtilTab(t.id)}
                className={`h-11 px-4 rounded-button text-xs sm:text-sm font-semibold border inline-flex items-center gap-2 cursor-pointer transition-[color,background-color,border-color] duration-150 ${
                  active ? 'bg-[#072b1c] text-[#f29a63] border-[#17523a]' : 'bg-surface text-body border-border hover:border-primary hover:text-heading'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {utilTab === 'checks' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {POPULAR_FEATURES.map((feat) => {
                const Icon = FEATURE_ICONS[feat.icon];
                const active = feat.id === selected.id;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelect(feat)}
                    className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 cursor-pointer transition-[border-color,background-color] duration-150 ${
                      active ? 'bg-primary-soft border-primary' : 'bg-surface border-border hover:border-primary/50'
                    }`}
                  >
                    <span className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${active ? 'bg-[#072b1c] text-primary' : 'bg-surface-secondary text-body'}`}>
                      <Icon className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm text-heading truncate">{feat.title}</p>
                      <p className="text-xs text-muted truncate">{feat.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bento-card p-6 sm:p-8 space-y-6 lg:sticky lg:top-28">
              <div className="flex items-start gap-4 pb-5 border-b border-border">
                <span className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
                  <ActiveIcon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <span className="font-mono text-xs font-medium text-brand-deep dark:text-[#f29a63]">Real-time parser &amp; reference</span>
                  <h2 className="font-display text-2xl font-semibold text-heading mt-0.5">{selected.title}</h2>
                  <p className="text-sm text-body mt-1">{selected.description}</p>
                </div>
              </div>

              {selected.id === 'fines' ? (
                <div className="rounded-xl border border-border overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[460px]">
                    <thead className="bg-surface-secondary text-heading">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Offence (Motor Vehicles Act 2019)</th>
                        <th className="px-4 py-3 font-semibold">Section</th>
                        <th className="px-4 py-3 font-semibold text-right">Statutory Penalty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-body">
                      {MV_ACT_2019_FINES.map((row) => (
                        <tr key={row.section + row.offence}>
                          <td className="px-4 py-3 font-medium">{row.offence}</td>
                          <td className="px-4 py-3 font-mono font-medium text-muted">{row.section}</td>
                          <td className="qc-slashed-zero px-4 py-3 text-right font-mono font-semibold text-heading">{row.penalty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <>
                  <form onSubmit={handleLookup} className="space-y-4">
                    <label htmlFor="util-input" className="block text-xs font-semibold text-heading">{selected.inputLabel}</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input id="util-input" type="text" value={inputVal} onChange={(e) => setInputVal(e.target.value)} placeholder={selected.placeholder} className="w-full h-12 pl-10 pr-4 rounded-button border border-border bg-surface text-sm font-medium text-heading placeholder:text-muted focus:border-primary focus:outline-none" />
                      </div>
                      <button type="submit" className="h-12 px-6 rounded-button bg-primary hover:bg-primary-hover text-white font-semibold text-sm cursor-pointer transition-colors shrink-0">
                        {selected.actionLabel}
                      </button>
                    </div>
                    {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}
                  </form>

                  {plateInfo && (
                    <div className="rounded-xl bg-surface-secondary border border-border p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs text-muted font-medium">Parsed Registration Plate</p>
                          <p className="qc-slashed-zero font-mono font-semibold text-2xl text-heading">{plateInfo.formatted}</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-success/30 bg-success/10 text-heading text-xs font-semibold">
                          <StatusMark status="done" size={15} doneColor="#059669" strokeWidth={2} />
                          Valid Indian Format
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div className="rounded-lg bg-surface border border-border p-3"><p className="text-muted">State / UT</p><p className="font-semibold text-heading mt-0.5">{plateInfo.stateName}</p></div>
                        <div className="rounded-lg bg-surface border border-border p-3"><p className="text-muted">RTO Code</p><p className="qc-slashed-zero font-mono font-semibold text-heading mt-0.5">{plateInfo.stateCode}-{plateInfo.rtoCode}</p></div>
                        <div className="rounded-lg bg-surface border border-border p-3"><p className="text-muted">Series</p><p className="font-mono font-semibold text-heading mt-0.5">{plateInfo.series}</p></div>
                        <div className="rounded-lg bg-surface border border-border p-3"><p className="text-muted">Number</p><p className="qc-slashed-zero font-mono font-semibold text-heading mt-0.5">{plateInfo.number}</p></div>
                      </div>
                      <p className="text-xs text-body"><strong>Series Hint:</strong> {plateInfo.vehicleClassHint}</p>
                      <p className="text-xs text-body flex items-start gap-2 bg-primary-soft border border-primary/30 rounded-lg p-3">
                        <Info className="w-4 h-4 text-brand-deep dark:text-[#f29a63] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Live owner records, pending e-challans, and PUC expiry dates require authorized <strong>Parivahan / API Setu</strong> backend credentials.</span>
                      </p>
                    </div>
                  )}

                  {panInfo && (
                    <div className="rounded-xl bg-surface-secondary border border-border p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="font-mono font-semibold text-xl text-heading">{panInfo.formatted}</p>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-success/30 bg-success/10 text-heading text-xs font-semibold">
                          <StatusMark status="done" size={15} doneColor="#059669" strokeWidth={2} />
                          Valid PAN Structure
                        </span>
                      </div>
                      <p className="text-sm text-body">Entity Type (4th char <strong>{panInfo.entityCode}</strong>): <strong>{panInfo.entityType}</strong></p>
                      <p className="text-xs text-muted">Live credit score pulls require explicit user consent and licensed credit bureau (CIBIL / Experian) API keys.</p>
                    </div>
                  )}

                  {submitted && !plateInfo && !panInfo && (
                    <div className="rounded-xl bg-surface-secondary border border-border p-5 space-y-2 text-sm text-body">
                      <p><strong>Verified input:</strong> {submitted}</p>
                      {pinInfo && <p><strong>Postal Zone:</strong> {pinInfo.region}</p>}
                      <p className="text-xs text-muted">Connect your authorized API Setu / DigiLocker / ABDM OAuth client to retrieve live documents.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {utilTab === 'network' && (
          <div className="space-y-6">
            <div className="bento-card p-5 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input type="search" value={netQuery} onChange={(e) => setNetQuery(e.target.value)} placeholder="Search hospital, garage, or neighborhood..." className="w-full h-11 pl-10 pr-4 rounded-button border border-border bg-surface text-sm text-heading placeholder:text-muted" />
              </div>
              <select aria-label="Filter by city" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="h-11 px-3 rounded-button border border-border bg-surface text-sm font-medium text-heading">
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
              <div className="flex gap-1.5">
                {(['All', 'Hospital', 'Garage'] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setTypeFilter(t)} className={`h-11 px-4 rounded-button text-xs font-semibold border cursor-pointer transition-colors ${typeFilter === t ? 'bg-[#072b1c] text-[#f29a63] border-[#17523a]' : 'bg-surface text-body border-border hover:border-primary'}`}>{t}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNetwork.map((loc) => (
                <div key={loc.id} className="bento-card p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-lg border ${loc.type === 'Hospital' ? 'border-success/30 bg-success/10 text-heading' : 'border-primary/30 bg-primary-soft text-brand-deep dark:text-[#f29a63]'}`}>{loc.type}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-heading"><Star className="w-3.5 h-3.5 fill-primary text-primary" aria-hidden="true" /> {loc.rating}</span>
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-base text-heading">{loc.name}</h3>
                    <p className="text-xs text-muted mt-0.5 inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" aria-hidden="true" /> {loc.area}, {loc.city}</p>
                  </div>
                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                    <span className="font-semibold text-success">Cashless Active</span>
                    <span className="font-mono text-body inline-flex items-center gap-1"><Phone className="w-3 h-3" aria-hidden="true" /> {loc.phone}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {utilTab === 'dictionary' && (
          <div className="space-y-6">
            <div className="bento-card p-5 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input type="search" value={dictQuery} onChange={(e) => setDictQuery(e.target.value)} placeholder="Search terms (e.g. Zero Dep, IDV, Copay, NCB, CKYC)..." className="w-full h-11 pl-10 pr-4 rounded-button border border-border bg-surface text-sm text-heading placeholder:text-muted" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Motor', 'Health', 'Life', 'General'] as const).map((c) => (
                  <button key={c} type="button" onClick={() => setDictCat(c)} className={`h-11 px-4 rounded-button text-xs font-semibold border cursor-pointer transition-colors ${dictCat === c ? 'bg-[#072b1c] text-[#f29a63] border-[#17523a]' : 'bg-surface text-body border-border hover:border-primary'}`}>{c}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTerms.map((item) => (
                <article key={item.term} className="bento-card p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-semibold text-base text-heading">{item.term}</h3>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-lg bg-surface-secondary text-muted border border-border">{item.category}</span>
                  </div>
                  <p className="text-sm text-body leading-relaxed">{item.definition}</p>
                  <p className="text-xs text-muted bg-surface-secondary border border-border rounded-lg px-3 py-2"><strong>Example:</strong> {item.example}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
