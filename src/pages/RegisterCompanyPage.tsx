import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FluidProgressBar } from '../components/FluidProgressBar';
import {
  COUNTRIES,
  INDUSTRIES,
  PHONE_CODES,
  VALID_PROMO_CODE,
} from '../data/constants';
import { CompanySuffix, EntityType, MemberShare, PlanId, USState } from '../types';
import { formatCurrency } from '../lib/utils';

const STEPS = [
  { num: 1, title: 'Personal Info' },
  { num: 2, title: 'Company Type' },
  { num: 3, title: 'Details & State' },
  { num: 4, title: 'Plan Selection' },
  { num: 5, title: 'Confirm & Pay' },
];

export const RegisterCompanyPage: React.FC = () => {
  const { wizardDraft, updateWizardDraft, submitCompanyApplication, pushToast, platformSettings } = useApp();
  const [promoInput, setPromoInput] = useState(wizardDraft.promoCode || '');
  const [promoError, setPromoError] = useState('');
  const [cardName, setCardName] = useState(wizardDraft.fullName || '');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08 / 29');
  const [cardCvc, setCardCvc] = useState('424');
  const [submitting, setSubmitting] = useState(false);

  const availableStates = platformSettings.states.filter((s) => s.enabled);
  const availablePlans = platformSettings.plans.filter((p) => p.enabled);
  const raFee = platformSettings.registeredAgentFee;

  const selectedState = availableStates.find((s) => s.state === wizardDraft.state) || availableStates[0] || platformSettings.states[0];
  const selectedPlan = availablePlans.find((p) => p.id === wizardDraft.planId) || availablePlans[0] || platformSettings.plans[0];
  const discountAmount =
    wizardDraft.promoApplied && wizardDraft.promoCode.toUpperCase() === VALID_PROMO_CODE
      ? Math.round(selectedPlan.serviceFee * 0.2)
      : 0;
  const totalFee =
    selectedState.stateFee + raFee + selectedPlan.serviceFee - discountAmount;

  const ownershipSum = wizardDraft.members.reduce((sum, m) => sum + Number(m.ownership || 0), 0);

  const handleMemberCountChange = (count: number) => {
    const safeCount = Math.max(1, Math.min(10, count));
    const evenShare = Math.floor(100 / safeCount);
    const remainder = 100 - evenShare * safeCount;
    const nextMembers: MemberShare[] = Array.from({ length: safeCount }, (_, i) => {
      const existing = wizardDraft.members[i];
      return {
        name: existing?.name || (i === 0 ? wizardDraft.fullName : ''),
        email: existing?.email || (i === 0 ? wizardDraft.email : ''),
        ownership: evenShare + (i === 0 ? remainder : 0),
      };
    });
    updateWizardDraft({ memberCount: safeCount, members: nextMembers });
  };

  const handleMemberChange = (idx: number, patch: Partial<MemberShare>) => {
    const next = wizardDraft.members.map((m, i) => (i === idx ? { ...m, ...patch } : m));
    updateWizardDraft({ members: next });
  };

  const handleApplyPromo = () => {
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      updateWizardDraft({ promoCode: '', promoApplied: false });
      return;
    }
    if (code === VALID_PROMO_CODE) {
      updateWizardDraft({ promoCode: VALID_PROMO_CODE, promoApplied: true });
      pushToast('LAUNCH20 applied!', `Saved ${formatCurrency(Math.round(selectedPlan.serviceFee * 0.2))} off service fee.`);
    } else {
      updateWizardDraft({ promoApplied: false });
      setPromoError('Invalid promo code. Try LAUNCH20 for 20% off your service fee.');
    }
  };

  const validateStep = (step: number): string | null => {
    if (step === 1) {
      if (!wizardDraft.fullName.trim()) return 'Please enter your full legal name.';
      if (!wizardDraft.email.trim()) return 'Please enter your email address.';
      if (!wizardDraft.phone.trim()) return 'Please enter your phone number.';
      if (!wizardDraft.address.trim()) return 'Please enter your residential address.';
    }
    if (step === 3) {
      if (!wizardDraft.companyName.trim()) return 'Please enter your desired company name.';
      if (Math.round(ownershipSum) !== 100) {
        return `Member ownership percentages must equal 100% (currently ${ownershipSum}%).`;
      }
    }
    if (step === 5) {
      if (!wizardDraft.termsAccepted) return 'Please accept the Terms of Formation to continue.';
    }
    return null;
  };

  const goNext = () => {
    const err = validateStep(wizardDraft.step);
    if (err) {
      pushToast('Complete required fields', err, 'error');
      return;
    }
    if (wizardDraft.step < 5) {
      updateWizardDraft({ step: wizardDraft.step + 1 });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goBack = () => {
    if (wizardDraft.step > 1) {
      updateWizardDraft({ step: wizardDraft.step - 1 });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    const err = validateStep(5);
    if (err) {
      pushToast('Action required', err, 'error');
      return;
    }
    setSubmitting(true);
    try {
      await submitCompanyApplication();
    } catch (e) {
      pushToast('Submission failed', e instanceof Error ? e.message : 'Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEntitySelect = (entityType: EntityType) => {
    const defaultSuffix: CompanySuffix = entityType === 'LLC' ? 'LLC' : 'Inc.';
    updateWizardDraft({ entityType, suffix: defaultSuffix });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Ultra-Thin Fluid Droplet Progress Bar Stepper */}
      <div className="surface-card p-4 sm:px-7 sm:py-5">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <p className="text-[12px] font-medium text-[#7C7F8D] truncate">
            Step {wizardDraft.step} of {STEPS.length} · {STEPS[wizardDraft.step - 1].title}
          </p>
          <span className="text-[12px] font-semibold text-[#0B62C4] tabular-nums shrink-0">
            {Math.round(((wizardDraft.step - 1) / (STEPS.length - 1)) * 100)}% progress
          </span>
        </div>

        {/* Desktop bar with step labels */}
        <div className="hidden sm:block">
          <FluidProgressBar
            totalSteps={STEPS.length}
            currentIndex={wizardDraft.step - 1}
            completedAll={false}
            labels={STEPS.map((s) => s.title)}
            onPrev={goBack}
            onNext={goNext}
            canSelectStep={(idx) => idx + 1 <= wizardDraft.step}
            onSelectStep={(idx) => {
              if (idx + 1 <= wizardDraft.step) {
                updateWizardDraft({ step: idx + 1 });
              }
            }}
          />
        </div>

        {/* Mobile compact bar */}
        <div className="sm:hidden">
          <FluidProgressBar
            totalSteps={STEPS.length}
            currentIndex={wizardDraft.step - 1}
            completedAll={false}
            onPrev={goBack}
            onNext={goNext}
            canSelectStep={(idx) => idx + 1 <= wizardDraft.step}
            onSelectStep={(idx) => {
              if (idx + 1 <= wizardDraft.step) {
                updateWizardDraft({ step: idx + 1 });
              }
            }}
          />
        </div>
      </div>

      {/* Main Content + Sticky Fee Calculator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-start">
        <div className="xl:col-span-8 surface-card p-4 sm:p-8">
          {/* STEP 1: Personal Information */}
          {wizardDraft.step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[20px] font-semibold text-[#121117]">Personal Information</h2>
                <p className="text-[13.5px] text-neutral-500 mt-1">
                  Enter the primary founder details exactly as they appear on your government ID or passport.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Full legal name *
                  </label>
                  <input
                    type="text"
                    value={wizardDraft.fullName}
                    onChange={(e) => updateWizardDraft({ fullName: e.target.value })}
                    placeholder="Your full legal name"
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Email address *
                  </label>
                  <input
                    type="email"
                    value={wizardDraft.email}
                    onChange={(e) => updateWizardDraft({ email: e.target.value })}
                    placeholder="founder@company.com"
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Phone number *
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={wizardDraft.phoneCode}
                      onChange={(e) => updateWizardDraft({ phoneCode: e.target.value })}
                      className="w-24 h-11 px-2.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                    >
                      {PHONE_CODES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      value={wizardDraft.phone}
                      onChange={(e) => updateWizardDraft({ phone: e.target.value })}
                      placeholder="532 418 9012"
                      className="flex-1 h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Date of birth *
                  </label>
                  <input
                    type="date"
                    value={wizardDraft.dob}
                    onChange={(e) => updateWizardDraft({ dob: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Country of residence *
                  </label>
                  <select
                    value={wizardDraft.country}
                    onChange={(e) => updateWizardDraft({ country: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Residential address *
                  </label>
                  <input
                    type="text"
                    value={wizardDraft.address}
                    onChange={(e) => updateWizardDraft({ address: e.target.value })}
                    placeholder="Street, apartment, city, postal code"
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Company Type */}
          {wizardDraft.step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[20px] font-semibold text-[#121117]">Choose Your Company Type</h2>
                <p className="text-[13.5px] text-neutral-500 mt-1">
                  Compare legal structure, taxation, and investor readiness before choosing your state.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(
                  [
                    {
                      type: 'LLC' as EntityType,
                      title: 'Limited Liability Company (LLC)',
                      subtitle: 'Ideal for SaaS, e-commerce, agencies, and global solo/partner founders',
                      pros: [
                        'Pass-through taxation with minimal corporate formalities',
                        'Personal asset protection across all 50 states',
                        'Flexible profit distribution among members',
                        'Lowest annual maintenance cost (Wyoming $60/yr)',
                      ],
                    },
                    {
                      type: 'C-Corp' as EntityType,
                      title: 'C-Corporation (C-Corp)',
                      subtitle: 'Built for venture-backed startups raising institutional capital',
                      pros: [
                        'Issue preferred stock and employee equity options',
                        'Preferred structure by US angel investors & VCs',
                        'Unlimited domestic and international shareholders',
                        'Straightforward path to acquisition or IPO',
                      ],
                    },
                  ]
                ).map((item) => {
                  const selected = wizardDraft.entityType === item.type;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => handleEntitySelect(item.type)}
                      className={`text-left rounded-2xl p-6 transition-all cursor-pointer ring-1 flex flex-col justify-between ${
                        selected
                          ? 'ring-2 ring-[#5B21B6] bg-[#FAF8FF]'
                          : 'ring-1 ring-[#EFEFF4] bg-white hover:ring-[#D8D8E4]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-xl bg-[#121117] text-white flex items-center justify-center">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selected ? 'border-[#5B21B6] bg-[#5B21B6] text-white' : 'border-neutral-300'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3" />}
                          </span>
                        </div>
                        <h3 className="text-[16px] font-semibold text-[#121117]">{item.title}</h3>
                        <p className="text-[12.5px] text-neutral-500 mt-1 leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>

                      <ul className="mt-5 pt-4 border-t border-neutral-100 space-y-2.5 text-[13px] text-neutral-700">
                        {item.pros.map((pro) => (
                          <li key={pro} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Company Info & State Selector */}
          {wizardDraft.step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[20px] font-semibold text-[#121117]">Company Information & State</h2>
                <p className="text-[13.5px] text-neutral-500 mt-1">
                  Pick your legal name, ownership allocation, and formation jurisdiction.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-8">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Desired company name *
                  </label>
                  <input
                    type="text"
                    value={wizardDraft.companyName}
                    onChange={(e) => updateWizardDraft({ companyName: e.target.value })}
                    placeholder="e.g. Horizon Labs"
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Legal suffix
                  </label>
                  <select
                    value={wizardDraft.suffix}
                    onChange={(e) => updateWizardDraft({ suffix: e.target.value as CompanySuffix })}
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  >
                    {wizardDraft.entityType === 'LLC' ? (
                      <>
                        <option value="LLC">LLC</option>
                        <option value="L.L.C.">L.L.C.</option>
                      </>
                    ) : (
                      <>
                        <option value="Inc.">Inc.</option>
                        <option value="Corp.">Corp.</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="sm:col-span-6">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Alternative company name (backup)
                  </label>
                  <input
                    type="text"
                    value={wizardDraft.altName}
                    onChange={(e) => updateWizardDraft({ altName: e.target.value })}
                    placeholder="Backup if primary name is taken"
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  />
                </div>
                <div className="sm:col-span-6">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Industry / category
                  </label>
                  <select
                    value={wizardDraft.industry}
                    onChange={(e) => updateWizardDraft({ industry: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                  >
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-12">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Brief business description
                  </label>
                  <textarea
                    rows={2}
                    value={wizardDraft.description}
                    onChange={(e) => updateWizardDraft({ description: e.target.value })}
                    placeholder="Describe your main products, services, and target customers..."
                    className="w-full p-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6] resize-none"
                  />
                </div>
              </div>

              {/* US State Selector */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-2.5">
                  Select US formation state *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {availableStates.map((st) => {
                    const active = wizardDraft.state === st.state;
                    return (
                      <button
                        key={st.state}
                        type="button"
                        onClick={() => updateWizardDraft({ state: st.state as USState })}
                        className={`text-left p-4 rounded-2xl cursor-pointer transition-all ${
                          active
                            ? 'ring-2 ring-[#5B21B6] bg-[#FAF8FF]'
                            : 'ring-1 ring-[#EFEFF4] hover:ring-[#D8D8E4] bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-semibold text-[#121117]">{st.state}</span>
                          <span className="text-[13.5px] font-semibold text-[#5B21B6] tabular-nums">
                            {formatCurrency(st.stateFee)}
                          </span>
                        </div>
                        {st.highlight && (
                          <p className="text-[11px] font-semibold text-emerald-700 mt-1">
                            {st.highlight}
                          </p>
                        )}
                        <p className="text-[11.5px] text-neutral-500 mt-1.5 leading-snug">
                          {st.annualReportFee} · {st.processingDays}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shareholders / Members dynamic inputs */}
              <div className="pt-4 border-t border-[#F0F0F5]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-[14.5px] font-semibold text-[#121117]">
                      {wizardDraft.entityType === 'LLC' ? 'Members' : 'Shareholders'} & Ownership
                    </h3>
                    <p className="text-[12px] text-neutral-500">
                      Total allocation:{' '}
                      <span
                        className={`font-semibold tabular-nums ${
                          Math.round(ownershipSum) === 100 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {ownershipSum}%
                      </span>{' '}
                      (must equal 100%)
                    </p>
                  </div>
                  <select
                    value={wizardDraft.memberCount}
                    onChange={(e) => handleMemberCountChange(Number(e.target.value))}
                    className="h-9 px-3 rounded-xl surface-input text-xs font-semibold outline-none"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Member' : 'Members'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5">
                  {wizardDraft.members.map((m, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-2.5 items-center p-2.5 sm:p-0 rounded-xl bg-[#FAFAFC] sm:bg-transparent">
                      <input
                        type="text"
                        placeholder={`Member ${i + 1} full name`}
                        value={m.name}
                        onChange={(e) => handleMemberChange(i, { name: e.target.value })}
                        className="sm:col-span-5 h-10 px-3 rounded-xl surface-input text-[13px] outline-none focus:bg-white focus:border-[#5B21B6]"
                      />
                      <input
                        type="email"
                        placeholder="Email address"
                        value={m.email}
                        onChange={(e) => handleMemberChange(i, { email: e.target.value })}
                        className="sm:col-span-4 h-10 px-3 rounded-xl surface-input text-[13px] outline-none focus:bg-white focus:border-[#5B21B6]"
                      />
                      <div className="sm:col-span-3 relative">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={m.ownership}
                          onChange={(e) =>
                            handleMemberChange(i, { ownership: Number(e.target.value) })
                          }
                          className="w-full h-10 pl-3 pr-7 rounded-xl surface-input text-[13px] font-medium tabular-nums outline-none focus:bg-white focus:border-[#5B21B6]"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-neutral-400">
                          %
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Plan Selection */}
          {wizardDraft.step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[20px] font-semibold text-[#121117]">Select Your Formation Plan</h2>
                <p className="text-[13.5px] text-neutral-500 mt-1">
                  One-time Foundpier service fee. State filing & Registered Agent fees are itemized transparently.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
                {availablePlans.map((plan, idx) => {
                  const active = wizardDraft.planId === plan.id;
                  const meshClass =
                    idx === 0
                      ? 'pricing-mesh-coral'
                      : plan.recommended || idx === 1
                      ? 'pricing-mesh-mint'
                      : 'pricing-mesh-sky';
                  const isPremiumTier = !plan.recommended && idx >= 2;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => updateWizardDraft({ planId: plan.id as PlanId })}
                      className={`text-left rounded-[24px] p-2.5 bg-white flex flex-col cursor-pointer transition-all ${
                        active
                          ? 'ring-2 ring-[#121117] shadow-[0_20px_42px_-16px_rgba(18,17,23,0.22)] -translate-y-0.5'
                          : 'ring-1 ring-[#ECECF2] shadow-[0_6px_22px_-8px_rgba(18,17,23,0.08)] hover:ring-[#CFCFDA] hover:-translate-y-0.5'
                      }`}
                    >
                      {/* Pastel Mesh Header Box */}
                      <div className={`${meshClass} rounded-[18px] p-4 sm:p-5 flex flex-col`}>
                        <div className="flex items-center gap-2 min-h-[24px]">
                          <span className="text-[16px] font-medium text-[#121117]">
                            {plan.name}
                          </span>
                          {plan.recommended && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F97316] text-white text-[10.5px] font-semibold leading-tight shadow-sm">
                              Popular
                            </span>
                          )}
                          {isPremiumTier && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gradient-to-r from-[#F59E0B] to-[#FCD34D] text-white text-[10.5px] font-semibold leading-tight shadow-sm">
                              All-In
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline gap-1 mt-4">
                          <span className="text-[36px] sm:text-[40px] font-semibold tracking-[-0.03em] leading-none text-[#0F0E13] tabular-nums">
                            {formatCurrency(plan.serviceFee)}
                          </span>
                          <span className="text-[13px] font-normal text-[#3F3F46]/80">
                            /One-time
                          </span>
                        </div>

                        <p className="text-[12.5px] text-[#27272A]/85 leading-snug mt-3 min-h-[34px]">
                          {plan.tagline}
                        </p>

                        <div
                          className={`mt-4 h-10 sm:h-11 w-full rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                            active
                              ? 'bg-[#0C0B10] text-white shadow-[0_6px_16px_-4px_rgba(12,11,16,0.4)]'
                              : 'bg-[#0C0B10] text-white opacity-95 hover:opacity-100'
                          }`}
                        >
                          {active ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              Selected
                            </>
                          ) : (
                            `Choose ${plan.name}`
                          )}
                        </div>
                      </div>

                      {/* Features List */}
                      <div className="px-2.5 sm:px-3 pt-4 pb-3 flex-1 flex flex-col">
                        <ul className="space-y-2.5 text-[13px] text-[#27272A] mb-4">
                          {plan.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2.5">
                              <CheckCircle2
                                className="w-4 h-4 text-[#27272A] shrink-0 mt-0.5"
                                strokeWidth={1.7}
                              />
                              <span className="leading-snug">{feat}</span>
                            </li>
                          ))}
                        </ul>
                        {plan.turnaround && (
                          <p className="mt-auto pt-3 text-[11.5px] text-neutral-400 border-t border-[#F3F3F7]">
                            {plan.turnaround}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: Confirmation & Payment */}
          {wizardDraft.step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[20px] font-semibold text-[#121117]">Confirmation & Payment</h2>
                <p className="text-[13.5px] text-neutral-500 mt-1">
                  Review your entity details, apply promo code LAUNCH20, and submit your application.
                </p>
              </div>

              {/* Order Summary Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-[#F4F5F9] text-[13px]">
                <div>
                  <p className="text-neutral-400 text-[11.5px] font-medium">Legal Entity Name</p>
                  <p className="font-semibold text-[#121117] mt-0.5">
                    {wizardDraft.companyName || 'Untitled Company'} {wizardDraft.suffix}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-400 text-[11.5px] font-medium">Structure & State</p>
                  <p className="font-semibold text-[#121117] mt-0.5">
                    {wizardDraft.entityType} · {wizardDraft.state}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-400 text-[11.5px] font-medium">Primary Founder</p>
                  <p className="font-semibold text-[#121117] mt-0.5">
                    {wizardDraft.fullName} · {wizardDraft.country}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-400 text-[11.5px] font-medium">Selected Plan</p>
                  <p className="font-semibold text-[#121117] mt-0.5">
                    {selectedPlan.name} ({wizardDraft.memberCount}{' '}
                    {wizardDraft.memberCount === 1 ? 'member' : 'members'})
                  </p>
                </div>
              </div>

              {/* Promo Code Input */}
              <div className="p-4 rounded-2xl bg-[#FAFAFC]">
                <label className="block text-xs font-semibold text-neutral-700 mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#5B21B6]" />
                  Promo code (try LAUNCH20 for 20% off service fee)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="LAUNCH20"
                    className="flex-1 h-10 px-3.5 rounded-xl surface-input font-mono text-sm uppercase outline-none focus:bg-white focus:border-[#5B21B6]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-10 px-5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="text-xs text-rose-600 mt-1.5">{promoError}</p>}
                {discountAmount > 0 && (
                  <p className="text-xs text-emerald-600 font-semibold mt-1.5">
                    LAUNCH20 applied — you save {formatCurrency(discountAmount)} off your service fee.
                  </p>
                )}
              </div>

              {/* Payment Card Form */}
              <div className="p-5 rounded-2xl bg-[#FAFAFC] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-semibold text-[#121117] flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#5B21B6]" />
                    Payment Method
                  </span>
                  <span className="text-[11.5px] text-neutral-400">Encrypted preview checkout</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-[11.5px] font-medium text-neutral-600 mb-1">
                      Cardholder name
                    </label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11.5px] font-medium text-neutral-600 mb-1">
                      Card number
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl surface-input font-mono text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-neutral-600 mb-1">
                      Expiry
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl surface-input font-mono text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-neutral-600 mb-1">
                      CVC
                    </label>
                    <input
                      type="text"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl surface-input font-mono text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-[13px] text-neutral-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={wizardDraft.termsAccepted}
                  onChange={(e) => updateWizardDraft({ termsAccepted: e.target.checked })}
                  className="mt-1 accent-[#5B21B6] rounded"
                />
                <span>
                  I authorize Foundpier to prepare and submit formation filings on my behalf and agree to the Terms of Service & Privacy Policy.
                </span>
              </label>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="flex items-center justify-between pt-6 mt-7 border-t border-[#F0F0F5]">
            <button
              type="button"
              onClick={goBack}
              disabled={wizardDraft.step === 1}
              className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-white shadow-[0_1px_2px_rgba(17,16,21,0.06)] hover:bg-[#FAFAFC] text-sm font-semibold text-[#121117] hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {wizardDraft.step < 5 ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#121117] hover:bg-[#23212E] text-white text-sm font-semibold cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                {submitting ? 'Submitting...' : `Submit Application · ${formatCurrency(totalFee)}`}
              </button>
            )}
          </div>
        </div>

        {/* Sticky Live State Fee Breakdown Box (Matches Dark Velvet Aesthetic!) */}
        <aside className="xl:col-span-4 xl:sticky xl:top-24 velvet-hero-card text-white rounded-[18px] sm:rounded-[22px] p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div>
            <p className="text-[12px] text-white/60 font-medium">Live State Fee Calculator</p>
            <h3 className="text-[20px] font-semibold mt-1">
              {selectedState.state} {wizardDraft.entityType}
            </h3>
            {selectedState.highlight && (
              <p className="text-[12px] text-emerald-400 font-medium mt-1">
                {selectedState.highlight}
              </p>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10 text-[13.5px]">
            <div className="flex items-center justify-between">
              <span className="text-white/75">State Filing Fee ({selectedState.state})</span>
              <span className="font-semibold tabular-nums">
                {formatCurrency(selectedState.stateFee)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/75">Registered Agent (1 yr)</span>
              <span className="font-semibold tabular-nums">
                {formatCurrency(raFee)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/75">{selectedPlan.name} Service Fee</span>
              <span className="font-semibold tabular-nums">
                {formatCurrency(selectedPlan.serviceFee)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex items-center justify-between text-emerald-400">
                <span>Promo Discount (LAUNCH20)</span>
                <span className="font-semibold tabular-nums">
                  −{formatCurrency(discountAmount)}
                </span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/15 flex items-baseline justify-between">
            <span className="text-[14px] font-medium text-white/80">Total Due Today</span>
            <span className="text-[32px] font-semibold tabular-nums tracking-tight">
              {formatCurrency(totalFee)}
            </span>
          </div>

          <div className="text-[12px] text-white/60 leading-relaxed pt-2 border-t border-white/10 space-y-1">
            <p>Est. state processing: {selectedState.processingDays}</p>
            <p>Annual state upkeep: {selectedState.annualReportFee}</p>
          </div>
        </aside>
      </div>
    </div>
  );
};
