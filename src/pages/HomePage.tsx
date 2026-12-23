import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  FileBadge2,
  Landmark,
  MoreHorizontal,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FORMATION_STEPS } from '../data/constants';
import { copyToClipboard, formatCurrency } from '../lib/utils';

export const HomePage: React.FC = () => {
  const {
    currentUser,
    activeCompany,
    userCompanies,
    allCompanies,
    userDocuments,
    userTaxDeadlines,
    campaigns,
    platformSettings,
    activeJurisdiction,
    setActiveJurisdiction,
    setActivePage,
    updateWizardDraft,
    pushToast,
  } = useApp();

  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const stageIndex = activeCompany
    ? Math.max(0, FORMATION_STEPS.indexOf(activeCompany.status))
    : -1;
  const completionPct =
    activeCompany && stageIndex >= 0
      ? Math.round(((stageIndex + 1) / FORMATION_STEPS.length) * 100)
      : 0;

  // Semi-circle gauge geometry
  const radius = 66;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference * (1 - completionPct / 100);

  const referralLink = `https://foundpier.com/r/${currentUser?.referralCode || 'FOUND20'}`;

  const handleCopy = async (value: string, label: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedCode(value);
      pushToast(`${label} copied`, value);
      window.setTimeout(() => setCopiedCode(null), 1800);
    }
  };

  const handlePromoLaunch = () => {
    updateWizardDraft({ promoCode: 'LAUNCH20', promoApplied: true, step: 1 });
    setActivePage('register');
  };

  // Breakdown counts for donut chart
  const totalDocs = userDocuments.length;
  const filedTaxes = userTaxDeadlines.filter((t) => t.status === 'Filed').length;
  const pendingTaxes = userTaxDeadlines.length - filedTaxes;
  const donutTotal = Math.max(1, totalDocs + userTaxDeadlines.length);
  const docsPct = (totalDocs / donutTotal) * 100;
  const taxFiledPct = (filedTaxes / donutTotal) * 100;
  const taxPendingPct = Math.max(0, 100 - docsPct - taxFiledPct);

  const donutRadius = 46;
  const donutCirc = 2 * Math.PI * donutRadius;

  // Pipeline counts scoped to current user's workspaces (admins see full queue in Admin Panel)
  const pipelineSource = currentUser?.role === 'admin' ? allCompanies : userCompanies;
  const formedCount = pipelineSource.filter((c) => c.status === 'Formation Complete').length;
  const activeFilingCount = pipelineSource.filter(
    (c) =>
      c.status === 'Articles Approved' ||
      c.status === 'EIN Assigned' ||
      c.status === 'State Filing Submitted' ||
      c.status === 'Name Check' ||
      c.status === 'Application Received'
  ).length;
  const newCount = pipelineSource.length;

  const enabledStates = platformSettings.states.filter((s) => s.enabled);
  const wyomingState =
    enabledStates.find((s) => s.state === 'Wyoming') || enabledStates[0];
  const basePlan =
    platformSettings.plans.find((p) => p.enabled) || platformSettings.plans[0];
  const estimatedStartingTotal =
    (wyomingState?.stateFee || 0) +
    (basePlan?.serviceFee || 0) +
    (platformSettings.registeredAgentFee || 0);
  const totalInvestment = activeCompany ? activeCompany.totalFee : estimatedStartingTotal;
  const upcomingTaxCount = userTaxDeadlines.filter((t) => t.status !== 'Filed').length;
  const actionTaxCount = userTaxDeadlines.filter((t) => t.status === 'Action Required').length;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Row 1: Dark Velvet Formation Funnel + Conversion/Completion Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left 8 cols: Pastel Peach/Coral -> Rose/Magenta -> Lavender Formation Funnel Hero */}
        <section className="lg:col-span-8 formation-funnel-card rounded-[20px] sm:rounded-[24px] p-4 sm:p-7 text-[#121117] relative overflow-hidden flex flex-col justify-between min-h-[250px] sm:min-h-[304px]">
          <div className="flex items-start justify-between gap-3 sm:gap-4 relative z-10">
            <div>
              <h2 className="text-[18px] sm:text-[22px] font-semibold tracking-tight text-[#121117]">
                Formation Funnel
              </h2>
              <p className="text-[12px] sm:text-[13px] text-[#4B4457] mt-0.5">
                Save 20% on any US company plan with{' '}
                <button
                  onClick={() => handleCopy('LAUNCH20', 'Promo code')}
                  className="font-mono font-semibold text-[#5B21B6] hover:text-[#4C1D95] underline underline-offset-4 decoration-[#5B21B6]/40 cursor-pointer"
                >
                  LAUNCH20
                </button>
              </p>
            </div>
            <button
              onClick={() => setActivePage('company')}
              aria-label="Open company tracker"
              className="p-1.5 rounded-lg text-[#4B4457] hover:text-[#121117] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          {/* Edge-to-edge tapered ribbon with luminous floating white spotlight card */}
          <div className="relative mt-4 sm:mt-6 h-[156px] sm:h-[180px] flex items-center -mx-4 sm:-mx-7 px-4 sm:px-7">
            <svg
              viewBox="0 0 800 144"
              preserveAspectRatio="none"
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-[112px] sm:h-[132px] pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="smoothFunnelRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(255, 198, 173, 0.95)" />
                  <stop offset="32%" stopColor="#FFB8DA" stopOpacity="0.88" />
                  <stop offset="68%" stopColor="#E4B8FF" stopOpacity="0.86" />
                  <stop offset="100%" stopColor="#C9B0FF" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <path
                d="M 0 60 Q 190 52 390 28 T 800 6 L 800 138 Q 600 124 390 108 T 0 86 Z"
                fill="url(#smoothFunnelRibbon)"
              />
              <line x1="205" y1="18" x2="205" y2="128" stroke="white" strokeOpacity="0.65" strokeWidth="1" />
              <line x1="415" y1="10" x2="415" y2="132" stroke="white" strokeOpacity="0.65" strokeWidth="1" />
              <line x1="605" y1="6" x2="605" y2="136" stroke="white" strokeOpacity="0.65" strokeWidth="1" />
            </svg>

            <div className="relative z-10 w-full grid grid-cols-2 sm:grid-cols-4 items-center gap-2.5 sm:gap-3">
              {/* Formed */}
              <div className="pl-1 self-start pt-3 sm:pt-5">
                <p className="text-[11.5px] sm:text-[12px] font-medium text-[#4B4457]">Formed</p>
                <p className="text-[24px] sm:text-[30px] font-semibold tabular-nums leading-none mt-1.5 sm:mt-2 text-[#121117]">
                  {formedCount}
                </p>
              </div>

              {/* Signature White Spotlight Card popping off the pastel funnel */}
              <div className="bg-white text-[#121117] rounded-[16px] sm:rounded-[18px] p-3.5 sm:p-5 shadow-[0_20px_44px_-12px_rgba(124,58,158,0.22),0_0_0_1px_rgba(255,255,255,0.9)] h-[146px] sm:h-[174px] flex flex-col justify-between transition-transform hover:-translate-y-0.5">
                <div>
                  <p className="text-[11px] sm:text-[12px] font-medium text-[#707380]">Launch Offer</p>
                  <p className="text-[22px] sm:text-[28px] font-semibold tracking-tight tabular-nums leading-none mt-1.5 sm:mt-2 text-[#121117]">
                    20% Off
                  </p>
                  <p className="text-[11px] sm:text-[11.5px] font-mono text-[#7C7F8D] mt-1.5 sm:mt-2">LAUNCH20</p>
                </div>
                <button
                  onClick={handlePromoLaunch}
                  className="inline-flex items-center justify-between w-full text-[12px] sm:text-[13px] font-semibold text-[#121117] hover:text-[#5B21B6] transition-colors cursor-pointer"
                >
                  <span>Start filing</span>
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#707380]" />
                </button>
              </div>

              {/* In Filing */}
              <div className="hidden sm:block pl-5 self-start pt-5">
                <p className="text-[12px] font-medium text-[#4B4457]">In Filing</p>
                <p className="text-[30px] font-semibold tabular-nums leading-none mt-2 text-[#121117]">
                  {activeFilingCount}
                </p>
              </div>

              {/* Total Entities */}
              <div className="hidden sm:block pl-5 self-start pt-5">
                <p className="text-[12px] font-medium text-[#4B4457]">Total Queue</p>
                <p className="text-[30px] font-semibold tabular-nums leading-none mt-2 text-[#121117]">
                  {newCount}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right 4 cols: Dark Obsidian Gauge Card */}
        <section className="lg:col-span-4 velvet-gauge-card rounded-[20px] sm:rounded-[24px] p-4 sm:p-7 text-white flex flex-col justify-between min-h-[240px] sm:min-h-[304px]">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] sm:text-[18px] font-semibold tracking-tight">Completion</h2>
            <span className="text-[12px] sm:text-[12.5px] text-white/50 tabular-nums">
              {activeCompany ? `${stageIndex + 1}/${FORMATION_STEPS.length}` : '0/6'}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center relative my-1">
            <svg viewBox="0 0 184 106" className="w-[172px] h-[102px] sm:w-[206px] sm:h-[122px] overflow-visible">
              <path
                d={`M 26 92 A ${radius} ${radius} 0 0 1 158 92`}
                fill="none"
                stroke="#3A3842"
                strokeWidth="17"
                strokeLinecap="butt"
              />
              <path
                d={`M 26 92 A ${radius} ${radius} 0 0 1 158 92`}
                fill="none"
                stroke={completionPct >= 100 ? '#10B981' : '#7C3AED'}
                strokeWidth="17"
                strokeLinecap="butt"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="text-center -mt-10 sm:-mt-12">
              <p className="text-[28px] sm:text-[36px] font-semibold tabular-nums leading-none tracking-tight text-white">
                {completionPct}%
              </p>
              <p className="text-[11.5px] sm:text-[12px] font-medium text-emerald-400 mt-1.5">
                {activeCompany ? activeCompany.status : 'Ready for launch'}
              </p>
            </div>
          </div>

          <div className="pt-2">
            <p className="text-[13.5px] font-semibold text-white">
              {activeCompany ? `${activeCompany.companyName} ${activeCompany.suffix}` : 'Start your US LLC'}
            </p>
            <p className="text-[12px] text-white/55 mt-0.5 tabular-nums">
              {activeCompany?.ein
                ? `EIN ${activeCompany.ein} · ${activeCompany.state}`
                : activeCompany
                ? `${activeCompany.state} ${activeCompany.entityType} · EIN pending`
                : 'Wyoming & Delaware ready'}
            </p>
          </div>
        </section>
      </div>

      {/* Row 2: 3 Luminous Silky White Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
        <button
          onClick={() => setActivePage('documents')}
          className="surface-card surface-card-hover p-4 sm:p-6 text-left flex flex-col justify-between cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-[12.5px] sm:text-[13px] font-medium text-[#6C707E]">Vault Documents</span>
            <span className="text-[12px] sm:text-[12.5px] font-medium text-[#4F46E5]">Open vault</span>
          </div>
          <p className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] tabular-nums text-[#121117] my-2 sm:my-3 leading-none">
            {totalDocs}
          </p>
          <p className="text-[12px] sm:text-[12.5px] text-[#838694]">
            <span className="font-semibold text-emerald-600">
              {userDocuments.filter((d) => d.type.includes('EIN')).length} EIN confirmed
            </span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="truncate">
              {activeCompany ? `${activeCompany.companyName} ${activeCompany.suffix}` : `${userCompanies.length} entities`}
            </span>
          </p>
        </button>

        <button
          onClick={() => setActivePage('tax')}
          className="surface-card surface-card-hover p-4 sm:p-6 text-left flex flex-col justify-between cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-[12.5px] sm:text-[13px] font-medium text-[#6C707E]">Upcoming Tax Filings</span>
            <span className="text-[12px] sm:text-[12.5px] font-medium text-[#4F46E5]">Tax hub</span>
          </div>
          <p className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] tabular-nums text-[#121117] my-2 sm:my-3 leading-none">
            {upcomingTaxCount}
          </p>
          <p className="text-[12px] sm:text-[12.5px] text-[#838694]">
            <span className="font-semibold text-[#121117]">{filedTaxes} filed</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className={actionTaxCount > 0 ? 'text-amber-600 font-medium' : ''}>
              {actionTaxCount} action required
            </span>
          </p>
        </button>

        <button
          onClick={() => setActivePage('register')}
          className="surface-card surface-card-hover p-4 sm:p-6 text-left flex flex-col justify-between cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-[12.5px] sm:text-[13px] font-medium text-[#6C707E]">
              {activeCompany ? 'Formation Paid' : 'Est. Wyoming LLC'}
            </span>
            <span className="text-[12px] sm:text-[12.5px] font-medium text-[#4F46E5]">
              {activeCompany ? 'Form another' : 'Calculator'}
            </span>
          </div>
          <p className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] tabular-nums text-[#121117] my-2 sm:my-3 leading-none">
            {formatCurrency(totalInvestment)}
          </p>
          <p className="text-[12px] sm:text-[12.5px] text-[#838694]">
            <span className="font-semibold text-[#4F46E5]">
              {activeCompany?.discountAmount
                ? `Saved ${formatCurrency(activeCompany.discountAmount)}`
                : '20% off w/ LAUNCH20'}
            </span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="text-emerald-600 font-medium">State + RA included</span>
          </p>
        </button>
      </div>

      {/* Row 3: Donut Chart + Horizontal Bars + Radiant Royal Purple Referral Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <section className="lg:col-span-4 surface-card p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <h3 className="text-[15px] sm:text-[16px] font-semibold text-[#121117]">Compliance Mix</h3>
            <button
              onClick={() => setActivePage('documents')}
              className="text-[12px] sm:text-[12.5px] font-medium text-[#4F46E5] hover:text-[#4C1D95] cursor-pointer"
            >
              + Upload file
            </button>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 my-auto">
            <svg viewBox="0 0 116 116" className="w-[92px] h-[92px] sm:w-[112px] sm:h-[112px] shrink-0 -rotate-90">
              <circle cx="58" cy="58" r={donutRadius} fill="none" stroke="#F1F2F6" strokeWidth="14" />
              <circle
                cx="58"
                cy="58"
                r={donutRadius}
                fill="none"
                stroke="#10B981"
                strokeWidth="14"
                strokeDasharray={`${(docsPct / 100) * donutCirc} ${donutCirc}`}
              />
              <circle
                cx="58"
                cy="58"
                r={donutRadius}
                fill="none"
                stroke="#4F46E5"
                strokeWidth="14"
                strokeDasharray={`${(taxFiledPct / 100) * donutCirc} ${donutCirc}`}
                strokeDashoffset={-((docsPct / 100) * donutCirc)}
              />
              <circle
                cx="58"
                cy="58"
                r={donutRadius}
                fill="none"
                stroke="#E17C62"
                strokeWidth="14"
                strokeDasharray={`${(taxPendingPct / 100) * donutCirc} ${donutCirc}`}
                strokeDashoffset={-(((docsPct + taxFiledPct) / 100) * donutCirc)}
              />
            </svg>

            <div className="flex-1 space-y-3 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-[#5D606D]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Vault Docs
                </span>
                <span className="font-semibold tabular-nums text-[#121117]">{totalDocs}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-[#5D606D]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />
                  Tax Filed
                </span>
                <span className="font-semibold tabular-nums text-[#121117]">{filedTaxes}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-[#5D606D]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E17C62]" />
                  Upcoming
                </span>
                <span className="font-semibold tabular-nums text-[#121117]">{pendingTaxes}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-4 surface-card p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <h3 className="text-[15px] sm:text-[16px] font-semibold text-[#121117]">Campaigns & Perks</h3>
            <button
              onClick={() => setActivePage('campaigns')}
              className="text-[12px] sm:text-[12.5px] text-[#8A8D98] hover:text-[#121117] cursor-pointer"
            >
              {campaigns.length} offers
            </button>
          </div>

          <div className="space-y-4">
            {campaigns.length === 0 ? (
              <p className="text-[13px] text-neutral-500 py-4">
                No active partner campaigns available right now.
              </p>
            ) : (
              campaigns.slice(0, 3).map((deal, idx) => (
                <div key={deal.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="font-medium text-[#121117] truncate">{deal.partner}</span>
                    <button
                      onClick={() => handleCopy(deal.code, deal.partner + ' code')}
                      className="inline-flex items-center gap-1 font-mono text-[11.5px] text-[#4F46E5] hover:text-[#4C1D95] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {copiedCode === deal.code ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {deal.code}
                    </button>
                  </div>
                  <div className="h-[7px] rounded-full bg-[#F1F2F6] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        idx === 0 ? 'bg-emerald-500 w-[86%]' : idx === 1 ? 'bg-[#4F46E5] w-[62%]' : 'bg-[#121117] w-[42%]'
                      }`}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="lg:col-span-4 velvet-purple-card rounded-[18px] sm:rounded-[20px] p-4 sm:p-6 text-white flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] sm:text-[16px] font-semibold">Invite & Earn</h3>
            <button
              onClick={() => setActivePage('campaigns')}
              className="inline-flex items-center gap-1 text-[12px] sm:text-[12.5px] text-white/80 hover:text-white cursor-pointer"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="my-4 sm:my-5">
            <div className="flex items-baseline gap-2">
              <span className="text-[30px] sm:text-[38px] font-semibold tabular-nums leading-none">
                ${currentUser?.referralCredits || 0}
              </span>
              <span className="text-[12.5px] sm:text-[13px] text-white/75">credits earned</span>
            </div>
            <p className="text-[12px] sm:text-[12.5px] text-white/65 mt-1.5 sm:mt-2">
              $50 per founder · {currentUser?.referralCount || 0} active referrals
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 rounded-xl p-1.5 pl-3.5 backdrop-blur-sm">
            <span className="font-mono text-[11.5px] text-white/90 truncate flex-1">
              {referralLink}
            </span>
            <button
              onClick={() => handleCopy(referralLink, 'Referral link')}
              className="h-8 px-3 rounded-lg bg-white text-[#121117] text-[12px] font-semibold hover:bg-violet-50 cursor-pointer shrink-0"
            >
              {copiedCode === referralLink ? 'Copied' : 'Copy'}
            </button>
          </div>
        </section>
      </div>

      {/* Clean Bottom Action Strip */}
      <div className="pt-1 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-[#8A8D98] mr-1">Jurisdictions</span>
          {(
            [
              { code: 'US' as const, label: 'United States', flag: '🇺🇸', live: true },
              { code: 'UK' as const, label: 'United Kingdom', flag: '🇬🇧', live: false },
              { code: 'EE' as const, label: 'Estonia', flag: '🇪🇪', live: false },
            ]
          ).map((j) => (
            <button
              key={j.code}
              onClick={() => {
                setActiveJurisdiction(j.code);
                if (!j.live) {
                  pushToast(`${j.label} coming soon`, 'US LLC & C-Corp formation is active.', 'info');
                }
              }}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[12.5px] font-medium cursor-pointer transition-colors ${
                activeJurisdiction === j.code && j.live
                  ? 'bg-[#121117] text-white shadow-sm'
                  : 'bg-white text-[#5D606D] hover:bg-[#ECEEF4] shadow-[0_1px_2px_rgba(18,17,23,0.04)]'
              }`}
            >
              <span aria-hidden="true">{j.flag}</span>
              <span>{j.label}</span>
              {!j.live && <span className="text-[11px] text-neutral-400">· Soon</span>}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'EIN Expedite', icon: Zap, target: 'register' as const },
            { label: 'Bank Account', icon: Landmark, target: 'banking' as const },
            { label: 'ITIN Filing', icon: FileBadge2, target: 'register' as const },
            { label: 'Trademark', icon: ShieldCheck, target: 'trademark' as const },
          ].map((svc) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.label}
                onClick={() => {
                  setActivePage(svc.target);
                  if (svc.target === 'register') {
                    pushToast(`${svc.label} selected`, 'Add this inside your company formation wizard.', 'info');
                  }
                }}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#EFF6FF] text-[#1D4ED8] hover:bg-blue-100 text-[12.5px] font-medium cursor-pointer transition-colors"
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{svc.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
