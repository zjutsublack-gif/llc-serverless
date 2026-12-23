import React from 'react';
import { Menu, Search, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';

const PAGE_TITLES: Partial<Record<PageId, string>> = {
  home: 'Dashboard',
  register: 'Launch & Services',
  company: 'My Company',
  banking: 'US Banking',
  documents: 'Documents Vault',
  bookkeeping: 'Bookkeeping',
  tax: 'Tax Management',
  addresses: 'My Addresses',
  trademark: 'Trademark',
  campaigns: 'Campaigns',
  hub: 'Hub Resources',
  settings: 'Settings',
};

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const {
    activePage,
    setActivePage,
    globalSearch,
    setGlobalSearch,
  } = useApp();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim().toLowerCase();
    if (!q) return;
    if (q.includes('tax') || q.includes('5472') || q.includes('irs')) {
      setActivePage('tax');
    } else if (q.includes('bank') || q.includes('mercury') || q.includes('relay')) {
      setActivePage('banking');
    } else if (q.includes('doc') || q.includes('ein') || q.includes('article')) {
      setActivePage('documents');
    } else if (q.includes('mail') || q.includes('address')) {
      setActivePage('addresses');
    } else if (q.includes('book') || q.includes('expense') || q.includes('rev')) {
      setActivePage('bookkeeping');
    } else if (q.includes('trade')) {
      setActivePage('trademark');
    } else if (q.includes('promo') || q.includes('launch') || q.includes('deal')) {
      setActivePage('campaigns');
    } else {
      setActivePage('hub');
    }
  };

  return (
    <header className="h-[56px] sm:h-[68px] bg-white border-b border-[#EFEFF5] sticky top-0 z-20 px-3 sm:px-7 flex items-center justify-between gap-2.5 sm:gap-4">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-1.5 -ml-1 rounded-xl text-neutral-600 hover:bg-[#F4F5F9] cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-[16.5px] sm:text-[20px] font-semibold tracking-tight text-[#121117] whitespace-nowrap truncate">
          {PAGE_TITLES[activePage] || 'Dashboard'}
        </h1>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="hidden md:flex items-center flex-1 max-w-[410px] mx-auto"
      >
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#9B9EA9] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search companies, banking, EIN, documents, or tax forms..."
            className="w-full h-[38px] pl-10 pr-4 rounded-xl bg-[#F2F3F7] text-[13px] text-[#121117] placeholder:text-[#9699A5] outline-none focus:bg-white focus:ring-2 focus:ring-[#4F46E5]/15 transition-all"
          />
        </div>
      </form>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={() => setActivePage('register')}
          className="inline-flex items-center gap-1.5 h-[34px] sm:h-[38px] px-3 sm:px-4 rounded-xl bg-[#121117] text-white text-[12px] sm:text-[12.5px] font-medium hover:bg-[#23212D] cursor-pointer whitespace-nowrap shrink-0 shadow-[0_6px_14px_-4px_rgba(18,17,23,0.28)]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Services</span>
          <span className="sm:hidden">New</span>
        </button>
      </div>
    </header>
  );
};
