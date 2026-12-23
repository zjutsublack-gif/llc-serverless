import React from 'react';
import {
  LayoutGrid,
  Rocket,
  Building2,
  Landmark,
  FolderLock,
  BookOpenCheck,
  ReceiptText,
  Mail,
  ShieldCheck,
  Tag,
  Library,
  Settings,
  PanelLeft,
  LogOut,
  X,
} from 'lucide-react';
import { PageId } from '../types';
import { useApp } from '../context/AppContext';
import { getInitials } from '../lib/utils';
import { CompanySwitcher } from './CompanySwitcher';

interface SidebarProps {
  expanded: boolean;
  onToggleExpand: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  expanded,
  onToggleExpand,
  mobileOpen,
  onCloseMobile,
}) => {
  const { activePage, setActivePage, currentUser, userMailItems, logout } = useApp();
  const unopenedMailCount = userMailItems.filter((m) => m.status === 'Unopened').length;

  // Strictly User Portal pages — NO Admin link here
  const navItems: NavItem[] = [
    { id: 'home', label: 'Dashboard', icon: LayoutGrid },
    { id: 'register', label: 'Register', icon: Rocket },
    { id: 'company', label: 'My Company', icon: Building2 },
    { id: 'banking', label: 'Banking', icon: Landmark },
    { id: 'documents', label: 'Documents', icon: FolderLock },
    { id: 'bookkeeping', label: 'Bookkeeping', icon: BookOpenCheck },
    { id: 'tax', label: 'Tax Center', icon: ReceiptText },
    {
      id: 'addresses',
      label: 'Mailroom',
      icon: Mail,
      badge: unopenedMailCount > 0 ? unopenedMailCount : undefined,
    },
    { id: 'trademark', label: 'Trademark', icon: ShieldCheck },
    { id: 'campaigns', label: 'Campaigns', icon: Tag },
    { id: 'hub', label: 'Hub', icon: Library },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelect = (id: PageId) => {
    setActivePage(id);
    onCloseMobile();
  };

  const BrandMark = () => (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      className="text-[#121117] shrink-0"
      aria-hidden="true"
    >
      <path
        d="M12 2.5V21.5M3.77 7.25L20.23 16.75M20.23 7.25L3.77 16.75"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );

  const renderContent = (isExpanded: boolean) => (
    <div className="h-full flex flex-col bg-white border-r border-[#EFEFF5] select-none">
      {/* Brand Header */}
      <div
        className={`h-[68px] flex items-center shrink-0 ${
          isExpanded ? 'px-5 justify-between' : 'justify-center px-2'
        }`}
      >
        <button
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 cursor-pointer group"
          title="Foundpier"
        >
          <BrandMark />
          {isExpanded && (
            <span className="text-[16px] font-semibold tracking-tight text-[#121117] whitespace-nowrap">
              Foundpier
            </span>
          )}
        </button>

        {isExpanded && !mobileOpen && (
          <button
            onClick={onToggleExpand}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="hidden lg:flex p-1.5 rounded-lg text-[#8D909C] hover:text-[#121117] hover:bg-[#F4F5F9] cursor-pointer"
          >
            <PanelLeft className="w-[17px] h-[17px]" strokeWidth={1.7} />
          </button>
        )}

        {mobileOpen && (
          <button
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Multi-LLC Company Switcher */}
      <CompanySwitcher isExpanded={isExpanded} onAction={onCloseMobile} />

      {/* Nav List */}
      <nav
        className={`flex-1 overflow-y-auto py-2 space-y-1 ${isExpanded ? 'px-3.5' : 'px-2.5'}`}
        aria-label="Primary navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              title={!isExpanded ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`relative w-full flex items-center cursor-pointer transition-all ${
                isExpanded
                  ? 'h-[42px] px-4 rounded-full gap-3 text-[13.5px] font-medium'
                  : 'w-11 h-11 mx-auto justify-center rounded-full'
              } ${
                isActive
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
                  className={`flex items-center justify-center rounded-full bg-[#4F46E5] text-white text-[10px] font-semibold leading-none tabular-nums ${
                    isExpanded
                      ? 'min-w-[19px] h-[19px] px-1'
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

      {/* Footer Profile */}
      <div className={`shrink-0 py-4 space-y-3 ${isExpanded ? 'px-4' : 'px-2.5'}`}>
        {!isExpanded && (
          <button
            onClick={onToggleExpand}
            aria-label="Expand sidebar"
            title="Expand sidebar"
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
          <button
            onClick={() => handleSelect('settings')}
            title={currentUser ? `${currentUser.fullName} · ${currentUser.email}` : 'Settings'}
            className="flex items-center gap-3 min-w-0 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[13px] font-semibold shrink-0 shadow-sm bg-[#0EA5E9]">
              {getInitials(currentUser?.fullName || 'F')}
            </div>
            {isExpanded && (
              <div className="min-w-0 text-left">
                <p className="text-[13px] font-semibold text-[#121117] truncate leading-tight">
                  {currentUser?.fullName || 'Founder'}
                </p>
                <p className="text-[11.5px] text-[#8A8D98] truncate leading-tight mt-0.5">
                  {currentUser?.email || ''}
                </p>
              </div>
            )}
          </button>

          {isExpanded && (
            <button
              onClick={logout}
              title="Log out"
              aria-label="Log out"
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
    <>
      <div
        aria-hidden="true"
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          expanded ? 'w-[228px]' : 'w-[72px]'
        }`}
      />
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 h-dvh z-30 transition-all duration-200 ${
          expanded ? 'w-[228px]' : 'w-[72px]'
        }`}
      >
        {renderContent(expanded)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[256px] max-w-[85vw] h-full shadow-2xl z-10">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
