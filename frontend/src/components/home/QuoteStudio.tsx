import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Building2,
  Car,
  CheckCircle2,
  HeartPulse,
  Home as HomeIcon,
  Plane,
  RefreshCw,
  Save,
  ShieldCheck,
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

const CATEGORY_ESTIMATE_NOTES: Record<
  ProductTabId,
  { subtitle: string; scopePoints: [string, string, string] }
> = {
  car: {
    subtitle: 'Enter your registration or start with a new vehicle to inspect IDV and add-on structures.',
    scopePoints: [
      'Third-Party + Own-Damage premium structure split',
      'Zero Depreciation, Engine Protect & NCB transfer toggles',
      'Vehicle age & IDV depreciation assumptions shown upfront',
    ],
  },
  bike: {
    subtitle: 'Preview two-wheeler own-damage and statutory third-party structures in seconds.',
    scopePoints: [
      'Annual & multi-year third-party statutory guidance',
      'Roadside assistance & battery cover checks',
      'Instant RTO class detection from your plate number',
    ],
  },
  health: {
    subtitle: 'Select the people covered under your policy and check city-tier assumptions before viewing plans.',
    scopePoints: [
      'In-patient hospitalisation & day-care coverage structure',
      'Waiting-period & room-rent terms highlighted clearly',
      'No-claim cumulative bonus impact preview',
    ],
  },
  life: {
    subtitle: 'Set your cover amount and entry age to see level term life structure estimates.',
    scopePoints: [
      'Pure term income replacement & nominee claim overview',
      'Policy term & smoking status rating adjustments',
      'Optional accidental death & critical illness riders',
    ],
  },
  travel: {
    subtitle: 'Pick your destination region and trip length to explore medical and baggage limits.',
    scopePoints: [
      'Emergency medical & evacuation limits per region',
      'Trip cancellation, flight delay & baggage protection',
      'Pre-existing medical extension checklist',
    ],
  },
  home: {
    subtitle: 'Choose your city and desired sum insured for building structure and contents.',
    scopePoints: [
      'Reinstatement value calculation for home structure',
      'Contents, burglary & natural calamity coverage',
      'Owner & tenant policy structure notes',
    ],
  },
  business: {
    subtitle: 'Select your industry category and annual turnover for indicative commercial tiers.',
    scopePoints: [
      'Property, stock, cyber & general liability foundations',
      'Workforce group health & transit add-on options',
      'Formal underwriting review summary for complex risk',
    ],
  },
  renewals: {
    subtitle: 'Look up your policy or vehicle plate to protect No Claim Bonus and waiting-period continuity.',
    scopePoints: [
      'Zero NCB loss reminder prior to expiry date',
      'Grace-period & break-in inspection checklist',
      'Policy schedule summary before renewal checkout',
    ],
  },
};

