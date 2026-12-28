import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Building2,
  Car,
  HeartPulse,
  Home as HomeIcon,
  Plane,
  RefreshCw,
  Save,
  Stethoscope,
} from 'lucide-react';
import { PRODUCT_TABS, ProductTabId, getProductTabMeta } from '../../data/insuranceData';
import { QuoteRequest } from '../../lib/types';
import { parseIndianVehiclePlate, isValidIndianMobile } from '../../lib/validators';
import { getCopy } from '../../lib/translations';
import { useUiStore } from '../../lib/uiStore';
import {
  Alert,
  BentoCard,
  Checkbox,
  MobileInput,
  OutlineButton,
  PrimaryButton,
  SelectInput,
  Tabs,
  TextInput,
  cx,
} from '../ui';
import type { TabItem } from '../ui';

const TAB_ICONS: Record<ProductTabId, typeof Car> = {
  car: Car,
  bike: Bike,
  health: Stethoscope,
  life: HeartPulse,
  travel: Plane,
  home: HomeIcon,
  business: Building2,
  renewals: RefreshCw,
};

const HEALTH_MEMBERS = ['Self', 'Spouse', 'Son', 'Daughter', 'Parents'] as const;

const BUSINESS_TYPES = [
  'Retail shop / office',
  'Restaurant / hospitality',
  'Manufacturing / warehouse',
  'IT / professional services',
  'Logistics / transport',
  'Other',
] as const;

const DESTINATIONS = [
  'Domestic (India)',
  'Asia (Excl. Japan)',
  'UAE / Middle East',
  'Europe / Schengen',
  'USA & Canada',
  'Worldwide Student Cover',
] as const;

/* -------------------------------------------------------------------------- */
/*  Local quote draft (saved only in this browser)                            */
/* -------------------------------------------------------------------------- */

const DRAFT_KEY = 'quickcover.quote-draft.v1';

interface QuoteDraft {
  v: 1;
  tab: ProductTabId;
  vehicleReg: string;
  pincode: string;
  city: string;
  policyNo: string;
  mobile: string;
  isNewVehicle: boolean;
  members: string[];
  destination: string;
  tripDays: number;
  homeValueLakhs: number;
  lifeAge: number;
  lifeCoverLakhs: number;
  lifeTobacco: boolean;
  businessType: string;
  businessTurnoverLakhs: number;
  accepted: boolean;
  savedAt: string;
}

function isProductTabId(value: unknown): value is ProductTabId {
  return value === 'renewals' || (typeof value === 'string' && PRODUCT_TABS.some((t) => t.id === value));
}

