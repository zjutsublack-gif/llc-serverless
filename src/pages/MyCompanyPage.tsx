import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  FileText,
  MapPin,
  Rocket,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useActiveCompany } from '../context/CompanyContext';
import { FluidProgressBar } from '../components/FluidProgressBar';
import { FORMATION_STEPS } from '../data/constants';
import { copyToClipboard, formatCurrency } from '../lib/utils';

export const MyCompanyPage: React.FC = () => {
  const { setActivePage, pushToast, resetWizardDraft } = useApp();
  const { activeCompany } = useActiveCompany();
  const [copiedEin, setCopiedEin] = useState(false);
  const [statusBarOpen, setStatusBarOpen] = useState(true);
  const [trackerOpen, setTrackerOpen] = useState(true);

  if (!activeCompany) {
    return (
      <div className="surface-card rounded-[24px] p-12 text-center max-w-2xl mx-auto mt-6">
        <div className="w-14 h-14 rounded-2xl bg-[#F3EFFE] text-[#5B21B6] flex items-center justify-center mx-auto mb-5">
          <Rocket className="w-7 h-7" />
        </div>
        <h2 className="text-[22px] font-semibold text-[#121117]">No company formed yet</h2>
        <p className="text-[14px] text-neutral-500 mt-2 max-w-md mx-auto leading-relaxed">
          Launch your US LLC or C-Corp in 5 guided steps. Once submitted, track state approval, EIN issuance, and official records right here.
        </p>
        <button
          onClick={() => {
            resetWizardDraft();
            setActivePage('register');
          }}
          className="mt-6 inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#121117] text-white text-sm font-semibold hover:bg-[#23212E] cursor-pointer"
        >
          Start 5-step wizard
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const stageIndex = Math.max(0, FORMATION_STEPS.indexOf(activeCompany.status));
  const pct = Math.round(((stageIndex + 1) / FORMATION_STEPS.length) * 100);

  const handleCopyEin = async () => {
    if (!activeCompany.ein) return;
    const ok = await copyToClipboard(activeCompany.ein);
    if (ok) {
      setCopiedEin(true);
      pushToast('EIN copied to clipboard', activeCompany.ein);
      window.setTimeout(() => setCopiedEin(false), 1800);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">

      {/* Hero Dark Velvet Entity Card */}
      <section className="velvet-hero-card rounded-[20px] sm:rounded-[24px] p-4 sm:p-8 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4 sm:gap-6">
          <div className="min-w-0">
            <p className="text-[11.5px] sm:text-[12.5px] font-medium text-white/65">
              {activeCompany.entityType} · {activeCompany.state} · {activeCompany.industry}
            </p>
            <h2 className="text-[22px] sm:text-[34px] font-semibold tracking-tight mt-1 sm:mt-1.5 leading-tight break-words">
              {activeCompany.companyName} {activeCompany.suffix}
            </h2>
            <p className="text-[12.5px] sm:text-[13.5px] text-white/70 mt-1.5 sm:mt-2 max-w-xl leading-relaxed">
              {activeCompany.description || 'Registered United States business entity managed via Foundpier.'}
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5 sm:gap-2">
            <span className="text-[11.5px] sm:text-[12px] font-semibold text-emerald-400">
              {activeCompany.status}
            </span>
            <p className="text-[24px] sm:text-[30px] font-semibold tabular-nums leading-none">{pct}%</p>
            <div className="flex items-center gap-2.5">
              <p className="text-[11.5px] sm:text-[12px] text-white/55">
                Step {stageIndex + 1} of {FORMATION_STEPS.length}
              </p>
              <button
                type="button"
                onClick={() => setStatusBarOpen((o) => !o)}
                aria-expanded={statusBarOpen}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-medium text-white/85 cursor-pointer transition-colors"
              >
                <span>{statusBarOpen ? 'Hide' : 'Details'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ease-out ${
                    statusBarOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Key Entity Metadata Row */}
        <div
          className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
            statusBarOpen ? 'grid-rows-[1fr] opacity-100 mt-5 sm:mt-8' : 'grid-rows-[0fr] opacity-0 mt-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 pt-4 sm:pt-6 border-t border-white/12">
              <div>
                <p className="text-[11.5px] text-white/55">Federal Tax ID (EIN)</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[15px] font-semibold tabular-nums">
                    {activeCompany.ein || 'Pending IRS'}
                  </span>
                  {activeCompany.ein && (
                    <button
                      onClick={handleCopyEin}
                      aria-label="Copy EIN"
                      className="p-1 rounded-md hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                    >
                      {copiedEin ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <p className="text-[11.5px] text-white/55">Formation Date</p>
                <p className="text-[15px] font-semibold tabular-nums mt-1">
                  {activeCompany.formationDate || 'In progress'}
                </p>
              </div>

              <div>
                <p className="text-[11.5px] text-white/55">Registered Agent</p>
                <p className="text-[14.5px] font-semibold text-emerald-400 mt-1">
                  Active · 1 Year
                </p>
              </div>

              <div>
                <p className="text-[11.5px] text-white/55">Formation Investment</p>
                <p className="text-[15px] font-semibold tabular-nums mt-1">
                  {formatCurrency(activeCompany.totalFee)}
                  {activeCompany.promoCode && (
                    <span className="text-[11px] text-violet-300 ml-1.5">{activeCompany.promoCode}</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Collapsible Interactive Animated Formation Status Tracker */}
      <section className="surface-card p-4 sm:p-8 overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setTrackerOpen((o) => !o)}
            aria-expanded={trackerOpen}
            className="text-left group cursor-pointer flex-1 min-w-[200px]"
          >
            <div className="flex items-center gap-2.5 sm:gap-3">
              <h3 className="text-[16.5px] sm:text-[18px] font-semibold text-[#121117]">
                Formation Status Tracker
              </h3>
              <span className="text-[12px] font-medium text-[#4F46E5] tabular-nums">
                {pct}% complete
              </span>
              <span className="p-1 rounded-lg bg-[#F4F5F9] group-hover:bg-[#EAEBF2] text-[#6C707E] transition-colors">
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ease-out ${
                    trackerOpen ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </div>
            <p className="text-[12.5px] sm:text-[13px] text-[#7A7D8A] mt-1">
              {trackerOpen
                ? 'Live status synchronized directly with the filing console.'
                : `Current stage: ${activeCompany.status} (Step ${stageIndex + 1} of ${FORMATION_STEPS.length})`}
            </p>
          </button>
          <button
            onClick={() => setActivePage('documents')}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#F4F5F9] hover:bg-[#EAEBF2] text-[12.5px] font-medium text-[#121117] cursor-pointer transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-[#5B21B6]" />
            Documents Vault
          </button>
        </div>

        <div
          className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
            trackerOpen ? 'grid-rows-[1fr] opacity-100 mt-5 sm:mt-8' : 'grid-rows-[0fr] opacity-0 mt-0'
          }`}
        >
          <div className="overflow-hidden">

        {/* Desktop Ultra-Thin Fluid Droplet Status Rail */}
        <div className="hidden md:block pt-2 pb-2 px-1">
          <FluidProgressBar
            totalSteps={FORMATION_STEPS.length}
            currentIndex={stageIndex}
            completedAll={activeCompany.status === 'Formation Complete'}
            labels={FORMATION_STEPS}
          />
        </div>

        {/* Mobile Compact Fluid Bar + Vertical Timeline */}
        <div className="md:hidden pb-4">
          <FluidProgressBar
            totalSteps={FORMATION_STEPS.length}
            currentIndex={stageIndex}
            completedAll={activeCompany.status === 'Formation Complete'}
          />
        </div>
        <div className="md:hidden space-y-0 relative pl-1">
          {FORMATION_STEPS.map((step, idx) => {
            const done =
              idx < stageIndex ||
              (idx === stageIndex && activeCompany.status === 'Formation Complete');
            const current =
              idx === stageIndex && activeCompany.status !== 'Formation Complete';
            const isLast = idx === FORMATION_STEPS.length - 1;

            return (
              <div key={step} className="flex items-start gap-4 relative pb-5 last:pb-0">
                {!isLast && (
                  <div
                    className={`w-[3px] rounded-full absolute left-[16px] top-9 bottom-0 ${
                      done ? 'bg-gradient-to-b from-[#10B981] to-[#4F46E5]' : 'bg-[#EFEFF5]'
                    }`}
                  />
                )}
                <div className="relative shrink-0">
                  {current && (
                    <span
                      className="absolute inset-0 rounded-full bg-[#5B21B6] node-halo-pulse"
                      aria-hidden="true"
                    />
                  )}
                  <div
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ${
                      done
                        ? 'bg-gradient-to-br from-[#10B981] to-[#059669] text-white'
                        : current
                        ? 'bg-gradient-to-br from-[#4F46E5] to-[#0080f3] text-white shadow-md'
                        : 'bg-[#F3F4F8] text-[#9A9DA8]'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : current ? <Clock className="w-4 h-4" /> : idx + 1}
                  </div>
                </div>
                <div className="pt-1.5">
                  <p className={`text-[13.5px] font-semibold ${done || current ? 'text-[#121117]' : 'text-[#9699A5]'}`}>
                    {step}
                  </p>
                  <p className={`text-[12px] ${done ? 'text-emerald-600' : current ? 'text-[#5B21B6]' : 'text-[#B2B5C0]'}`}>
                    {done ? 'Completed' : current ? 'In progress' : 'Upcoming'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sleek Active Stage Summary Strip */}
        <div className="mt-7 rounded-2xl bg-[#F6F6FB] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#0080f3] text-white flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#121117]">
                Current stage: {activeCompany.status}
              </p>
              <p className="text-[12.5px] text-[#6B6E7B] mt-0.5 truncate">
                {activeCompany.status === 'Formation Complete'
                  ? 'All state and federal filings are complete. Download your full packet in the vault.'
                  : activeCompany.status === 'EIN Assigned'
                  ? 'Your IRS EIN is ready. Finalizing your company packet and bank onboarding checklist.'
                  : activeCompany.status === 'Articles Approved'
                  ? `${activeCompany.state} approved your entity. Waiting on IRS EIN confirmation (CP 575).`
                  : `Our filing desk is actively processing ${activeCompany.companyName} ${activeCompany.suffix} in ${activeCompany.state}.`}
              </p>
            </div>
          </div>

          <span className="text-[12px] font-medium text-[#5B21B6] whitespace-nowrap tabular-nums">
            Step {stageIndex + 1} of {FORMATION_STEPS.length}
          </span>
        </div>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <section className="lg:col-span-7 surface-card p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <Building2 className="w-4.5 h-4.5 text-[#5B21B6]" />
            <h3 className="text-[15px] sm:text-[16px] font-semibold text-[#121117]">Ownership Structure</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px] sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#F0F0F5] text-neutral-400 text-[11.5px] sm:text-[12px]">
                  <th className="pb-2.5 font-medium">Name</th>
                  <th className="pb-2.5 font-medium">Email</th>
                  <th className="pb-2.5 font-medium text-right">Ownership</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F3F7]">
                {(activeCompany.members || []).map((m, i) => (
                  <tr key={i}>
                    <td className="py-3 font-semibold text-[#121117] pr-3 whitespace-nowrap">{m.name || `Member ${i + 1}`}</td>
                    <td className="py-3 text-neutral-500 pr-3 truncate max-w-[140px] sm:max-w-none">{m.email || '—'}</td>
                    <td className="py-3 text-right font-semibold tabular-nums text-[#121117]">
                      {m.ownership}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 surface-card p-4 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4.5 h-4.5 text-[#5B21B6]" />
              <h3 className="text-[16px] font-semibold text-[#121117]">Assigned US Addresses</h3>
            </div>
            <div className="space-y-4 text-[13px]">
              <div>
                <p className="text-[11.5px] font-medium text-neutral-400">Registered Agent Address</p>
                {activeCompany.registeredAgentDetails && activeCompany.registeredAgentAddress ? (
                  <p className="font-semibold text-[#121117] mt-0.5">{activeCompany.registeredAgentAddress}</p>
                ) : (
                  <p className="font-medium text-amber-600 mt-0.5">Pending Assignment</p>
                )}
              </div>
              <div>
                <p className="text-[11.5px] font-medium text-neutral-400">Virtual Business Address</p>
                {activeCompany.virtualAddressDetails && activeCompany.virtualAddress ? (
                  <p className="font-semibold text-[#121117] mt-0.5">{activeCompany.virtualAddress}</p>
                ) : (
                  <p className="font-medium text-amber-600 mt-0.5">Pending Assignment</p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-[#F0F0F5] flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              Good Standing monitored
            </span>
            <button
              onClick={() => setActivePage('addresses')}
              className="text-[12.5px] font-semibold text-[#5B21B6] hover:underline cursor-pointer"
            >
              Open Mailroom →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