const chipClass = (active: boolean) =>
  cx(
    'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border px-4 text-xs font-semibold transition-[color,background-color,border-color] duration-150',
    active
      ? 'border-primary bg-primary text-white shadow-xs'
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

  const tabLabelMap: Record<string, string> = {
    car: copy.tabCar,
    bike: copy.tabBike,
    health: copy.tabHealth,
    life: copy.tabLife,
    travel: copy.tabTravel,
    home: copy.tabHome,
    business: copy.tabBusiness,
  };

  const tabItems: TabItem[] = useMemo(
    () =>
      PRODUCT_TABS.map((tab) => ({
        id: tab.id,
        label: tabLabelMap[tab.id] ?? tab.label,
        icon: TAB_ICONS[tab.id],
      })),
    [copy],
  );

  const clearErrors = () => {
    if (Object.keys(errors).length > 0) setErrors({});
  };

  const handleTabChange = (id: string) => {
    if (id !== 'renewals' && !PRODUCT_TABS.some((t) => t.id === id)) return;
    onChangeTab(id as ProductTabId);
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

  const mobileDigits = mobile.replace(/\D/g, '');
  const mobileReady = isValidIndianMobile(mobileDigits);
  const categoryNotes = CATEGORY_ESTIMATE_NOTES[activeTab] ?? CATEGORY_ESTIMATE_NOTES.car;

  const liveScopeLabel = useMemo(() => {
    if (activeTab === 'health') return `${members.length} ${members.length === 1 ? 'member' : 'members'} (${members.join(', ')})`;
    if (activeTab === 'life') return `₹${lifeCoverLakhs} Lakh · Age ${lifeAge} · ${lifeTobacco ? 'Tobacco: Yes' : 'Tobacco: No'}`;
    if (activeTab === 'travel') return `${destination} · ${tripDays} ${tripDays === 1 ? 'day' : 'days'}`;
    if (activeTab === 'home') return `₹${homeValueLakhs} Lakh cover${city.trim() ? ` · ${city.trim()}` : ''}`;
    if (activeTab === 'business') return `${businessType} · ₹${businessTurnoverLakhs}L turnover`;
    if (isRenewal) return policyNo.trim() ? policyNo.trim().toUpperCase() : 'Awaiting policy or plate';
    if (isNewVehicle) return 'Brand New Vehicle';
    if (parsedPlate) return `${parsedPlate.formatted} · RTO ${parsedPlate.rtoCode}`;
    return vehicleReg.trim() ? vehicleReg.trim().toUpperCase() : 'Plate pending';
  }, [
    activeTab,
    businessTurnoverLakhs,
    businessType,
    city,
    destination,
    homeValueLakhs,
    isNewVehicle,
    isRenewal,
    lifeAge,
    lifeCoverLakhs,
    lifeTobacco,
    members,
    parsedPlate,
    policyNo,
    tripDays,
    vehicleReg,
  ]);

  return (
    <BentoCard padding="none" className="overflow-hidden border-border shadow-[var(--shadow-card)]">
      {/* Unified Studio Chrome Header with Category Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-surface-secondary/65 px-5 py-4 sm:px-7 dark:bg-[#041910]">
        {isRenewal ? (
          <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-heading">
              <RefreshCw className="h-4 w-4 text-brand-deep" aria-hidden="true" />
              Renewal request
            </p>
            <button
              type="button"
              onClick={() => handleTabChange('car')}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-bold text-heading transition-colors hover:border-primary"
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
            variant="pills"
            className="max-w-full"
          />
        )}

        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] font-bold text-body">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          Indicative estimate
        </span>
      </div>

      {/* Two-Column Workbench Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.42fr)_minmax(0,0.88fr)]">
        {/* Left Interactive Input Workspace */}
        <div className="p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-brand-deep qc-slashed-zero">
                {copy.quoteStudio} · {currentTabMeta.label}
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold text-heading sm:text-2xl">
                {isRenewal
                  ? 'Renew an existing policy'
                  : `Get an indicative ${currentTabMeta.label.toLowerCase()} premium`}
              </h3>
              <p className="mt-1 text-sm text-body">{categoryNotes.subtitle}</p>
            </div>
          </div>

          {savedDraft && (
            <Alert tone="info" title="Saved quote draft found" className="mb-6">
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

          <div
            id={isRenewal ? 'quote-tab-panel-renewals' : `quote-tab-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={isRenewal ? undefined : `quote-tab-${activeTab}`}
            aria-label={isRenewal ? 'Policy renewal form' : undefined}
            tabIndex={0}
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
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

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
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
              </div>

              {/* Proportional Action Bar (No Stretched Edge-to-Edge Button) */}
              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                  <OutlineButton size="sm" leftIcon={<Save className="h-4 w-4" />} onClick={saveDraft}>
                    Save draft
                  </OutlineButton>
                  <OutlineButton size="sm" onClick={onOpenLogin}>
                    Sign in to manage policies
                  </OutlineButton>
                </div>
                <PrimaryButton type="submit" size="lg" className="sm:w-auto w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {copy.viewPrices}
                </PrimaryButton>
              </div>

              <p role="status" aria-live="polite" className="text-xs font-semibold text-success-text empty:hidden">
                {savedAtLabel
                  ? `Draft saved on this device at ${savedAtLabel}. It stays in this browser until you clear it.`
                  : ''}
              </p>
            </form>
          </div>
        </div>

        {/* Right Workspace — Live Estimate Summary Sidebar */}
        <aside
          aria-label="Live estimate summary"
          className="flex flex-col justify-between gap-6 border-t border-border bg-surface-secondary/55 p-5 sm:p-8 lg:border-l lg:border-t-0 dark:bg-[#041910]/85"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-brand-deep">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Live Estimate Summary
              </span>
              <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-muted qc-slashed-zero">
                Step 01 / 02
              </span>
            </div>

            <dl className="space-y-3 rounded-2xl border border-border bg-surface p-4 text-xs shadow-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Category</dt>
                <dd className="font-display font-bold text-heading">{currentTabMeta.label}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-border/70 pt-2.5">
                <dt className="shrink-0 text-muted">
                  {activeTab === 'health' ? 'Covered members' : 'Configured scope'}
                </dt>
                <dd className="text-right font-semibold text-heading">{liveScopeLabel}</dd>
              </div>
              {activeTab === 'health' && (
                <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-2.5">
                  <dt className="text-muted">PIN tier input</dt>
                  <dd className="font-mono font-semibold text-body qc-slashed-zero">
                    {pincode.length === 6 ? `${pincode} (Set)` : 'Optional'}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-2.5">
                <dt className="text-muted">Contact number</dt>
                <dd className={`font-semibold ${mobileReady ? 'text-success-text' : 'text-muted'}`}>
                  {mobileReady ? `+91 ${mobileDigits}` : '10 digits required'}
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                What your breakdown includes
              </p>
              <ul className="space-y-2.5 text-xs leading-relaxed text-body">
                {categoryNotes.scopePoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep dark:text-primary" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-border/80 pt-4 text-xs leading-relaxed text-muted">
            Quotes are indicative estimates calculated locally. They are not binding insurer offers.
          </div>
        </aside>
      </div>
    </BentoCard>
  );
}