function readDraft(): QuoteDraft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const d = parsed as Partial<QuoteDraft>;
    if (d.v !== 1 || !isProductTabId(d.tab) || typeof d.mobile !== 'string') return null;
    const savedMembers = Array.isArray(d.members)
      ? d.members.filter(
          (m): m is string => typeof m === 'string' && (HEALTH_MEMBERS as readonly string[]).includes(m),
        )
      : [];
    const savedDestination =
      typeof d.destination === 'string' && (DESTINATIONS as readonly string[]).includes(d.destination)
        ? d.destination
        : DESTINATIONS[0];
    const savedBusinessType =
      typeof d.businessType === 'string' && (BUSINESS_TYPES as readonly string[]).includes(d.businessType)
        ? d.businessType
        : BUSINESS_TYPES[0];
    return {
      v: 1,
      tab: d.tab,
      vehicleReg: typeof d.vehicleReg === 'string' ? d.vehicleReg : '',
      pincode: typeof d.pincode === 'string' ? d.pincode : '',
      city: typeof d.city === 'string' ? d.city : '',
      policyNo: typeof d.policyNo === 'string' ? d.policyNo : '',
      mobile: d.mobile,
      isNewVehicle: Boolean(d.isNewVehicle),
      members: savedMembers.length > 0 ? savedMembers : ['Self'],
      destination: savedDestination,
      tripDays:
        typeof d.tripDays === 'number' && Number.isFinite(d.tripDays)
          ? Math.min(365, Math.max(1, Math.round(d.tripDays)))
          : 7,
      homeValueLakhs:
        typeof d.homeValueLakhs === 'number' && Number.isFinite(d.homeValueLakhs)
          ? Math.min(250, Math.max(10, Math.round(d.homeValueLakhs / 10) * 10))
          : 50,
      lifeAge:
        typeof d.lifeAge === 'number' && Number.isFinite(d.lifeAge)
          ? Math.min(65, Math.max(18, Math.round(d.lifeAge)))
          : 30,
      lifeCoverLakhs:
        typeof d.lifeCoverLakhs === 'number' && Number.isFinite(d.lifeCoverLakhs)
          ? Math.min(500, Math.max(25, Math.round(d.lifeCoverLakhs / 25) * 25))
          : 100,
      lifeTobacco: Boolean(d.lifeTobacco),
      businessType: savedBusinessType,
      businessTurnoverLakhs:
        typeof d.businessTurnoverLakhs === 'number' && Number.isFinite(d.businessTurnoverLakhs)
          ? Math.min(5000, Math.max(5, Math.round(d.businessTurnoverLakhs)))
          : 50,
      accepted: d.accepted !== false,
      savedAt: typeof d.savedAt === 'string' ? d.savedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function formatDraftTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'an earlier session';
  return date.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/* -------------------------------------------------------------------------- */
/*  Quote Studio                                                              */
/* -------------------------------------------------------------------------- */

interface QuoteStudioProps {
  activeTab: ProductTabId;
  onChangeTab: (t: ProductTabId) => void;
  onSubmitQuote: (req: QuoteRequest) => void;
  onOpenLogin: () => void;
  languageCode: string;
}

interface FormErrors {
  form?: string;
  vehicleReg?: string;
  mobile?: string;
  policyNo?: string;
  pincode?: string;
  lifeAge?: string;
  businessTurnover?: string;
}

const chipClass = (active: boolean) =>
  cx(
    'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors',
    active
      ? 'border-navy bg-navy text-primary'
      : 'border-border bg-surface text-body hover:border-primary hover:text-heading',
  );

export function QuoteStudio({
  activeTab,
  onChangeTab,
  onSubmitQuote,
  onOpenLogin,
  languageCode,
}: QuoteStudioProps) {
  const pushToast = useUiStore((s) => s.pushToast);

  const [vehicleReg, setVehicleReg] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [policyNo, setPolicyNo] = useState('');
  const [mobile, setMobile] = useState('');
  const [isNewVehicle, setIsNewVehicle] = useState(false);
  const [members, setMembers] = useState<string[]>(['Self']);
  const [destination, setDestination] = useState<string>(DESTINATIONS[0]);
  const [tripDays, setTripDays] = useState(7);
  const [homeValueLakhs, setHomeValueLakhs] = useState(50);
  const [lifeAge, setLifeAge] = useState(30);
  const [lifeCoverLakhs, setLifeCoverLakhs] = useState(100);
  const [lifeTobacco, setLifeTobacco] = useState(false);
  const [businessType, setBusinessType] = useState<string>(BUSINESS_TYPES[0]);
  const [businessTurnoverLakhs, setBusinessTurnoverLakhs] = useState(50);
  const [accepted, setAccepted] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});

  const [savedDraft, setSavedDraft] = useState<QuoteDraft | null>(null);
  const [savedAtLabel, setSavedAtLabel] = useState<string | null>(null);

  useEffect(() => {
    const draft = readDraft();
    if (draft) setSavedDraft(draft);
  }, []);

  const copy = getCopy(languageCode);
  const isRenewal = activeTab === 'renewals';
  const isMotor = activeTab === 'car' || activeTab === 'bike' || isRenewal;
  const currentTabMeta = getProductTabMeta(activeTab);

  const parsedPlate = useMemo(
    () => (isMotor && !isNewVehicle && !isRenewal ? parseIndianVehiclePlate(vehicleReg) : null),
    [isMotor, isNewVehicle, isRenewal, vehicleReg],
  );

  const tabItems: TabItem[] = useMemo(
    () => PRODUCT_TABS.map((tab) => ({ id: tab.id, label: tab.label, icon: TAB_ICONS[tab.id] })),
    [],
  );

  const clearErrors = () => {
    if (Object.keys(errors).length > 0) setErrors({});
  };

  const handleTabChange = (id: string) => {
    const next = PRODUCT_TABS.find((t) => t.id === id);
    if (!next) return;
    onChangeTab(next.id);
    setErrors({});
  };

  const handleToggleMember = (member: string) => {
    setMembers((prev) =>
      prev.includes(member)
        ? prev.length > 1
          ? prev.filter((m) => m !== member)
          : prev
        : [...prev, member],
    );
  };

  const saveDraft = () => {
    const draft: QuoteDraft = {
      v: 1,
      tab: activeTab,
      vehicleReg,
      pincode,
      city,
      policyNo,
      mobile,
      isNewVehicle,
      members,
      destination,
      tripDays,
      homeValueLakhs,
      lifeAge,
      lifeCoverLakhs,
      lifeTobacco,
      businessType,
      businessTurnoverLakhs,
      accepted,
      savedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setSavedAtLabel(formatDraftTime(draft.savedAt));
      setSavedDraft(null);
      pushToast('success', 'Quote draft saved on this device.');
    } catch {
      pushToast('error', 'This browser blocked local storage, so the draft could not be saved.');
    }
  };

  const resumeDraft = (draft: QuoteDraft) => {
    setVehicleReg(draft.vehicleReg);
    setPincode(draft.pincode);
    setCity(draft.city);
    setPolicyNo(draft.policyNo);
    setMobile(draft.mobile);
    setIsNewVehicle(draft.isNewVehicle);
    setMembers(draft.members);
    setDestination(draft.destination);
    setTripDays(draft.tripDays);
    setHomeValueLakhs(draft.homeValueLakhs);
    setLifeAge(draft.lifeAge);
    setLifeCoverLakhs(draft.lifeCoverLakhs);
    setLifeTobacco(draft.lifeTobacco);
    setBusinessType(draft.businessType);
    setBusinessTurnoverLakhs(draft.businessTurnoverLakhs);
    setAccepted(draft.accepted);
    setErrors({});
    onChangeTab(draft.tab);
    setSavedDraft(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* localStorage unavailable — draft is still restored in memory */
    }
    pushToast('info', 'Saved quote draft restored.');
  };

  const discardDraft = () => {
    setSavedDraft(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    pushToast('info', 'Saved quote draft discarded.');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};
    if (!accepted) {
      nextErrors.form = 'Please accept the Terms & Conditions to view indicative plans.';
    }
    const digits = mobile.replace(/\D/g, '');
    if (!isValidIndianMobile(digits)) {
      nextErrors.mobile = 'Please enter a valid 10-digit Indian mobile number starting with 6–9.';
    }
    if (isRenewal && policyNo.trim().length < 4) {
      nextErrors.policyNo = 'Enter the policy number or vehicle registration number.';
    }
    if (isMotor && !isRenewal && !isNewVehicle && vehicleReg.trim().length < 4) {
      nextErrors.vehicleReg = 'Enter your registration number (e.g. KA04DK8337) or choose "It’s a New Vehicle".';
    }
    if (activeTab === 'health' && pincode.length > 0 && pincode.length !== 6) {
      nextErrors.pincode = 'Enter a valid 6-digit PIN code or leave it blank.';
    }
    if (activeTab === 'life' && (!Number.isFinite(lifeAge) || lifeAge < 18 || lifeAge > 65)) {
      nextErrors.lifeAge = 'Enter an age between 18 and 65 years.';
    }
    if (activeTab === 'business' && (!Number.isFinite(businessTurnoverLakhs) || businessTurnoverLakhs < 5)) {
      nextErrors.businessTurnover = 'Enter annual turnover of at least ₹5 lakh.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const identifier =
      activeTab === 'health'
        ? pincode.trim() || 'Health cover enquiry'
        : activeTab === 'life'
          ? `₹${lifeCoverLakhs}L cover · age ${lifeAge}`
          : activeTab === 'travel'
            ? destination
            : activeTab === 'home'
              ? city.trim() || 'Home cover enquiry'
              : activeTab === 'business'
                ? `${businessType} · ₹${businessTurnoverLakhs}L turnover`
                : isRenewal
                  ? policyNo.trim().toUpperCase()
                  : isNewVehicle
                    ? 'Brand New Vehicle'
                    : parsedPlate
                      ? parsedPlate.formatted
                      : vehicleReg.trim().toUpperCase();

    onSubmitQuote({
      tab: activeTab,
      identifier,
      mobile: digits,
      isNewVehicle,
      members,
      tripDays,
      destination,
      homeValueLakhs,
      lifeAge: activeTab === 'life' ? lifeAge : undefined,
      lifeCoverLakhs: activeTab === 'life' ? lifeCoverLakhs : undefined,
      lifeTobacco: activeTab === 'life' ? lifeTobacco : undefined,
      businessTurnoverLakhs: activeTab === 'business' ? businessTurnoverLakhs : undefined,
      businessType: activeTab === 'business' ? businessType : undefined,
    });

    // A pending saved draft is superseded once the form has been submitted.
    if (savedDraft) {
      setSavedDraft(null);
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
    }
    setSavedAtLabel(null);
  };

  const mobileField = (
    <MobileInput
      label="Mobile Number"
      value={mobile}
      onChange={(e) => {
        setMobile(e.target.value.replace(/\D/g, ''));
        clearErrors();
      }}
      error={errors.mobile}
      hint="10-digit Indian mobile number."
    />
  );

  return (
    <BentoCard padding="none" className="overflow-hidden">
      {/* Card header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/70 px-5 py-4 sm:px-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-deep">{copy.quoteStudio}</p>
          <p className="mt-0.5 font-display text-base font-extrabold text-heading">
            {isRenewal
              ? 'Renew an existing policy'
              : `Get an indicative ${currentTabMeta.label.toLowerCase()} premium`}
          </p>
        </div>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-bold text-body">
          Indicative estimate
        </span>
      </div>

      <div className="p-5 sm:p-7">
        {savedDraft && (
          <Alert tone="info" title="Saved quote draft found" className="mb-5">
            <p>
              You saved a {getProductTabMeta(savedDraft.tab).label} quote draft on{' '}
              {formatDraftTime(savedDraft.savedAt)} in this browser.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <PrimaryButton size="sm" onClick={() => resumeDraft(savedDraft)}>
                Resume draft
              </PrimaryButton>
              <OutlineButton size="sm" onClick={discardDraft}>
                Discard
              </OutlineButton>
            </div>
          </Alert>
        )}

        {isRenewal ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/50 bg-primary-soft px-4 py-3">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-heading">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Renewal request
            </p>
            <button
              type="button"
              onClick={() => handleTabChange('car')}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-bold text-heading transition-colors hover:border-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to quote categories
            </button>
          </div>
        ) : (
          <Tabs
            tabs={tabItems}
            activeId={activeTab}
            onChange={handleTabChange}
            ariaLabel="Choose insurance type"
            idPrefix="quote-tab"
            variant="grid"
            className="mb-6"
          />
        )}

        <div
          id={isRenewal ? 'quote-tab-panel-renewals' : `quote-tab-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={isRenewal ? undefined : `quote-tab-${activeTab}`}
          aria-label={isRenewal ? 'Policy renewal form' : undefined}
          tabIndex={0}
          className="rounded-2xl"
        >
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {(activeTab === 'car' || activeTab === 'bike') && (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Registration Number"
                  value={vehicleReg}
                  disabled={isNewVehicle}
                  onChange={(e) => {
                    setVehicleReg(e.target.value.toUpperCase());
                    clearErrors();
                  }}
                  placeholder={isNewVehicle ? 'New Vehicle Selected' : 'E.G. KA04DK8337'}
                  error={errors.vehicleReg}
                  hint={
                    isNewVehicle
                      ? 'New vehicles can be quoted before registration.'
                      : parsedPlate
                        ? `${parsedPlate.stateName} • RTO ${parsedPlate.rtoCode} • ${parsedPlate.vehicleClassHint}`
                        : 'Format: state code, RTO code, series and number (e.g. KA04DK8337).'
                  }
                  autoComplete="off"
                  spellCheck={false}
                />
                {mobileField}
              </div>
            )}

            {activeTab === 'health' && (
              <div className="space-y-4">
                <fieldset>
                  <legend className="mb-2 block text-xs font-bold text-heading">Members to Insure</legend>
                  <div className="flex flex-wrap gap-2">
                    {HEALTH_MEMBERS.map((member) => {
                      const selected = members.includes(member);
                      return (
                        <button
                          key={member}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleToggleMember(member)}
                          className={chipClass(selected)}
                        >
                          {member}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput
                    label="Pincode (optional)"
                    value={pincode}
                    onChange={(e) => {
                      setPincode(e.target.value.replace(/\D/g, ''));
                      clearErrors();
                    }}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="560001"
                    error={errors.pincode}
                    hint="6-digit PIN code used to indicate your city tier."
                    autoComplete="postal-code"
                  />
                  {mobileField}
                </div>
              </div>
            )}

            {activeTab === 'life' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Age (years)"
                  type="number"
                  min={18}
                  max={65}
                  value={lifeAge}
                  onChange={(e) => {
                    setLifeAge(Number(e.target.value));
                    clearErrors();
                  }}
                  error={errors.lifeAge}
                  hint="Entry age between 18 and 65 years."
                />
                <div className="space-y-1.5">
                  <label htmlFor="quote-life-cover" className="block text-xs font-bold text-heading">
                    Desired cover: ₹{lifeCoverLakhs} Lakh
                  </label>
                  <input
                    id="quote-life-cover"
                    type="range"
                    min={25}
                    max={500}
                    step={25}
                    value={lifeCoverLakhs}
                    onChange={(e) => setLifeCoverLakhs(Number(e.target.value))}
                    aria-valuetext={`₹${lifeCoverLakhs} lakh life cover`}
                    className="qc-slider mt-2 w-full"
                  />
                  <p className="text-xs text-muted">Slide to choose the life cover amount.</p>
                </div>
                <SelectInput
                  label="Tobacco / nicotine use"
                  value={lifeTobacco ? 'yes' : 'no'}
                  onChange={(e) => setLifeTobacco(e.target.value === 'yes')}
                  options={[
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes' },
                  ]}
                  hint="Used only to make this indicative estimate more realistic."
                />
                <div className="self-end">{mobileField}</div>
              </div>
            )}

            {activeTab === 'travel' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectInput
                  label="Destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  options={DESTINATIONS.map((d) => ({ value: d, label: d }))}
                />
                <TextInput
                  label="Trip Days"
                  type="number"
                  min={1}
                  max={365}
                  value={tripDays}
                  onChange={(e) => setTripDays(Math.max(1, Math.min(365, Number(e.target.value) || 1)))}
                  hint="Between 1 and 365 days."
                />
                <div className="sm:col-span-2">{mobileField}</div>
              </div>
            )}

            {activeTab === 'home' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="City"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    clearErrors();
                  }}
                  placeholder="Bengaluru"
                  autoComplete="address-level2"
                />
                <div className="space-y-1.5">
                  <label htmlFor="quote-home-value" className="block text-xs font-bold text-heading">
                    Cover: ₹{homeValueLakhs} Lakh
                  </label>
                  <input
                    id="quote-home-value"
                    type="range"
                    min={10}
                    max={250}
                    step={10}
                    value={homeValueLakhs}
                    onChange={(e) => setHomeValueLakhs(Number(e.target.value))}
                    aria-valuetext={`₹${homeValueLakhs} lakh cover`}
                    className="qc-slider mt-2 w-full"
                  />
                  <p className="text-xs text-muted">Slide to choose the cover amount for your home.</p>
                </div>
                <div className="sm:col-span-2">{mobileField}</div>
              </div>
            )}

            {activeTab === 'business' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectInput
                  label="Business type"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  options={BUSINESS_TYPES.map((b) => ({ value: b, label: b }))}
                />
                <TextInput
                  label="Annual turnover (₹ lakh)"
                  type="number"
                  min={5}
                  max={5000}
                  value={businessTurnoverLakhs}
                  onChange={(e) => {
                    setBusinessTurnoverLakhs(Number(e.target.value));
                    clearErrors();
                  }}
                  error={errors.businessTurnover}
                  hint="Used only for an indicative estimate; complex risks need underwriting."
                />
                <div className="sm:col-span-2">{mobileField}</div>
              </div>
            )}

            {isRenewal && (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Policy / Registration Number"
                  value={policyNo}
                  onChange={(e) => {
                    setPolicyNo(e.target.value.toUpperCase());
                    clearErrors();
                  }}
                  error={errors.policyNo}
                  placeholder="QC-MOT-884120 or KA04DK8337"
                  hint="Enter the policy number or vehicle registration number."
                  autoComplete="off"
                  spellCheck={false}
                />
                {mobileField}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {(activeTab === 'car' || activeTab === 'bike') && (
                <button
                  type="button"
                  aria-pressed={isNewVehicle}
                  onClick={() => {
                    setIsNewVehicle((v) => !v);
                    clearErrors();
                  }}
                  className={chipClass(isNewVehicle)}
                >
                  {isNewVehicle ? '✓ New Vehicle' : 'It’s a New Vehicle'}
                </button>
              )}
              {!isRenewal && (
                <button type="button" onClick={() => handleTabChange('renewals')} className={chipClass(false)}>
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Renew Policy
                </button>
              )}
            </div>

            <div className="space-y-3">
              <Checkbox
                label="I agree to the Terms & Conditions and understand these are indicative estimates"
                checked={accepted}
                onChange={(e) => {
                  setAccepted(e.target.checked);
                  clearErrors();
                }}
              />
              {errors.form && <Alert tone="danger">{errors.form}</Alert>}
              <PrimaryButton type="submit" size="lg" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
                {copy.viewPrices}
              </PrimaryButton>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <OutlineButton size="sm" onClick={onOpenLogin}>
                Sign in to manage policies
              </OutlineButton>
              <OutlineButton size="sm" leftIcon={<Save className="h-4 w-4" />} onClick={saveDraft}>
                Save draft
              </OutlineButton>
            </div>
            <p role="status" aria-live="polite" className="text-xs font-semibold text-success-text empty:hidden">
              {savedAtLabel
                ? `Draft saved on this device at ${savedAtLabel}. It stays in this browser until you clear it.`
                : ''}
            </p>
          </form>
        </div>
      </div>
    </BentoCard>
  );
}
