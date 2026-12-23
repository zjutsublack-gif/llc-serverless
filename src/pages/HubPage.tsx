import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, Search, X } from 'lucide-react';
import { FAQS, HUB_ARTICLES } from '../data/constants';
import { HubArticle } from '../types';

const CATEGORIES: Array<'All' | HubArticle['category']> = [
  'All',
  'Getting Started',
  'Taxes & Compliance',
  'Banking',
  'FAQs',
];

export const HubPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | HubArticle['category']>('All');
  const [activeArticle, setActiveArticle] = useState<HubArticle | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HUB_ARTICLES.filter((a) => {
      const matchCat = category === 'All' || a.category === category;
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, search]);

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <section className="surface-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-semibold text-[#121117]">Founder Resource Center</h2>
          <p className="text-[13px] text-neutral-500 mt-0.5">
            Plain-English playbooks on US entity setup, banking, IRS Form 5472, and ongoing compliance.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guides, taxes, banking..."
            className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[#F4F5F9] text-[13.5px] outline-none focus:bg-white focus:ring-2 focus:ring-[#5B21B6]/20"
          />
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3.5 py-2 rounded-xl text-[12.5px] font-semibold cursor-pointer whitespace-nowrap ${
              category === c
                ? 'bg-[#121117] text-white'
                : 'bg-white shadow-[0_1px_3px_rgba(17,16,21,0.04)] text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Article Cards Grid */}
      {category !== 'FAQs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredArticles.map((art) => (
            <button
              key={art.id}
              onClick={() => setActiveArticle(art)}
              className="text-left surface-card p-6 hover:border-[#5B21B6]/40 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-[12px] text-neutral-500">
                  <span className="font-semibold text-[#5B21B6]">{art.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{art.readTime}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{art.updatedAt}</span>
                </p>
                <h3 className="text-[16.5px] font-semibold text-[#121117] mt-2 leading-snug">
                  {art.title}
                </h3>
                <p className="text-[13px] text-neutral-500 mt-2 leading-relaxed">{art.summary}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#121117]">
                <BookOpen className="w-3.5 h-3.5 text-[#5B21B6]" />
                Read guide →
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Expandable FAQ Accordion */}
      <section className="surface-card p-6 sm:p-7">
        <h3 className="text-[17px] font-semibold text-[#121117] mb-4">Frequently Asked Questions</h3>
        <div className="divide-y divide-[#F3F3F7]">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="py-3.5">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-[14px] font-semibold text-[#121117]">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#5B21B6]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-[13.5px] text-neutral-600 mt-2.5 leading-relaxed pr-8">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Guide Reader Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F0F0F5]">
              <div>
                <p className="text-[12px] font-semibold text-[#5B21B6]">
                  {activeArticle.category} · {activeArticle.readTime} · Updated {activeArticle.updatedAt}
                </p>
                <h2 className="text-[22px] font-semibold text-[#121117] mt-1 leading-snug">
                  {activeArticle.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-[14.5px] text-neutral-700 leading-relaxed">
              {activeArticle.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 pt-4 border-t border-[#F0F0F5] flex justify-end">
              <button
                onClick={() => setActiveArticle(null)}
                className="h-10 px-5 rounded-xl bg-[#121117] text-white text-sm font-semibold cursor-pointer"
              >
                Close guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
