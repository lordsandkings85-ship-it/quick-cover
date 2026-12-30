import { useEffect, useState, FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { QuoteRequest } from '../lib/types';
import { calculateQuotes, MOTOR_ADDONS, type CalculatedPlan } from '../lib/quoteEngine';
import { createPolicyId, getDateHelpers, openPrintableDocument, type PolicyRecord } from '../lib/store';
import { isValidIndianMobile } from '../lib/validators';
import { escapeHtml } from '../lib/security';
import { quickcoverApi } from '../lib/apiClient';
import {
  Alert,
  LoadingButton,
  Modal,
  OutlineButton,
  PrimaryButton,
  TextInput,
} from './ui';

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
  }, [request]);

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
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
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
      addons: isMotor
        ? MOTOR_ADDONS.filter((a) => selectedAddons.includes(a.id)).map((a) => a.label)
        : undefined,
      holderMobile: request.mobile,
    };
    onIssuePolicy(policy);
    setIssuedPolicy(policy);
  };

  const printIssued = (p: PolicyRecord) => {
    openPrintableDocument(
      'POLICY SCHEDULE',
      `<table>
        <tr><th>Policy Number</th><td><strong>${escapeHtml(p.id)}</strong></td></tr>
        <tr><th>Product</th><td>${escapeHtml(p.product)}</td></tr>
        <tr><th>Category</th><td>${escapeHtml(p.category)}</td></tr>
        <tr><th>Insured Object</th><td>${escapeHtml(p.insuredObject)}</td></tr>
        <tr><th>Sum Insured / IDV</th><td>${escapeHtml(p.sumInsured)}</td></tr>
        <tr><th>Valid Period</th><td>${escapeHtml(p.validFrom)} — ${escapeHtml(p.validTill)}</td></tr>
        <tr><th>Mobile</th><td>+91 ${escapeHtml(p.holderMobile)}</td></tr>
        <tr><th>Base Premium</th><td>₹${p.basePremium.toLocaleString('en-IN')}</td></tr>
        <tr><th>GST</th><td>₹${p.gstAmount.toLocaleString('en-IN')}</td></tr>
        <tr class="total"><th>Total Premium</th><td>₹${p.totalPremium.toLocaleString('en-IN')} / ${escapeHtml(p.billingCycle)}</td></tr>
      </table>`,
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      closeLabel="Close quote modal"
      title={`Plans for ${request.identifier}`}
      description={`Mobile: +91 ${request.mobile} • Formula-based indicative estimates with assumed 18% GST. Not binding insurer offers.`}
    >
      <span className="inline-flex items-center rounded-full bg-primary px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
        INDICATIVE {request.tab.toUpperCase()} ESTIMATE
      </span>

      {issuedPolicy ? (
        <div className="py-10 text-center space-y-5">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-2xl font-extrabold text-heading">Local demo draft saved</h3>
            <p className="mt-1 text-sm text-body">
              Reference: <strong className="font-mono text-heading">{issuedPolicy.id}</strong> — stored only in this
              browser as a demo record. No insurer policy has been issued and no payment has been taken.
            </p>
          </div>
          <div className="mx-auto max-w-md rounded-card border border-border bg-background p-4 text-left text-xs space-y-1.5">
            <div className="flex justify-between"><span>Plan</span><strong className="text-heading">{issuedPolicy.product}</strong></div>
            <div className="flex justify-between"><span>Valid Till</span><strong className="text-heading">{issuedPolicy.validTill}</strong></div>
            <div className="flex justify-between">
              <span>Total Premium</span>
              <strong className="tabular-nums text-heading">₹{issuedPolicy.totalPremium.toLocaleString('en-IN')}/{issuedPolicy.billingCycle}</strong>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <OutlineButton onClick={() => printIssued(issuedPolicy)} leftIcon={<Printer className="h-4 w-4" />}>
              Print / Save PDF
            </OutlineButton>
            <PrimaryButton
              onClick={() => {
                onClose();
                onGoToPortal();
              }}
            >
              View in My Policies
            </PrimaryButton>
          </div>
        </div>
      ) : (
        <>
          {isMotor && (
            <div className="mt-5 grid grid-cols-1 gap-5 rounded-card border border-border bg-background p-4 lg:grid-cols-12">
              <div className="space-y-1.5 lg:col-span-3">
                <div className="flex justify-between text-xs font-bold text-heading">
                  <label htmlFor="v-age">Vehicle Age</label>
                  <span className="tabular-nums">{vehicleAge} yrs</span>
                </div>
                <input
                  id="v-age"
                  type="range"
                  min={0}
                  max={12}
                  value={vehicleAge}
                  onChange={(e) => setVehicleAge(Number(e.target.value))}
                  className="qc-slider w-full"
                />
              </div>
              <div className="space-y-1.5 lg:col-span-3">
                <label htmlFor="v-ncb" className="block text-xs font-bold text-heading">Existing NCB</label>
                <select
                  id="v-ncb"
                  value={ncbPct}
                  onChange={(e) => setNcbPct(Number(e.target.value))}
                  className="h-11 w-full rounded-input border border-border bg-surface px-3 text-sm font-semibold text-heading"
                >
                  <option value={0}>0% NCB</option>
                  <option value={20}>20% NCB</option>
                  <option value={25}>25% NCB</option>
                  <option value={35}>35% NCB</option>
                  <option value={45}>45% NCB</option>
                  <option value={50}>50% NCB</option>
                  <option value={90}>90% (NCB Scaler)</option>
                </select>
              </div>
              <div className="space-y-1.5 lg:col-span-6">
                <p className="text-xs font-bold text-heading">Add-On Covers</p>
                <div className="flex flex-wrap gap-1.5">
                  {MOTOR_ADDONS.map((addon) => {
                    const active = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                          active
                            ? 'border-primary bg-primary text-white'
                            : 'border-border bg-surface text-body hover:border-primary hover:text-heading'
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

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-card border p-5 ${
                  plan.recommended
                    ? 'border-2 border-primary bg-primary-subtle shadow-card'
                    : 'border-border bg-surface'
                }`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    {plan.recommended ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        <Sparkles className="h-3 w-3" aria-hidden="true" /> Recommended
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="text-[11px] font-bold text-muted">{plan.sumInsuredLabel}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-heading">{plan.name}</h3>
                  <p className="mt-1 text-xs text-body">{plan.description}</p>
                  <p className="mt-4 font-display text-3xl font-extrabold tabular-nums text-heading">
                    ₹{plan.totalPremium.toLocaleString('en-IN')}
                    <span className="text-xs font-medium text-muted"> / {plan.billingCycle}</span>
                  </p>

                  <div
                    aria-label="Indicative premium breakdown"
                    className="mt-3 space-y-1 rounded-xl border border-border bg-background p-3 text-[11px] text-body"
                  >
                    <div className="flex justify-between"><span>Base</span><span className="tabular-nums">₹{plan.basePremium.toLocaleString('en-IN')}</span></div>
                    {plan.ncbDiscount > 0 && (
                      <div className="flex justify-between font-semibold text-success-text">
                        <span>NCB Discount</span>
                        <span className="tabular-nums">−₹{plan.ncbDiscount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    {plan.addonTotal > 0 && (
                      <div className="flex justify-between">
                        <span>Add-ons</span>
                        <span className="tabular-nums">+₹{plan.addonTotal.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>GST ({plan.gstPct}%)</span>
                      <span className="tabular-nums">₹{plan.gstAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-xs text-body">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.recommended ? (
                  <PrimaryButton className="mt-6 w-full" onClick={() => handleSelectPlan(plan)} rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Save local demo draft
                  </PrimaryButton>
                ) : (
                  <OutlineButton className="mt-6 w-full" onClick={() => handleSelectPlan(plan)} rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Save local demo draft
                  </OutlineButton>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess?: (phone: string, accessToken?: string) => void;
}

export function LoginModal({ open, onClose, onLoginSuccess }: LoginModalProps) {
  const [phone, setPhone] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [offlineNote, setOfflineNote] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setOtpRequested(false);
    setOfflineNote(null);
    setOtpInput('');
    setSubmitting(false);
    setError(null);
  }, [open]);

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setOfflineNote(null);
    if (!isValidIndianMobile(phone)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    setSubmitting(true);
    const res = await quickcoverApi.requestOtp(phone);
    setSubmitting(false);
    if (res.ok) {
      setOtpRequested(true);
    } else if (res.offline) {
      setOtpRequested(true);
      setOfflineNote('Backend API unreachable — previewing local browser workspace without server OTP.');
    } else {
      setError(res.error || 'Could not request OTP. Retry shortly.');
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setError('Enter the 6-digit OTP code.');
      return;
    }
    setSubmitting(true);
    const res = await quickcoverApi.verifyOtp(phone, otpInput.trim());
    setSubmitting(false);
    if (res.ok && res.data) {
      onLoginSuccess?.(phone, res.data.accessToken);
      onClose();
    } else if (res.offline) {
      onLoginSuccess?.(phone, undefined);
      onClose();
    } else {
      setError(res.error || 'Invalid or expired OTP.');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title="Sign in to QuickCover"
      description="Verify mobile number with 6-digit server OTP"
      closeLabel="Close login modal"
    >
      {!otpRequested ? (
        <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
          <TextInput
            id="login-phone"
            label="Registered Mobile Number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="9876543210"
          />
          {error && <Alert tone="danger">{error}</Alert>}
          <LoadingButton type="submit" loading={submitting} loadingText="Requesting OTP…" fullWidth>
            Send Verification OTP
          </LoadingButton>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
          {offlineNote && <Alert tone="warning">{offlineNote}</Alert>}
          <TextInput
            id="otp-input"
            label={`Enter 6-Digit OTP for +91 ${phone}`}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            className="font-mono tracking-widest"
          />
          {error && <Alert tone="danger">{error}</Alert>}
          <div className="flex flex-col gap-2">
            <LoadingButton type="submit" loading={submitting} loadingText="Verifying…" fullWidth>
              Verify & Open My Policies
            </LoadingButton>
            <OutlineButton fullWidth onClick={() => setOtpRequested(false)}>
              Change Mobile Number
            </OutlineButton>
          </div>
        </form>
      )}
    </Modal>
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
      className="fixed bottom-5 right-5 z-30 inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-primary bg-surface text-heading shadow-card transition-colors hover:bg-primary-soft"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
