import { useEffect, useState, FormEvent } from 'react';
import { X, CheckCircle2, ShieldCheck, ArrowRight, Sparkles, ArrowUp, Star, Printer } from 'lucide-react';
import {
  PopularFeature,
  ReviewItem,
  TrustCategory,
  TransparencyReport,
  NewsItem,
} from '../data/insuranceData';
import type { QuoteRequest } from '../lib/types';
import { calculateQuotes, MOTOR_ADDONS, CalculatedPlan } from '../lib/quoteEngine';
import {
  PolicyRecord,
  createPolicyId,
  getDateHelpers,
  openPrintableDocument,
} from '../lib/store';
import { isValidIndianMobile } from '../lib/validators';

interface QuoteModalProps {
  request: QuoteRequest | null;
  onClose: () => void;
  onIssuePolicy: (policy: PolicyRecord) => void;
  onGoToPortal: () => void;
}

export function QuoteModal({ request, onClose, onIssuePolicy, onGoToPortal }: QuoteModalProps) {
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['zdep']);
  const [vehicleAge, setVehicleAge] = useState(2);
  const [ncbPct, setNcbPct] = useState(20);
  const [issuedPolicy, setIssuedPolicy] = useState<PolicyRecord | null>(null);

  useEffect(() => {
    setIssuedPolicy(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (request) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [request, onClose]);

  if (!request) return null;

  const isMotor = request.tab === 'car' || request.tab === 'bike' || request.tab === 'renewals';

  const plans = calculateQuotes({
    tab: request.tab,
    identifier: request.identifier,
    mobile: request.mobile,
    vehicleAgeYears: request.vehicleAgeYears ?? vehicleAge,
    ncbPct: request.ncbPct ?? ncbPct,
    members: request.members,
    tripDays: request.tripDays,
    destination: request.destination,
    homeValueLakhs: request.homeValueLakhs,
    selectedAddons,
    lifeAge: request.lifeAge,
    lifeCoverLakhs: request.lifeCoverLakhs,
    lifeTobacco: request.lifeTobacco,
    businessTurnoverLakhs: request.businessTurnoverLakhs,
    businessType: request.businessType,
  });

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectPlan = (plan: CalculatedPlan) => {
    const { todayStr, addYearsStr } = getDateHelpers();
    const categoryMap: Record<QuoteRequest['tab'], PolicyRecord['category']> = {
      car: 'Motor',
      bike: 'Motor',
      business: 'Commercial',
      health: 'Health',
      life: 'Life',
      travel: 'Travel',
      home: 'Home',
      renewals: 'Motor',
    };
    const policy: PolicyRecord = {
      id: createPolicyId(categoryMap[request.tab]),
      product: plan.name,
      category: categoryMap[request.tab],
      insuredObject: request.identifier,
      nominee: 'Pending Update (Editable in Portal)',
      validFrom: todayStr(),
      validTill: addYearsStr(1),
      sumInsured: plan.sumInsuredLabel,
      basePremium: plan.basePremium,
      gstAmount: plan.gstAmount,
      totalPremium: plan.totalPremium,
      billingCycle: plan.billingCycle,
      status: 'Active',
      autoPay: false,
      ncbPct: isMotor ? ncbPct : undefined,
      addons: isMotor ? MOTOR_ADDONS.filter((a) => selectedAddons.includes(a.id)).map((a) => a.label) : undefined,
      holderMobile: request.mobile,
    };
    onIssuePolicy(policy);
    setIssuedPolicy(policy);
  };

  const printIssued = (p: PolicyRecord) => {
    openPrintableDocument(
      'POLICY SCHEDULE',
      `<table>
        <tr><th>Policy Number</th><td><strong>${p.id}</strong></td></tr>
        <tr><th>Product</th><td>${p.product}</td></tr>
        <tr><th>Category</th><td>${p.category}</td></tr>
        <tr><th>Insured Object</th><td>${p.insuredObject}</td></tr>
        <tr><th>Sum Insured / IDV</th><td>${p.sumInsured}</td></tr>
        <tr><th>Valid Period</th><td>${p.validFrom} — ${p.validTill}</td></tr>
        <tr><th>Mobile</th><td>+91 ${p.holderMobile}</td></tr>
        <tr><th>Base Premium</th><td>₹${p.basePremium.toLocaleString('en-IN')}</td></tr>
        <tr><th>GST</th><td>₹${p.gstAmount.toLocaleString('en-IN')}</td></tr>
        <tr class="total"><th>Total Premium</th><td>₹${p.totalPremium.toLocaleString('en-IN')} / ${p.billingCycle}</td></tr>
      </table>`
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-slate-200 p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-primary-tint text-slate-900">
              INDICATIVE {request.tab.toUpperCase()} ESTIMATE
            </span>
            <h2 id="quote-modal-title" className="mt-2 font-display text-2xl font-extrabold text-slate-900">
              Plans for {request.identifier}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Mobile: +91 {request.mobile} • Formula-based indicative estimates with assumed 18% GST. Not binding insurer offers.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote modal"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {issuedPolicy ? (
          <div className="py-10 text-center space-y-5">
            <span className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-extrabold text-slate-900">
                Local demo draft saved
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Reference: <strong className="text-slate-900">{issuedPolicy.id}</strong> — stored only in this browser as a demo record. No insurer policy has been issued and no payment has been taken.
              </p>
            </div>
            <div className="max-w-md mx-auto rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-left space-y-1.5">
              <div className="flex justify-between"><span>Plan</span><strong>{issuedPolicy.product}</strong></div>
              <div className="flex justify-between"><span>Valid Till</span><strong>{issuedPolicy.validTill}</strong></div>
              <div className="flex justify-between"><span>Total Premium</span><strong>₹{issuedPolicy.totalPremium.toLocaleString('en-IN')}/{issuedPolicy.billingCycle}</strong></div>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => printIssued(issuedPolicy)}
                className="h-11 px-5 rounded-full border border-slate-300 bg-white hover:border-[#ffbb00] text-slate-900 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToPortal();
                }}
                className="h-11 px-6 rounded-full bg-[#ffbb00] hover:bg-[#e5a800] text-slate-900 font-bold text-sm cursor-pointer"
              >
                View in My Policies
              </button>
            </div>
          </div>
        ) : (
          <>
            {isMotor && (
              <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="lg:col-span-3 space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <label htmlFor="v-age">Vehicle Age</label>
                    <span>{vehicleAge} yrs</span>
                  </div>
                  <input id="v-age" type="range" min={0} max={12} value={vehicleAge} onChange={(e) => setVehicleAge(Number(e.target.value))} className="qc-slider w-full" />
                </div>
                <div className="lg:col-span-3 space-y-1.5">
                  <label htmlFor="v-ncb" className="block text-xs font-bold text-slate-700">Existing NCB</label>
                  <select id="v-ncb" value={ncbPct} onChange={(e) => setNcbPct(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold">
                    <option value={0}>0% NCB</option>
                    <option value={20}>20% NCB</option>
                    <option value={25}>25% NCB</option>
                    <option value={35}>35% NCB</option>
                    <option value={45}>45% NCB</option>
                    <option value={50}>50% NCB</option>
                    <option value={90}>90% (NCB Scaler)</option>
                  </select>
                </div>
                <div className="lg:col-span-6 space-y-1.5">
                  <p className="text-xs font-bold text-slate-700">Add-On Covers</p>
                  <div className="flex flex-wrap gap-1.5">
                    {MOTOR_ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                            active
                              ? 'bg-slate-900 border-slate-900 text-[#ffbb00]'
                              : 'bg-white border-slate-300 text-slate-600 hover:border-slate-400'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {addon.label} (₹{addon.price})
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-5 border flex flex-col justify-between ${
                    plan.recommended
                      ? 'border-2 border-[#ffbb00] bg-[#fff9e6]/70 shadow-md'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      {plan.recommended ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-900 text-[#ffbb00]">
                          <Sparkles className="w-3 h-3" /> Recommended
                        </span>
                      ) : <span />}
                      <span className="text-[11px] font-bold text-slate-500">{plan.sumInsuredLabel}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-slate-900">{plan.name}</h3>
                    <p className="text-xs text-slate-600 mt-1">{plan.description}</p>
                    <p className="mt-4 font-display text-3xl font-extrabold text-slate-900">
                      ₹{plan.totalPremium.toLocaleString('en-IN')}
                      <span className="text-xs font-medium text-slate-500"> / {plan.billingCycle}</span>
                    </p>

                    <div className="mt-3 rounded-xl bg-white/80 border border-slate-200/80 p-3 text-[11px] space-y-1 text-slate-600" aria-label="Indicative premium breakdown">
                      <div className="flex justify-between"><span>Base</span><span>₹{plan.basePremium.toLocaleString('en-IN')}</span></div>
                      {plan.ncbDiscount > 0 && <div className="flex justify-between text-emerald-700 font-semibold"><span>NCB Discount</span><span>−₹{plan.ncbDiscount.toLocaleString('en-IN')}</span></div>}
                      {plan.addonTotal > 0 && <div className="flex justify-between"><span>Add-ons</span><span>+₹{plan.addonTotal.toLocaleString('en-IN')}</span></div>}
                      <div className="flex justify-between"><span>GST ({plan.gstPct}%)</span><span>₹{plan.gstAmount.toLocaleString('en-IN')}</span></div>
                    </div>

                    <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    className={`mt-6 w-full h-11 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      plan.recommended
                        ? 'bg-[#ffbb00] hover:bg-[#e5a800] text-slate-900'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <span>Save local demo draft</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface FeatureModalProps {
  feature: PopularFeature | null;
  onClose: () => void;
}

export function FeatureModal({ feature, onClose }: FeatureModalProps) {
  const [val, setVal] = useState('');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setVal('');
    setChecked(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (feature) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [feature, onClose]);

  if (!feature) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">{feature.title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{feature.description}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close modal" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); setChecked(true); }} className="space-y-4">
          <input type="text" required value={val} onChange={(e) => { setVal(e.target.value); setChecked(false); }} placeholder={feature.placeholder} className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900" />
          <button type="submit" className="w-full h-11 rounded-xl bg-[#ffbb00] hover:bg-[#e5a800] text-slate-900 font-bold text-sm cursor-pointer">{feature.actionLabel}</button>
        </form>
        {checked && (
          <div className="mt-4 rounded-xl bg-[#fff9e6] border border-[#ffbb00]/50 p-4 text-xs text-slate-900">
            Validated input: <strong>{val}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess?: (phone: string) => void;
}

export function LoginModal({ open, onClose, onLoginSuccess }: LoginModalProps) {
  const [phone, setPhone] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setGeneratedOtp(null);
    setOtpInput('');
    setError(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSendOtp = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidIndianMobile(phone)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 899999));
    setGeneratedOtp(code);
  };

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpInput.trim() !== generatedOtp) {
      setError('OTP does not match. Check the verification code shown above.');
      return;
    }
    onLoginSuccess?.(phone);
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl bg-white shadow-2xl border border-slate-200 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">Sign in to QuickCover</h2>
            <p className="text-xs text-slate-500 mt-0.5">Verify mobile number with 6-digit OTP</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close login modal" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        {!generatedOtp ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label htmlFor="login-phone" className="block text-xs font-bold text-slate-700 mb-1">Registered Mobile Number</label>
              <input id="login-phone" type="tel" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} placeholder="9876543210" className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900" />
            </div>
            {error && <p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
            <button type="submit" className="w-full h-11 rounded-xl bg-[#ffbb00] hover:bg-[#e5a800] text-slate-900 font-bold text-sm cursor-pointer">Send Verification OTP</button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-xl bg-[#fff9e6] border border-[#ffbb00] p-3 text-xs text-slate-800">
              <p className="font-semibold">Local Verification Code (SMS gateway not connected):</p>
              <p className="font-display text-2xl font-extrabold tracking-widest text-slate-900 mt-1">{generatedOtp}</p>
            </div>
            <div>
              <label htmlFor="otp-input" className="block text-xs font-bold text-slate-700 mb-1">Enter 6-Digit OTP for +91 {phone}</label>
              <input id="otp-input" type="text" inputMode="numeric" maxLength={6} value={otpInput} onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))} placeholder="000000" className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm font-bold tracking-widest text-slate-900" />
            </div>
            {error && <p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
            <button type="submit" className="w-full h-11 rounded-xl bg-slate-900 text-[#ffbb00] font-bold text-sm cursor-pointer">Verify &amp; Open My Policies</button>
          </form>
        )}
      </div>
    </div>
  );
}

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitReview: (review: ReviewItem) => void;
}

export function ReviewModal({ open, onClose, onSubmitReview }: ReviewModalProps) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState<Exclude<TrustCategory, 'All'>>('Car');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2 mb-4">
          <h2 className="font-display text-xl font-extrabold text-slate-900">Write a Review</h2>
          <button type="button" onClick={onClose} aria-label="Close review modal" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={(e) => {
          e.preventDefault();
          onSubmitReview({
            name: name.trim() || 'Policyholder',
            city: city.trim() || 'India',
            category,
            rating,
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            text: text.trim(),
          });
          setName(''); setCity(''); setText(''); setRating(5); onClose();
        }} className="space-y-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm" />
            <select value={category} onChange={(e) => setCategory(e.target.value as Exclude<TrustCategory, 'All'>)} className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="Car">Car</option><option value="Bike">Bike</option><option value="Health">Health</option><option value="Travel">Travel</option><option value="Commercial">Commercial</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5 py-1">
            <span className="text-xs font-semibold text-slate-600 mr-2">Rating:</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`} className="cursor-pointer">
                <Star className={`w-6 h-6 ${n <= rating ? 'fill-[#ffbb00] text-[#ffbb00]' : 'text-slate-300'}`} />
              </button>
            ))}
          </div>
          <textarea required rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Share your experience..." className="w-full p-3 rounded-xl border border-slate-300 text-sm resize-none" />
          <button type="submit" className="w-full h-11 rounded-xl bg-[#ffbb00] hover:bg-[#e5a800] text-slate-900 font-bold text-sm cursor-pointer">Save Review</button>
        </form>
      </div>
    </div>
  );
}

export function ReportModal({ report, onClose }: { report: TransparencyReport | null; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (report) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [report, onClose]);

  if (!report) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-200 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#ffefc2] text-slate-900">{report.quarter}</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900">Transparency Report {report.num}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close report modal" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-3 gap-3 my-5">
          <div className="rounded-xl bg-[#fff9e6] border border-[#ffbb00]/50 p-3 text-center"><p className="font-display text-xl font-extrabold text-slate-900">{report.motorSettlement}</p><p className="text-[11px] text-slate-600">Motor Ratio</p></div>
          <div className="rounded-xl bg-[#fff9e6] border border-[#ffbb00]/50 p-3 text-center"><p className="font-display text-xl font-extrabold text-slate-900">{report.healthSettlement}</p><p className="text-[11px] text-slate-600">Health Ratio</p></div>
          <div className="rounded-xl bg-[#fff9e6] border border-[#ffbb00]/50 p-3 text-center"><p className="font-display text-xl font-extrabold text-slate-900">{report.medianResponse}</p><p className="text-[11px] text-slate-600">Median SLA</p></div>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{report.keyNote}</p>
      </div>
    </div>
  );
}

export function ArticleModal({ article, onClose }: { article: NewsItem | null; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (article) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [article, onClose]);

  if (!article) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-200 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold text-[#9a6700]">{article.outlet} • {article.date}</span>
            <h2 className="mt-1 font-display text-xl font-extrabold text-slate-900">{article.headline}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close article modal" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <p className="mt-4 text-sm text-slate-700 leading-relaxed">{article.excerpt}</p>
      </div>
    </div>
  );
}

/**
 * Replaces the old placeholder "Scan App" QR promo (there is no native app and
 * the QR was not scannable). A plain back-to-top control is genuinely useful
 * on long pages such as the homepage.
 */
export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 640);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-5 right-5 z-30 inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-primary bg-surface text-heading shadow-lg transition-colors hover:bg-primary-soft"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
