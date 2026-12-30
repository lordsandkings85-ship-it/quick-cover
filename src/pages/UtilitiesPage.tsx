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
  CheckCircle2,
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
                className={`h-11 px-5 rounded-full text-xs sm:text-sm font-bold border inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  active ? 'bg-[#072b1c] text-[#f3a472] border-[#072b1c]' : 'bg-white text-slate-700 border-slate-300 hover:border-[#da6119]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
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
                  <button key={feat.id} type="button" aria-pressed={active} onClick={() => handleSelect(feat)} className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 cursor-pointer transition-all ${active ? 'bg-[#fdf2ec] border-[#da6119] shadow-xs' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                    <span className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${active ? 'bg-[#072b1c] text-[#da6119]' : 'bg-slate-100 text-slate-700'}`}><Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" /></span>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-slate-900 truncate">{feat.title}</p>
                      <p className="text-xs text-slate-600 truncate">{feat.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bento-card p-6 sm:p-8 space-y-6 lg:sticky lg:top-28">
              <div className="flex items-start gap-4 pb-5 border-b border-slate-200">
                <span className="w-12 h-12 rounded-2xl bg-[#da6119] text-white flex items-center justify-center shrink-0"><ActiveIcon className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" /></span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#aa5b28]">Real-Time Parser &amp; Reference</span>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900 mt-0.5">{selected.title}</h2>
                  <p className="text-sm text-slate-600 mt-1">{selected.description}</p>
                </div>
              </div>

              {selected.id === 'fines' ? (
                <div className="rounded-2xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[460px]">
                    <thead className="bg-slate-100 text-slate-800">
                      <tr>
                        <th className="px-4 py-3 font-bold">Offence (Motor Vehicles Act 2019)</th>
                        <th className="px-4 py-3 font-bold">Section</th>
                        <th className="px-4 py-3 font-bold text-right">Statutory Penalty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {MV_ACT_2019_FINES.map((row) => (
                        <tr key={row.section + row.offence}>
                          <td className="px-4 py-3 font-medium">{row.offence}</td>
                          <td className="px-4 py-3 font-semibold text-slate-500">{row.section}</td>
                          <td className="px-4 py-3 text-right font-bold text-slate-900">{row.penalty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <>
                  <form onSubmit={handleLookup} className="space-y-4">
                    <label htmlFor="util-input" className="block text-xs font-bold text-slate-700">{selected.inputLabel}</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input id="util-input" type="text" value={inputVal} onChange={(e) => setInputVal(e.target.value)} placeholder={selected.placeholder} className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900" />
                      </div>
                      <button type="submit" className="h-12 px-6 rounded-xl bg-[#072b1c] hover:bg-[#da6119] hover:text-white text-[#f3a472] font-bold text-sm cursor-pointer transition-colors shrink-0">
                        {selected.actionLabel}
                      </button>
                    </div>
                    {error && <p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
                  </form>

                  {plateInfo && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs text-slate-500 font-medium">Parsed Registration Plate</p>
                          <p className="font-display font-extrabold text-2xl text-slate-900">{plateInfo.formatted}</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Valid Indian Format
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div className="rounded-xl bg-white border border-slate-200 p-3"><p className="text-slate-500">State / UT</p><p className="font-bold text-slate-900 mt-0.5">{plateInfo.stateName}</p></div>
                        <div className="rounded-xl bg-white border border-slate-200 p-3"><p className="text-slate-500">RTO Code</p><p className="font-bold text-slate-900 mt-0.5">{plateInfo.stateCode}-{plateInfo.rtoCode}</p></div>
                        <div className="rounded-xl bg-white border border-slate-200 p-3"><p className="text-slate-500">Series</p><p className="font-bold text-slate-900 mt-0.5">{plateInfo.series}</p></div>
                        <div className="rounded-xl bg-white border border-slate-200 p-3"><p className="text-slate-500">Number</p><p className="font-bold text-slate-900 mt-0.5">{plateInfo.number}</p></div>
                      </div>
                      <p className="text-xs text-slate-600"><strong>Series Hint:</strong> {plateInfo.vehicleClassHint}</p>
                      <p className="text-[11px] text-slate-600 flex items-start gap-1.5 bg-[#fdf2ec] border border-[#aa5b28]/40 rounded-xl p-3">
                        <Info className="w-4 h-4 text-[#aa5b28] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Live owner records, pending e-challans, and PUC expiry dates require authorized <strong>Parivahan / API Setu</strong> backend credentials.</span>
                      </p>
                    </div>
                  )}

                  {panInfo && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="font-display font-extrabold text-xl text-slate-900">{panInfo.formatted}</p>
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">Valid PAN Structure</span>
                      </div>
                      <p className="text-sm text-slate-700">Entity Type (4th char <strong>{panInfo.entityCode}</strong>): <strong>{panInfo.entityType}</strong></p>
                      <p className="text-xs text-slate-500">Live credit score pulls require explicit user consent and licensed credit bureau (CIBIL / Experian) API keys.</p>
                    </div>
                  )}

                  {submitted && !plateInfo && !panInfo && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2 text-sm text-slate-700">
                      <p><strong>Verified input:</strong> {submitted}</p>
                      {pinInfo && <p><strong>Postal Zone:</strong> {pinInfo.region}</p>}
                      <p className="text-xs text-slate-500">Connect your authorized API Setu / DigiLocker / ABDM OAuth client to retrieve live documents.</p>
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
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input type="search" value={netQuery} onChange={(e) => setNetQuery(e.target.value)} placeholder="Search hospital, garage, or neighborhood..." className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 text-sm" />
              </div>
              <select aria-label="Filter by city" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold">
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
              <div className="flex gap-1.5">
                {(['All', 'Hospital', 'Garage'] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setTypeFilter(t)} className={`h-11 px-4 rounded-xl text-xs font-bold border cursor-pointer ${typeFilter === t ? 'bg-[#072b1c] text-[#f3a472] border-[#072b1c]' : 'bg-white text-slate-700 border-slate-300'}`}>{t}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNetwork.map((loc) => (
                <div key={loc.id} className="bento-card p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${loc.type === 'Hospital' ? 'bg-emerald-100 text-emerald-900' : 'bg-[#f9dac9] text-[#072b1c]'}`}>{loc.type}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700"><Star className="w-3.5 h-3.5 fill-[#da6119] text-[#da6119]" aria-hidden="true" /> {loc.rating}</span>
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900">{loc.name}</h3>
                    <p className="text-xs text-slate-600 mt-0.5 inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" aria-hidden="true" /> {loc.area}, {loc.city}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-700">Cashless Active</span>
                    <span className="text-slate-600 inline-flex items-center gap-1"><Phone className="w-3 h-3" aria-hidden="true" /> {loc.phone}</span>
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
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input type="search" value={dictQuery} onChange={(e) => setDictQuery(e.target.value)} placeholder="Search terms (e.g. Zero Dep, IDV, Copay, NCB, CKYC)..." className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Motor', 'Health', 'Life', 'General'] as const).map((c) => (
                  <button key={c} type="button" onClick={() => setDictCat(c)} className={`h-11 px-4 rounded-xl text-xs font-bold border cursor-pointer ${dictCat === c ? 'bg-[#072b1c] text-[#f3a472] border-[#072b1c]' : 'bg-white text-slate-700 border-slate-300'}`}>{c}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTerms.map((item) => (
                <article key={item.term} className="bento-card p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-base text-slate-900">{item.term}</h3>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{item.category}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{item.definition}</p>
                  <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2"><strong>Example:</strong> {item.example}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
