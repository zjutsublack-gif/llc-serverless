import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  FileCheck2,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RegisterCompanyPage } from './RegisterCompanyPage';
import {
  BankingApplicationModal,
  EinApplicationModal,
  ItinApplicationModal,
} from '../components/ServiceModals';
import { formatCurrency } from '../lib/utils';

export const RegisterHubPage: React.FC = () => {
  const { platformSettings, resetWizardDraft, setActivePage } = useApp();
  const [showWizard, setShowWizard] = useState(false);
  const [modal, setModal] = useState<'ein' | 'itin' | 'banking' | null>(null);

  const lowestPlanFee = platformSettings.plans
    .filter((p) => p.enabled)
    .reduce((min, p) => Math.min(min, p.serviceFee), Infinity);
  const lowestStateFee = platformSettings.states
    .filter((s) => s.enabled)
    .reduce((min, s) => Math.min(min, s.stateFee), Infinity);
  const lowestBankPrice = platformSettings.banks
    .filter((b) => b.enabled)
    .reduce((min, b) => Math.min(min, b.price), Infinity);

  const startingFormation =
    Number.isFinite(lowestPlanFee) && Number.isFinite(lowestStateFee)
      ? lowestPlanFee + lowestStateFee + platformSettings.registeredAgentFee
      : 0;

  if (showWizard) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setShowWizard(false)}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5B21B6] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Launch &amp; Services Hub
        </button>
        <RegisterCompanyPage />
      </div>
    );
  }

  const services = [
    {
      key: 'llc' as const,
      title: 'Register LLC / C-Corp',
      description:
        'Launch your US company in 5 guided steps across our supported states with live state filing fee calculation and vault delivery.',
      priceLabel: startingFormation > 0 ? `From ${formatCurrency(startingFormation)}` : 'Custom',
      cta: 'Start 5-step formation wizard',
      mesh: 'service-mesh-coral',
      icon: Building2,
      iconColor: 'text-[#E11D48]',
      priceColor: 'text-[#121117]',
      onClick: () => {
        resetWizardDraft();
        setShowWizard(true);
      },
    },
    {
      key: 'ein' as const,
      title: 'Apply for EIN',
      description: platformSettings.einServiceDescription,
      priceLabel: formatCurrency(platformSettings.einServicePrice),
      cta: 'Open EIN application',
      mesh: 'service-mesh-mint',
      icon: FileCheck2,
      iconColor: 'text-[#059669]',
      priceColor: 'text-[#059669]',
      onClick: () => setModal('ein'),
    },
    {
      key: 'itin' as const,
      title: 'Apply for ITIN',
      description: platformSettings.itinServiceDescription,
      priceLabel: formatCurrency(platformSettings.itinServicePrice),
      cta: 'Open ITIN application',
      mesh: 'service-mesh-amber',
      icon: ShieldCheck,
      iconColor: 'text-[#D97706]',
      priceColor: 'text-[#B45309]',
      onClick: () => setModal('itin'),
    },
    {
      key: 'banking' as const,
      title: 'Apply for US Banking',
      description:
        'Choose between US Virtual Banks and US Physical Banks with live pricing configured directly by our operations desk.',
      priceLabel: Number.isFinite(lowestBankPrice) ? `From ${formatCurrency(lowestBankPrice)}` : 'View banks',
      cta: 'Choose bank & apply',
      mesh: 'service-mesh-sky',
      icon: Landmark,
      iconColor: 'text-[#4338CA]',
      priceColor: 'text-[#4338CA]',
      onClick: () => setModal('banking'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Header matching reference */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-tight text-[#121117] leading-tight">
            Launch &amp; Compliance Services
          </h2>
          <p className="text-[13.5px] sm:text-[14.5px] text-[#6B7280] mt-1">
            Everything you need to form, register, and bank your US company from one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePage('banking')}
          className="h-9 px-4 rounded-full bg-white shadow-[0_2px_10px_-2px_rgba(18,17,23,0.08)] ring-1 ring-[#ECECF2] hover:bg-[#F8F9FB] text-[#121117] text-[12.5px] font-semibold cursor-pointer transition-colors"
        >
          View My Banking →
        </button>
      </div>

      {/* 2x2 Pastel Top-to-White Service Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {services.map((svc) => {
          const Icon = svc.icon;
          return (
            <button
              key={svc.key}
              type="button"
              onClick={svc.onClick}
              className={`${svc.mesh} rounded-[24px] p-6 sm:p-8 text-left flex flex-col justify-between min-h-[268px] sm:min-h-[296px] ring-1 ring-white/90 shadow-[0_12px_36px_-14px_rgba(18,17,23,0.12),0_2px_8px_rgba(18,17,23,0.03)] hover:shadow-[0_18px_42px_-12px_rgba(18,17,23,0.16)] hover:-translate-y-0.5 transition-all cursor-pointer group`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className={`w-12 h-12 rounded-2xl bg-white shadow-[0_6px_18px_-6px_rgba(18,17,23,0.12)] ${svc.iconColor} flex items-center justify-center shrink-0`}>
                    <Icon className="w-5.5 h-5.5" strokeWidth={1.9} />
                  </div>
                  <span className={`px-3.5 py-1.5 rounded-full bg-white shadow-[0_4px_14px_-4px_rgba(18,17,23,0.12)] text-[12.5px] font-semibold tabular-nums whitespace-nowrap ${svc.priceColor}`}>
                    {svc.priceLabel}
                  </span>
                </div>

                <h3 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-[#121117] mt-6">
                  {svc.title}
                </h3>
                <p className="text-[13.5px] sm:text-[14px] text-[#52525B] mt-2 leading-relaxed max-w-[44ch]">
                  {svc.description}
                </p>
              </div>

              <div className="pt-7">
                <span className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#0C0B10] group-hover:bg-[#23212E] text-white text-[13px] font-semibold shadow-[0_8px_20px_-6px_rgba(12,11,16,0.45)] transition-colors">
                  <span>{svc.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dedicated Service Modals */}
      {modal === 'ein' && <EinApplicationModal onClose={() => setModal(null)} />}
      {modal === 'itin' && <ItinApplicationModal onClose={() => setModal(null)} />}
      {modal === 'banking' && <BankingApplicationModal onClose={() => setModal(null)} />}
    </div>
  );
};
