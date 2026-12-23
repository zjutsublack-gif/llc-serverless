import React, { useState } from 'react';
import { Check, CheckCircle2, ShieldCheck, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useActiveCompany } from '../context/CompanyContext';

const NICE_CLASSES = [
  'Class 42 — Software & SaaS',
  'Class 35 — Advertising & E-Commerce',
  'Class 09 — Mobile Apps & Electronics',
  'Class 25 — Apparel & Fashion',
  'Class 41 — Education & Media',
  'Class 36 — Finance & Insurance',
];

export const TrademarkPage: React.FC = () => {
  const { trademarkRequests, submitTrademarkRequest } = useApp();
  const { activeCompany } = useActiveCompany();
  const markInputRef = React.useRef<HTMLInputElement>(null);
  const [markName, setMarkName] = useState('');
  const [niceClass, setNiceClass] = useState(NICE_CLASSES[0]);
  const [description, setDescription] = useState('');
  const [logoName, setLogoName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!markName.trim()) return;
    setSubmitting(true);
    try {
      await submitTrademarkRequest({ markName, niceClass, description });
      setMarkName('');
      setDescription('');
      setLogoName('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 3-Step USPTO Explainer */}
      <section className="velvet-hero-card rounded-[20px] sm:rounded-[24px] p-4 sm:p-8 text-white">
        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-tight">US Trademark Registration (USPTO)</h2>
        <p className="text-[12.5px] sm:text-[13.5px] text-white/70 mt-1 max-w-2xl">
          Protect your brand name, wordmark, and logo across all 50 US states in three guided steps.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 mt-4 sm:mt-6">
          {[
            { num: '01', title: 'Preliminary Search', desc: 'We screen the federal USPTO database for conflicting or similar marks in your industry class.' },
            { num: '02', title: 'Application Filing', desc: 'Licensed IP counsel prepares your specimens, description of goods, and TEAS Plus filing.' },
            { num: '03', title: 'Official Registration', desc: 'We track examiner correspondence until your federal registration certificate issues.' },
          ].map((step) => (
            <div key={step.num} className="rounded-2xl bg-white/8 border border-white/10 p-5">
              <p className="font-mono text-[12px] text-violet-300 font-semibold">{step.num}.</p>
              <h3 className="text-[15.5px] font-semibold mt-1">{step.title}</h3>
              <p className="text-[12.5px] text-white/65 mt-1.5 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Search Request Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 surface-card p-4 sm:p-7 space-y-4"
        >
          <div>
            <h3 className="text-[17px] font-semibold text-[#121117]">Preliminary Trademark Search</h3>
            <p className="text-[13px] text-neutral-500 mt-0.5">
              {activeCompany
                ? `Filing under ${activeCompany.companyName} ${activeCompany.suffix}. Free conflict readiness review before USPTO submission.`
                : 'Register or select a company in the sidebar before submitting a trademark search.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Mark / brand name *
              </label>
              <input
                ref={markInputRef}
                type="text"
                required
                value={markName}
                onChange={(e) => setMarkName(e.target.value)}
                placeholder="Your brand or wordmark"
                className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Industry / Nice class
              </label>
              <select
                value={niceClass}
                onChange={(e) => setNiceClass(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
              >
                {NICE_CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Products or services description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the goods or software sold under this brand..."
              className="w-full p-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Logo artwork (optional)
            </label>
            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-dashed border-[#D5D5E2] bg-[#FAFAFC] hover:bg-[#F3EFFE]/40 cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-[#5B21B6]" />
              <span className="text-[13px] text-neutral-600 truncate">
                {logoName || 'Click to attach SVG, PNG, or JPG logo file'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setLogoName(e.target.files?.[0]?.name || '')}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting || !activeCompany}
            className="h-11 px-6 rounded-xl bg-[#121117] hover:bg-[#23212E] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Request Trademark Search'}
          </button>
        </form>

        {/* Pricing Card + Active Requests */}
        <div className="lg:col-span-5 space-y-5">
          <div className="surface-card p-4 sm:p-6">
            <div className="flex items-center gap-2 text-[#5B21B6] text-[12px] sm:text-[12.5px] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Complete Filing Package
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-[28px] sm:text-[36px] font-semibold font-mono tabular-nums text-[#121117]">$349</span>
              <span className="text-[12.5px] text-neutral-500">+ $250 USPTO fee / class</span>
            </div>
            <ul className="mt-4 pt-4 border-t border-[#F0F0F5] space-y-2.5 text-[13px] text-neutral-700">
              {[
                'Comprehensive federal conflict clearance report',
                'Attorney-reviewed description of goods',
                'Direct TEAS Plus application submission',
                'Dedicated office-action status alerts',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                markInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                window.setTimeout(() => markInputRef.current?.focus(), 250);
              }}
              className="mt-5 w-full h-11 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer"
            >
              Start Trademark Search
            </button>
          </div>

          <div className="surface-card p-6">
            <h3 className="text-[15px] font-semibold text-[#121117] mb-3">
              Search Requests{activeCompany ? ` · ${activeCompany.companyName}` : ''}
            </h3>
            {trademarkRequests.length === 0 ? (
              <p className="text-[13px] text-neutral-500">
                {activeCompany
                  ? `No trademark searches submitted for ${activeCompany.companyName} ${activeCompany.suffix} yet.`
                  : 'No trademark searches submitted yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {trademarkRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3.5 rounded-xl bg-[#FAFAFC] border border-[#F0F0F5] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#121117] truncate">{req.markName}</p>
                      <p className="text-[11.5px] text-neutral-500 truncate">{req.niceClass}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#5B4CE6] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
