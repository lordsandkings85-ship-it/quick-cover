import { useState, useMemo } from 'react';
import {
  Calculator,
  FileText,
  Users,
  TrendingUp,
  ArrowRight,
  BadgeCheck,
  Shield,
  ChevronDown,
  ShieldAlert,
  QrCode,
  Star,
  Landmark,
  CheckCircle2,
} from 'lucide-react';
import {
  TRANSPARENCY_REPORTS,
  CALCULATOR_DIRECTORY,
  FOOTER_GUIDE_GROUPS,
  InteractiveCalcId,
  TransparencyReport,
} from '../data/insuranceData';

interface ToolsAndFooterProps {
  onOpenReport: (report: TransparencyReport) => void;
}

export function ToolsAndFooter({ onOpenReport }: ToolsAndFooterProps) {
  const [calcTab, setCalcTab] = useState<InteractiveCalcId>('emi');
  const [showAllDirectory, setShowAllDirectory] = useState(true);
  const [disclaimersOpen, setDisclaimersOpen] = useState(false);
  const [openGuideIdx, setOpenGuideIdx] = useState<number | null>(0);

  // EMI state
  const [loanAmount, setLoanAmount] = useState(800000);
  const [interestRate, setInterestRate] = useState(9.2);
  const [tenureYears, setTenureYears] = useState(5);

  // Term state
  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [age, setAge] = useState(30);
  const [existingCover, setExistingCover] = useState(1000000);

  // 80D state
  const [selfPremium, setSelfPremium] = useState(18000);
  const [parentPremium, setParentPremium] = useState(32000);
  const [seniorParent, setSeniorParent] = useState(true);

  // Income Tax state
  const [grossIncome, setGrossIncome] = useState(1500000);

  // SIP state
  const [sipMonthly, setSipMonthly] = useState(10000);
  const [sipReturn, setSipReturn] = useState(12);
  const [sipYears, setSipYears] = useState(10);

  // FD state
  const [fdPrincipal, setFdPrincipal] = useState(200000);
  const [fdRate, setFdRate] = useState(7.2);
  const [fdYears, setFdYears] = useState(5);

  // BMI state
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(70);

  const emiResult = useMemo(() => {
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;
    const emi = r === 0 ? loanAmount / n : (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayable = emi * n;
    return {
      emi: Math.round(emi),
      totalPayable: Math.round(totalPayable),
      totalInterest: Math.round(totalPayable - loanAmount),
    };
  }, [loanAmount, interestRate, tenureYears]);

  const termResult = useMemo(() => {
    const multiplier = age < 35 ? 15 : age < 45 ? 12 : 10;
    const recommended = Math.max(0, annualIncome * multiplier - existingCover);
    const estMonthly = Math.round((recommended / 10000000) * (age < 35 ? 690 : age < 45 ? 1150 : 1950));
    return { recommended, estMonthly };
  }, [annualIncome, age, existingCover]);

  const ded80D = useMemo(() => {
    const eligible = Math.min(selfPremium, 25000) + Math.min(parentPremium, seniorParent ? 50000 : 25000);
    return { eligible, estTaxSaved: Math.round(eligible * 0.3) };
  }, [selfPremium, parentPremium, seniorParent]);

  const incomeTaxEst = useMemo(() => {
    const taxable = Math.max(0, grossIncome - 75000);
    let tax = 0;
    if (taxable > 400000) tax += Math.min(taxable - 400000, 400000) * 0.05;
    if (taxable > 800000) tax += Math.min(taxable - 800000, 400000) * 0.1;
    if (taxable > 1200000) tax += Math.min(taxable - 1200000, 400000) * 0.15;
    if (taxable > 1600000) tax += Math.min(taxable - 1600000, 400000) * 0.2;
    if (taxable > 2000000) tax += (taxable - 2000000) * 0.3;
    return { taxable, tax: Math.round(tax) };
  }, [grossIncome]);

  const sipResult = useMemo(() => {
    const r = sipReturn / 12 / 100;
    const n = sipYears * 12;
    const invested = sipMonthly * n;
    const value = r === 0 ? invested : sipMonthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    return {
      invested: Math.round(invested),
      value: Math.round(value),
      gain: Math.round(value - invested),
    };
  }, [sipMonthly, sipReturn, sipYears]);

  const fdResult = useMemo(() => {
    const maturity = fdPrincipal * Math.pow(1 + fdRate / 400, fdYears * 4);
    return {
      maturity: Math.round(maturity),
      interest: Math.round(maturity - fdPrincipal),
    };
  }, [fdPrincipal, fdRate, fdYears]);

  const bmiResult = useMemo(() => {
    const h = heightCm / 100;
    const bmi = Number((weightKg / (h * h)).toFixed(1));
    const category =
      bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal Weight' : bmi < 30 ? 'Overweight' : 'Obese';
    return { bmi, category };
  }, [heightCm, weightKg]);

  const fmtINR = (n: number) => '₹' + n.toLocaleString('en-IN');

  const jumpToCalc = (target?: InteractiveCalcId) => {
    if (target) {
      setCalcTab(target);
      document.getElementById('calc-workbench')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const visibleDirectory = showAllDirectory ? CALCULATOR_DIRECTORY : CALCULATOR_DIRECTORY.slice(0, 3);

  return (
    <>
      {/* Transparency Reports (All 8: #14 down to #7) */}
      <section id="transparency" className="py-14 sm:py-20 bg-[#f7f8fa] border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
                Our Transparency Reports
              </h2>
              <p className="mt-2 text-sm text-[#5f6368]">
                Reports #7 through #14 — click any report to inspect settlement metrics and highlights.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenReport(TRANSPARENCY_REPORTS[0])}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-[#1a1a1a] bg-[#ffbb00] hover:bg-[#e5a800] px-4 py-2 rounded-full cursor-pointer transition-colors"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              Read Latest Report #14
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRANSPARENCY_REPORTS.map((r) => (
              <button
                key={r.num}
                type="button"
                onClick={() => onOpenReport(r)}
                className="text-left rounded-2xl bg-white border border-gray-200 hover:border-[#ffbb00] p-5 flex flex-col justify-between cursor-pointer transition-all hover:shadow-sm group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-display font-extrabold text-sm text-[#1a1a1a]">
                      Transparency Report {r.num}
                    </span>
                    <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                      {r.quarter}
                    </span>
                  </div>
                  <p className="text-xs text-[#444444] leading-relaxed">{r.highlight}</p>
                </div>
                <span className="mt-4 text-xs font-bold text-[#b47b00] inline-flex items-center gap-1">
                  Open Summary
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Become a POSP Partner */}
      <section id="posp" className="py-14 sm:py-16 bg-[#1a1a1a] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold">
              Become a POSP Partner Today
            </h2>
            <p className="mt-2 text-sm text-gray-300">
              Start advising customers with a user-friendly agent portal and instant digital policy issuance.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <Users className="w-5 h-5 text-[#ffbb00] mb-2" aria-hidden="true" />
                <p className="font-display font-bold text-lg">80,000+</p>
                <p className="text-xs text-gray-400">Active Partners</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <TrendingUp className="w-5 h-5 text-[#ffbb00] mb-2" aria-hidden="true" />
                <p className="font-display font-bold text-lg">₹5,900 Cr+</p>
                <p className="text-xs text-gray-400">Partner Earnings</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <BadgeCheck className="w-5 h-5 text-[#ffbb00] mb-2" aria-hidden="true" />
                <p className="font-display font-bold text-lg">100%</p>
                <p className="text-xs text-gray-400">Digital Agent Portal</p>
              </div>
            </div>
          </div>

          <a
            href="#quote"
            className="shrink-0 h-12 px-7 rounded-full bg-[#ffbb00] hover:bg-[#e5a800] text-[#1a1a1a] font-bold text-sm inline-flex items-center gap-2 transition-colors"
          >
            <span>Become Agent Today</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Complete Tools & Calculators Section */}
      <section id="calculators" className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#b47b00] mb-2">
              <Calculator className="w-4 h-4" aria-hidden="true" />
              Interactive Planners &amp; Directory
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
              Tools &amp; Calculators to Simplify Your Life!
            </h2>
          </div>

          {/* Interactive Workbench */}
          <div id="calc-workbench" className="max-w-5xl mx-auto rounded-3xl border border-gray-200 shadow-sm overflow-hidden mb-12">
            <div role="tablist" aria-label="Calculators" className="flex overflow-x-auto no-scrollbar border-b border-gray-200 bg-gray-50 p-2 gap-1.5">
              {[
                { id: 'emi' as InteractiveCalcId, label: 'Loan EMI' },
                { id: 'term' as InteractiveCalcId, label: 'Term Cover' },
                { id: 'tax80d' as InteractiveCalcId, label: '80D Deduction' },
                { id: 'income' as InteractiveCalcId, label: 'Income Tax' },
                { id: 'sip' as InteractiveCalcId, label: 'SIP Return' },
                { id: 'fd' as InteractiveCalcId, label: 'FD Maturity' },
                { id: 'bmi' as InteractiveCalcId, label: 'BMI Check' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={calcTab === t.id}
                  onClick={() => setCalcTab(t.id)}
                  className={`shrink-0 h-10 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    calcTab === t.id
                      ? 'bg-[#ffbb00] text-[#1a1a1a] shadow-2xs'
                      : 'text-gray-600 hover:bg-gray-200/70'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-5">
                {calcTab === 'emi' && (
                  <>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="loan-amt">Loan Amount</label>
                        <span>{fmtINR(loanAmount)}</span>
                      </div>
                      <input id="loan-amt" type="range" min={100000} max={5000000} step={50000} value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="int-rate">Interest Rate (p.a.)</label>
                        <span>{interestRate}%</span>
                      </div>
                      <input id="int-rate" type="range" min={6} max={18} step={0.1} value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="tenure">Tenure (Years)</label>
                        <span>{tenureYears} yrs</span>
                      </div>
                      <input id="tenure" type="range" min={1} max={10} value={tenureYears} onChange={(e) => setTenureYears(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                  </>
                )}

                {calcTab === 'term' && (
                  <>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="term-income">Annual Income</label>
                        <span>{fmtINR(annualIncome)}</span>
                      </div>
                      <input id="term-income" type="range" min={300000} max={10000000} step={100000} value={annualIncome} onChange={(e) => setAnnualIncome(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="term-age">Current Age</label>
                        <span>{age} yrs</span>
                      </div>
                      <input id="term-age" type="range" min={18} max={60} value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="term-existing">Existing Life Cover</label>
                        <span>{fmtINR(existingCover)}</span>
                      </div>
                      <input id="term-existing" type="range" min={0} max={20000000} step={500000} value={existingCover} onChange={(e) => setExistingCover(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                  </>
                )}

                {calcTab === 'tax80d' && (
                  <>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="d-self">Self &amp; Family Premium</label>
                        <span>{fmtINR(selfPremium)}</span>
                      </div>
                      <input id="d-self" type="range" min={0} max={50000} step={1000} value={selfPremium} onChange={(e) => setSelfPremium(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="d-parent">Parents Premium</label>
                        <span>{fmtINR(parentPremium)}</span>
                      </div>
                      <input id="d-parent" type="range" min={0} max={75000} step={1000} value={parentPremium} onChange={(e) => setParentPremium(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1a1a1a] cursor-pointer">
                      <input type="checkbox" checked={seniorParent} onChange={(e) => setSeniorParent(e.target.checked)} className="w-4 h-4 accent-[#1a1a1a]" />
                      Parents are senior citizens (60+ yrs — cap ₹50,000)
                    </label>
                  </>
                )}

                {calcTab === 'income' && (
                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-1.5">
                      <label htmlFor="gross-inc">Gross Annual Income</label>
                      <span>{fmtINR(grossIncome)}</span>
                    </div>
                    <input id="gross-inc" type="range" min={400000} max={5000000} step={50000} value={grossIncome} onChange={(e) => setGrossIncome(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    <p className="mt-2 text-xs text-gray-500">Illustrative simplified slab estimate after ₹75,000 standard deduction.</p>
                  </div>
                )}

                {calcTab === 'sip' && (
                  <>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="sip-amt">Monthly SIP</label>
                        <span>{fmtINR(sipMonthly)}</span>
                      </div>
                      <input id="sip-amt" type="range" min={500} max={100000} step={500} value={sipMonthly} onChange={(e) => setSipMonthly(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="sip-ret">Expected Return (p.a.)</label>
                        <span>{sipReturn}%</span>
                      </div>
                      <input id="sip-ret" type="range" min={4} max={20} step={0.5} value={sipReturn} onChange={(e) => setSipReturn(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="sip-yrs">Duration (Years)</label>
                        <span>{sipYears} yrs</span>
                      </div>
                      <input id="sip-yrs" type="range" min={1} max={35} value={sipYears} onChange={(e) => setSipYears(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                  </>
                )}

                {calcTab === 'fd' && (
                  <>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="fd-prin">Deposit Amount</label>
                        <span>{fmtINR(fdPrincipal)}</span>
                      </div>
                      <input id="fd-prin" type="range" min={10000} max={5000000} step={10000} value={fdPrincipal} onChange={(e) => setFdPrincipal(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="fd-rate">Interest Rate (p.a.)</label>
                        <span>{fdRate}%</span>
                      </div>
                      <input id="fd-rate" type="range" min={3} max={10} step={0.1} value={fdRate} onChange={(e) => setFdRate(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="fd-yrs">Tenure (Years)</label>
                        <span>{fdYears} yrs</span>
                      </div>
                      <input id="fd-yrs" type="range" min={1} max={15} value={fdYears} onChange={(e) => setFdYears(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                  </>
                )}

                {calcTab === 'bmi' && (
                  <>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="bmi-h">Height (cm)</label>
                        <span>{heightCm} cm</span>
                      </div>
                      <input id="bmi-h" type="range" min={120} max={220} value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <label htmlFor="bmi-w">Weight (kg)</label>
                        <span>{weightKg} kg</span>
                      </div>
                      <input id="bmi-w" type="range" min={30} max={160} value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full accent-[#ffbb00] cursor-pointer" />
                    </div>
                  </>
                )}
              </div>

              <div className="md:col-span-5 rounded-2xl bg-[#fffbe5] border border-[#ffbb00]/60 p-6 space-y-3">
                {calcTab === 'emi' && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#5c3d00]">Monthly EMI</p>
                    <p className="font-display text-3xl font-extrabold text-[#1a1a1a]">{fmtINR(emiResult.emi)}</p>
                    <div className="pt-3 border-t border-[#ffbb00]/40 text-xs space-y-1.5 text-[#444444]">
                      <div className="flex justify-between"><span>Principal</span><strong className="text-[#1a1a1a]">{fmtINR(loanAmount)}</strong></div>
                      <div className="flex justify-between"><span>Total Interest</span><strong className="text-[#1a1a1a]">{fmtINR(emiResult.totalInterest)}</strong></div>
                      <div className="flex justify-between"><span>Total Payable</span><strong className="text-[#1a1a1a]">{fmtINR(emiResult.totalPayable)}</strong></div>
                    </div>
                  </>
                )}
                {calcTab === 'term' && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#5c3d00]">Recommended Cover</p>
                    <p className="font-display text-3xl font-extrabold text-[#1a1a1a]">{fmtINR(termResult.recommended)}</p>
                    <p className="pt-3 border-t border-[#ffbb00]/40 text-xs text-[#444444]">Indicative premium: <strong className="text-[#1a1a1a]">{fmtINR(termResult.estMonthly)}/mo</strong></p>
                  </>
                )}
                {calcTab === 'tax80d' && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#5c3d00]">Eligible 80D Deduction</p>
                    <p className="font-display text-3xl font-extrabold text-[#1a1a1a]">{fmtINR(ded80D.eligible)}</p>
                    <p className="pt-3 border-t border-[#ffbb00]/40 text-xs text-[#444444]">Est. tax saved (30% slab): <strong className="text-[#1a1a1a]">{fmtINR(ded80D.estTaxSaved)}</strong></p>
                  </>
                )}
                {calcTab === 'income' && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#5c3d00]">Estimated Annual Tax</p>
                    <p className="font-display text-3xl font-extrabold text-[#1a1a1a]">{fmtINR(incomeTaxEst.tax)}</p>
                    <p className="pt-3 border-t border-[#ffbb00]/40 text-xs text-[#444444]">Taxable Income: <strong className="text-[#1a1a1a]">{fmtINR(incomeTaxEst.taxable)}</strong></p>
                  </>
                )}
                {calcTab === 'sip' && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#5c3d00]">Projected Value</p>
                    <p className="font-display text-3xl font-extrabold text-[#1a1a1a]">{fmtINR(sipResult.value)}</p>
                    <div className="pt-3 border-t border-[#ffbb00]/40 text-xs space-y-1.5 text-[#444444]">
                      <div className="flex justify-between"><span>Invested</span><strong className="text-[#1a1a1a]">{fmtINR(sipResult.invested)}</strong></div>
                      <div className="flex justify-between"><span>Est. Returns</span><strong className="text-[#1a1a1a]">{fmtINR(sipResult.gain)}</strong></div>
                    </div>
                  </>
                )}
                {calcTab === 'fd' && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#5c3d00]">Maturity Amount</p>
                    <p className="font-display text-3xl font-extrabold text-[#1a1a1a]">{fmtINR(fdResult.maturity)}</p>
                    <p className="pt-3 border-t border-[#ffbb00]/40 text-xs text-[#444444]">Total Interest (quarterly): <strong className="text-[#1a1a1a]">{fmtINR(fdResult.interest)}</strong></p>
                  </>
                )}
                {calcTab === 'bmi' && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#5c3d00]">Body Mass Index</p>
                    <p className="font-display text-3xl font-extrabold text-[#1a1a1a]">{bmiResult.bmi}</p>
                    <p className="pt-3 border-t border-[#ffbb00]/40 text-xs text-[#444444]">Category: <strong className="text-[#1a1a1a]">{bmiResult.category}</strong></p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Complete 7-Category Calculator & Productivity Tool Directory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {visibleDirectory.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-gray-200 bg-[#f7f8fa] p-5 flex flex-col"
              >
                <div className="flex items-center gap-2.5 pb-3 mb-3 border-b border-gray-200">
                  <span className="w-8 h-8 rounded-lg bg-[#fff1cc] text-[#1a1a1a] flex items-center justify-center">
                    <Calculator className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display font-bold text-sm text-[#1a1a1a]">{group.title}</h3>
                </div>
                <ul className="space-y-1.5 flex-1">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => jumpToCalc(item.calcTarget)}
                        className="w-full text-left flex items-center justify-between gap-2 text-xs font-medium text-[#333333] hover:text-[#b47b00] py-1 cursor-pointer transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setShowAllDirectory((v) => !v)}
              className="h-10 px-5 rounded-full border border-gray-300 hover:border-[#ffbb00] text-xs font-bold text-[#1a1a1a] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{showAllDirectory ? 'Collapse Calculator Directory' : 'View All Calculators'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Simplification of KYC (CKYC) Updation Process */}
      <section id="kyc" className="py-14 sm:py-20 bg-[#f7f8fa] border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#b47b00] mb-2">
              <Landmark className="w-4 h-4" aria-hidden="true" />
              Regulatory &amp; Onboarding
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1a1a]">
              Simplification of KYC Updation Process for Customers
            </h2>
            <p className="mt-2 text-sm text-[#5f6368]">
              Centralised Know Your Customer (CKYC) is managed by CERSAI (Central Registry of Securitisation Asset Reconstruction and Security Interest). Fetch your CKYC card via{' '}
              <span className="font-semibold text-[#1a1a1a]">ckycindia.in/kyc/getkyccard</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <div className="rounded-2xl bg-white border border-gray-200 p-6">
              <h3 className="font-display font-bold text-base text-[#1a1a1a] mb-3">Benefits of CKYC</h3>
              <ul className="space-y-2 text-xs text-[#444444]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Once created, your CKYC Number works across regulated financial products.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Fast, secure, paperless onboarding across financial institutions.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-white border border-gray-200 p-6">
              <h3 className="font-display font-bold text-base text-[#1a1a1a] mb-3">How to get CKYC?</h3>
              <ul className="space-y-2 text-xs text-[#444444]">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#b47b00]">1.</span>
                  <span>Submit KYC form and ID documents to your financial service provider.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#b47b00]">2.</span>
                  <span>Details are securely verified and stored with CERSAI.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#b47b00]">3.</span>
                  <span>Receive a unique 14-digit CKYC identification number.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-white border border-gray-200 p-6">
              <h3 className="font-display font-bold text-base text-[#1a1a1a] mb-3">Where it is used?</h3>
              <p className="text-xs text-[#444444] leading-relaxed">
                Accepted across banks, insurers, mutual funds, and regulated financial institutions for streamlined identity verification.
              </p>
            </div>
          </div>

          {/* Bima Bharosa / Security Callout */}
          <div className="rounded-2xl bg-[#fffbe5] border border-[#ffbb00]/60 p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-[#b47b00] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-display font-bold text-sm text-[#1a1a1a]">
                  Bima Bharosa (Earlier Known As IGMS)
                </p>
                <p className="text-xs text-[#5c3d00] mt-0.5">
                  &ldquo;The best step you can take to protect personal information is to share details only when required.&rdquo; All transactions should occur through authorized channels only.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-white border border-[#ffbb00] text-[#1a1a1a] shrink-0">
              bimabharosa.irdai.gov.in
            </span>
          </div>

          {/* Expandable Disclaimers Accordion */}
          <div className="rounded-2xl bg-white border border-gray-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setDisclaimersOpen((v) => !v)}
              aria-expanded={disclaimersOpen}
              className="w-full px-5 py-4 flex items-center justify-between text-sm font-bold text-[#1a1a1a] cursor-pointer hover:bg-gray-50"
            >
              <span>Disclaimers &amp; Regulatory Disclosures</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${disclaimersOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {disclaimersOpen && (
              <ul className="px-6 pb-5 pt-1 space-y-2 text-xs text-[#5f6368] list-disc">
                <li>Servicing, claims processing, and grievance redressal follow IRDAI (Insurance Products) Regulations, 2024 and Protection of Policyholders&apos; Interests Regulations, 2024.</li>
                <li>Partner count includes Individual Agents, POSPs, Corporate Agents, Brokers, Web Aggregators, MISPs, IMFs, and CSCs (illustrative reference benchmark from captured layout).</li>
                <li>Beware of spurious phone calls and fictitious/fraudulent offers — regulators do not sell insurance policies or announce bonuses directly.</li>
                <li>Claim Settlement Ratio = (Claims paid + Claims Closed) / (Claims O/S at Start + Claims Reported − Claims O/S at End).</li>
                <li>This web application is a local UI prototype inspired by the REA-captured layout and does not issue live policies or process real transactions.</li>
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Pre-Footer App Download Banner */}
      <section className="py-10 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg sm:text-xl font-extrabold text-[#1a1a1a]">
              Renew &amp; Download Policy, Check Challan, Credit Score, PUC &amp; more
            </p>
            <p className="text-sm text-[#5f6368] mt-1">
              Anytime, Anywhere on the QuickCover App!
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#fffbe5] border border-[#ffbb00]/60 text-[#1a1a1a]">
                <Star className="w-3.5 h-3.5 fill-[#ffbb00] text-[#ffbb00]" aria-hidden="true" />
                4.8 Play Store (1.3L+ Reviews)
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#fffbe5] border border-[#ffbb00]/60 text-[#1a1a1a]">
                <Star className="w-3.5 h-3.5 fill-[#ffbb00] text-[#ffbb00]" aria-hidden="true" />
                4.2 App Store (27K+ Reviews)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right text-[11px] text-gray-500 hidden sm:block">
              <p className="font-semibold text-[#1a1a1a]">Last updated: 24-12-2026</p>
              <p>QuickCover Prototype Team</p>
            </div>
            <div className="w-20 h-20 rounded-xl bg-gray-100 border border-dashed border-gray-300 flex flex-col items-center justify-center">
              <QrCode className="w-10 h-10 text-[#1a1a1a]" aria-hidden="true" />
              <span className="text-[9px] font-bold mt-0.5">Scan App</span>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Footer with 8 Expandable Guide Accordions */}
      <footer id="footer" className="bg-[#111111] text-gray-300 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Top Columns */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-gray-800">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#ffbb00] text-[#1a1a1a] font-extrabold">
                  Q
                </span>
                <span className="font-display font-extrabold text-lg text-white">
                  quick<span className="text-[#ffbb00]">cover</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-gray-400 mt-3">
                <a href="#quote" className="hover:text-[#ffbb00]">About</a>
                <a href="#claims" className="hover:text-[#ffbb00]">Contact</a>
                <a href="#posp" className="hover:text-[#ffbb00]">Career</a>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {['FB', 'X', 'IN', 'YT', 'IG'].map((s) => (
                  <span key={s} className="w-7 h-7 rounded-full bg-white/10 text-[10px] font-bold flex items-center justify-center text-gray-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Products</h3>
              <ul className="space-y-2 text-xs">
                <li><a href="#protect" className="hover:text-[#ffbb00]">Car Insurance</a></li>
                <li><a href="#protect" className="hover:text-[#ffbb00]">Bike Insurance</a></li>
                <li><a href="#protect" className="hover:text-[#ffbb00]">Commercial Vehicle Insurance</a></li>
                <li><a href="#protect" className="hover:text-[#ffbb00]">Health Insurance</a></li>
                <li><a href="#protect" className="hover:text-[#ffbb00]">Travel Insurance</a></li>
                <li><a href="#protect" className="hover:text-[#ffbb00]">Home Insurance</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Resources</h3>
              <ul className="space-y-2 text-xs">
                <li><a href="#features" className="hover:text-[#ffbb00]">Cancel E-Mandate</a></li>
                <li><a href="#protect" className="hover:text-[#ffbb00]">List of Products</a></li>
                <li><a href="#kyc" className="hover:text-[#ffbb00]">CKYC Awareness</a></li>
                <li><a href="#news" className="hover:text-[#ffbb00]">Press Mentions</a></li>
                <li><a href="#claims" className="hover:text-[#ffbb00]">Become a Partner Hospital</a></li>
                <li><a href="#posp" className="hover:text-[#ffbb00]">Corporate &amp; Individual Agents</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Important Links</h3>
              <ul className="space-y-2 text-xs">
                <li><a href="#transparency" className="hover:text-[#ffbb00]">Board of Directors</a></li>
                <li><a href="#transparency" className="hover:text-[#ffbb00]">Public Disclosures</a></li>
                <li><a href="#kyc" className="hover:text-[#ffbb00]">Download Documents</a></li>
                <li><a href="#calculators" className="hover:text-[#ffbb00]">EMI &amp; Tax Calculators</a></li>
              </ul>
            </div>
          </div>

          {/* 8 Expandable Guide Accordions matching captured footer */}
          <div className="py-6 border-b border-gray-800 space-y-2">
            {FOOTER_GUIDE_GROUPS.map((group, idx) => {
              const isOpen = openGuideIdx === idx;
              return (
                <div key={group.title} className="rounded-xl bg-white/[0.03] border border-gray-800 overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenGuideIdx(isOpen ? null : idx)}
                    className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-gray-200 hover:text-[#ffbb00] cursor-pointer"
                  >
                    <span>{group.title}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-gray-400">
                      {group.links.map((label) => (
                        <a key={label} href="#protect" className="hover:text-[#ffbb00] transition-colors">
                          {label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Compliance Links */}
          <div className="pt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-gray-400 pb-4">
            {['Downloads', 'Do Not Disturb (DND)', 'Public Disclosures', 'Investor Relations', 'Stewardship Policy', 'Regulatory Info', 'Privacy Policy'].map((item) => (
              <a key={item} href="#kyc" className="hover:text-[#ffbb00]">
                {item}
              </a>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-gray-500">
            <p className="inline-flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#ffbb00] shrink-0" aria-hidden="true" />
              UI Prototype — Demo pricing, sample stats &amp; simulated tools only. Not an official insurer or live policy portal.
            </p>
            <p>© 2026 QuickCover Insurance Demo</p>
          </div>
        </div>
      </footer>
    </>
  );
}
