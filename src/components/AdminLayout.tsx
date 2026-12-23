import React, { useState } from 'react';
import {
  Building2,
  ClipboardList,
  LogOut,
  Menu,
  PanelLeft,
  ReceiptText,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';
import { getInitials } from '../lib/utils';

interface AdminNavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: number;
}

const ADMIN_PAGE_TITLES: Partial<Record<PageId, string>> = {
  'admin-formations': 'LLC Formation Requests',
  'admin-formation-detail': 'Formation Detail',
  'admin-users': 'Users',
  'admin-taxes': 'Tax Filings',
  'admin-requests': 'Other Requests',
  'admin-settings': 'Settings',
};

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    currentUser,
    logout,
    allCompanies,
    allServiceRequests,
    allTrademarks,
    allMailItems,
  } = useApp();

  const [expanded, setExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingFormationsCount = allCompanies.filter(
    (c) => c.status !== 'Formation Complete'
  ).length;
  const openOtherRequestsCount =
    allServiceRequests.filter((s) => s.status !== 'Completed').length +
    allTrademarks.filter((t) => t.status !== 'Completed').length +
    allMailItems.filter((m) => m.status === 'Scan Requested' || m.status === 'Forward Requested').length;

  const navItems: AdminNavItem[] = [
    {
      id: 'admin-formations',
      label: 'LLC Formation Requests',
      icon: Building2,
      badge: pendingFormationsCount > 0 ? pendingFormationsCount : undefined,
    },
    { id: 'admin-users', label: 'Users', icon: Users },
    { id: 'admin-taxes', label: 'Tax Filings', icon: ReceiptText },
    {
      id: 'admin-requests',
      label: 'Other Requests',
      icon: ClipboardList,
      badge: openOtherRequestsCount > 0 ? openOtherRequestsCount : undefined,
    },
    { id: 'admin-settings', label: 'Settings', icon: Settings },
  ];

  const handleSelect = (id: PageId) => {
    setActivePage(id);
    setMobileOpen(false);
  };

  const isNavActive = (id: PageId) =>
    activePage === id || (id === 'admin-formations' && activePage === 'admin-formation-detail');

  const BrandMark = () => (
    <div className="w-7 h-7 rounded-lg bg-[#5B21B6] text-white flex items-center justify-center shrink-0">
      <Shield className="w-4 h-4" strokeWidth={2.2} />
    </div>
  );

  const renderSidebarContent = (isExpanded: boolean) => (
    <div className="h-full flex flex-col bg-white border-r border-[#EFEFF5] select-none">
      {/* Admin Brand Header */}
      <div
        className={`h-[68px] flex items-center shrink-0 border-b border-[#F3F3F8] ${
          isExpanded ? 'px-5 justify-between' : 'justify-center px-2'
        }`}
      >
        <button
          onClick={() => handleSelect('admin-formations')}
          className="flex items-center gap-2.5 cursor-pointer"
          title="Foundpier Admin Console"
        >
          <BrandMark />
          {isExpanded && (
            <div className="text-left leading-tight">
              <p className="text-[15px] font-semibold tracking-tight text-[#121117] whitespace-nowrap">
                Foundpier
              </p>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#5B21B6]">
                Admin Console
              </p>
            </div>
          )}
        </button>

        {isExpanded && !mobileOpen && (
          <button
            onClick={() => setExpanded((prev) => !prev)}
            aria-label="Collapse sidebar"
            className="hidden lg:flex p-1.5 rounded-lg text-[#8D909C] hover:text-[#121117] hover:bg-[#F4F5F9] cursor-pointer"
          >
            <PanelLeft className="w-[17px] h-[17px]" strokeWidth={1.7} />
          </button>
        )}

        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dedicated Admin-only nav items (5 pages) */}
      <nav
        className={`flex-1 overflow-y-auto py-4 space-y-1.5 ${isExpanded ? 'px-3.5' : 'px-2.5'}`}
        aria-label="Admin navigation"
      >
        {isExpanded && (
          <p className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#9A9DA8]">
            Operations
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              title={!isExpanded ? item.label : undefined}
              aria-current={active ? 'page' : undefined}
              className={`relative w-full flex items-center cursor-pointer transition-all ${
                isExpanded
                  ? 'h-[42px] px-4 rounded-full gap-3 text-[13.5px] font-medium'
                  : 'w-11 h-11 mx-auto justify-center rounded-full'
              } ${
                active
                  ? 'nav-pill-active'
                  : 'text-[#626572] hover:text-[#121117] hover:bg-[#F4F5F9]'
              }`}
            >
              <Icon className="w-[17px] h-[17px] shrink-0" strokeWidth={1.75} />
              {isExpanded && (
                <span className="truncate whitespace-nowrap flex-1 text-left">
                  {item.label}
                </span>
              )}
              {item.badge !== undefined && (
                <span
                  className={`flex items-center justify-center rounded-full bg-[#5B21B6] text-white text-[10px] font-semibold leading-none tabular-nums ${
                    isExpanded
                      ? 'min-w-[20px] h-[20px] px-1.5'
                      : 'absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 ring-2 ring-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Admin Footer */}
      <div className={`shrink-0 py-4 border-t border-[#F3F3F8] space-y-3 ${isExpanded ? 'px-4' : 'px-2.5'}`}>
        {!isExpanded && (
          <button
            onClick={() => setExpanded(true)}
            aria-label="Expand sidebar"
            className="hidden lg:flex w-10 h-10 mx-auto items-center justify-center rounded-full text-[#8D909C] hover:text-[#121117] hover:bg-[#F4F5F9] cursor-pointer"
          >
            <PanelLeft className="w-[17px] h-[17px]" strokeWidth={1.7} />
          </button>
        )}

        <div
          className={`flex items-center ${
            isExpanded ? 'justify-between gap-2 px-1' : 'flex-col gap-2'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[13px] font-semibold shrink-0 shadow-sm bg-[#5B21B6]">
              {getInitials(currentUser?.fullName || 'A')}
            </div>
            {isExpanded && (
              <div className="min-w-0 text-left">
                <p className="text-[13px] font-semibold text-[#121117] truncate leading-tight">
                  {currentUser?.fullName || 'Administrator'}
                </p>
                <p className="text-[11px] text-[#8A8D98] truncate leading-tight mt-0.5">
                  {currentUser?.email}
                </p>
              </div>
            )}
          </div>

          {isExpanded && (
            <button
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-lg text-[#9B9EA9] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.7} />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FB] flex">
      {/* Desktop Spacer + Fixed Sidebar */}
      <div
        aria-hidden="true"
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          expanded ? 'w-[252px]' : 'w-[72px]'
        }`}
      />
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 h-dvh z-30 transition-all duration-200 ${
          expanded ? 'w-[252px]' : 'w-[72px]'
        }`}
      >
        {renderSidebarContent(expanded)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[264px] max-w-[85vw] h-full shadow-2xl z-10">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-[58px] sm:h-[68px] bg-white border-b border-[#EFEFF5] sticky top-0 z-20 px-4 sm:px-7 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 -ml-1 rounded-xl text-neutral-600 hover:bg-[#F4F5F9] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-[17px] sm:text-[20px] font-semibold tracking-tight text-[#121117] truncate">
              {ADMIN_PAGE_TITLES[activePage] || 'Admin Console'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3EFFE] text-[#5B21B6] text-[12px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Global Operations
            </span>
          </div>
        </header>

        <main className="flex-1 px-3 sm:px-7 py-4 sm:py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
