import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Tag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { copyToClipboard } from '../lib/utils';

export const CampaignsPage: React.FC = () => {
  const { campaigns, updateWizardDraft, setActivePage, pushToast } = useApp();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [category, setCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(campaigns.map((c) => c.category)))];
  const filtered = campaigns.filter((c) => category === 'All' || c.category === category);

  const handleCopy = async (code: string, title: string) => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopiedCode(code);
      pushToast('Code copied', `${code} ready for ${title}`);
      window.setTimeout(() => setCopiedCode(null), 1800);
    }
  };

  const handleRedeem = (code: string, partner: string) => {
    if (code === 'LAUNCH20') {
      updateWizardDraft({ promoCode: 'LAUNCH20', promoApplied: true, step: 1 });
      setActivePage('register');
      pushToast('LAUNCH20 applied to your wizard', 'Complete formation to save 20% off your service fee.');
      return;
    }
    handleCopy(code, partner);
  };

  return (
    <div className="space-y-5">
      {/* Featured Banner */}
      <section className="velvet-purple-card rounded-[24px] p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-[12px] font-semibold text-violet-200">Featured Campaign</p>
          <h2 className="text-[26px] sm:text-[32px] font-semibold tracking-tight mt-1 text-balance">
            Save 20% on US Company Formation
          </h2>
          <p className="text-[13.5px] text-white/75 mt-2">
            Use exclusive code <span className="font-mono font-semibold text-white">LAUNCH20</span> at Step 5 checkout for an instant discount on Starter, Growth, or All-Inclusive Pro plans.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => handleCopy('LAUNCH20', 'Company Formation')}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white font-mono text-sm font-semibold cursor-pointer"
          >
            {copiedCode === 'LAUNCH20' ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            LAUNCH20
          </button>
          <button
            onClick={() => handleRedeem('LAUNCH20', 'Foundpier Direct')}
            className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white text-[#121117] text-sm font-semibold hover:bg-violet-50 cursor-pointer"
          >
            Redeem Offer
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-[12.5px] font-semibold cursor-pointer whitespace-nowrap ${
              category === cat
                ? 'bg-[#121117] text-white'
                : 'bg-white shadow-[0_1px_3px_rgba(17,16,21,0.04)] text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Partner Marketplace Grid */}
      {filtered.length === 0 ? (
        <section className="surface-card p-10 text-center">
          <Tag className="w-9 h-9 text-neutral-300 mx-auto mb-3" />
          <p className="text-[15px] font-semibold text-[#121117]">No active partner offers yet</p>
          <p className="text-[13px] text-neutral-500 mt-1 max-w-md mx-auto">
            New partner discounts and formation perks will appear here once published.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((deal) => (
            <article
              key={deal.id}
              className="surface-card p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[12px] text-neutral-500">
                  <span className="font-semibold text-[#5B21B6]">{deal.partner}</span>
                  <span>{deal.category}</span>
                </div>
                <h3 className="text-[17px] font-semibold text-[#121117] mt-2 leading-snug">
                  {deal.title}
                </h3>
                <p className="text-[13px] text-emerald-700 font-semibold mt-1">{deal.discount}</p>
                <p className="text-[13px] text-neutral-500 mt-2 leading-relaxed">
                  {deal.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#F0F0F5] flex items-center gap-2">
                <button
                  onClick={() => handleCopy(deal.code, deal.partner)}
                  className="flex-1 h-10 px-3 rounded-xl bg-[#F4F5F9] hover:bg-[#ECECF2] text-[#121117] font-mono text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedCode === deal.code ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Tag className="w-3.5 h-3.5 text-[#5B21B6]" />
                      {deal.code}
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleRedeem(deal.code, deal.partner)}
                  className="h-10 px-4 rounded-xl bg-[#121117] hover:bg-[#23212E] text-white text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  Redeem
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
