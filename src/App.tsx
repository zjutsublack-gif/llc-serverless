/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { CompanyProvider } from './context/CompanyContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { UserLayout } from './components/UserLayout';
import { AdminLayout } from './components/AdminLayout';
import { AuthScreen } from './components/AuthScreen';
import { LandingPage } from './components/LandingPage';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { RegisterHubPage } from './pages/RegisterHubPage';
import { MyCompanyPage } from './pages/MyCompanyPage';
import { BankingPage } from './pages/BankingPage';
import { DocumentsVaultPage } from './pages/DocumentsVaultPage';
import { BookkeepingPage } from './pages/BookkeepingPage';
import { TaxManagementPage } from './pages/TaxManagementPage';
import { MyAddressesPage } from './pages/MyAddressesPage';
import { TrademarkPage } from './pages/TrademarkPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { HubPage } from './pages/HubPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminFormationsPage } from './pages/admin/AdminFormationsPage';
import { AdminFormationDetailPage } from './pages/admin/AdminFormationDetailPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminTaxFilingsPage } from './pages/admin/AdminTaxFilingsPage';
import { AdminOtherRequestsPage } from './pages/admin/AdminOtherRequestsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const AppShell: React.FC = () => {
  const {
    authReady,
    isAuthenticated,
    isAdmin,
    activePage,
    setActivePage,
    toasts,
    dismissToast,
    deactivatedMessage,
  } = useApp();
  const [authView, setAuthView] = useState<'landing' | 'login' | 'signup'>('landing');

  // Strictly enforce layout-level route boundaries by role
  useEffect(() => {
    if (!isAuthenticated) return;
    setAuthView('landing');
    if (isAdmin && !activePage.startsWith('admin-')) {
      setActivePage('admin-formations');
    } else if (!isAdmin && activePage.startsWith('admin-')) {
      setActivePage('home');
    }
  }, [activePage, isAdmin, isAuthenticated, setActivePage]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F5F9] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#4F46E5] border-t-transparent animate-spin" />
          <p className="text-xs font-medium text-neutral-500">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authView !== 'landing' || deactivatedMessage) {
      return (
        <>
          <AuthScreen
            initialTab={deactivatedMessage ? 'login' : authView === 'signup' ? 'signup' : 'login'}
            onBack={() => setAuthView('landing')}
          />
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </>
      );
    }
    return (
      <>
        <LandingPage
          onOpenAuth={(mode) => {
            window.scrollTo(0, 0);
            setAuthView(mode);
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Dedicated Admin Portal Shell (NO user sidebar pages, NO CompanySwitcher)
  if (isAdmin) {
    const renderAdminPage = () => {
      switch (activePage) {
        case 'admin-formations':
          return <AdminFormationsPage />;
        case 'admin-formation-detail':
          return <AdminFormationDetailPage />;
        case 'admin-users':
          return <AdminUsersPage />;
        case 'admin-taxes':
          return <AdminTaxFilingsPage />;
        case 'admin-requests':
          return <AdminOtherRequestsPage />;
        case 'admin-settings':
          return <AdminSettingsPage />;
        default:
          return <AdminFormationsPage />;
      }
    };

    return (
      <>
        <AdminLayout>{renderAdminPage()}</AdminLayout>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Dedicated User Portal Shell (NO Admin link anywhere)
  const renderUserPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'register':
        return <RegisterHubPage />;
      case 'company':
        return <MyCompanyPage />;
      case 'banking':
        return <BankingPage />;
      case 'documents':
        return <DocumentsVaultPage />;
      case 'bookkeeping':
        return <BookkeepingPage />;
      case 'tax':
        return <TaxManagementPage />;
      case 'addresses':
        return <MyAddressesPage />;
      case 'trademark':
        return <TrademarkPage />;
      case 'campaigns':
        return <CampaignsPage />;
      case 'hub':
        return <HubPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <CompanyProvider>
      <UserLayout>{renderUserPage()}</UserLayout>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </CompanyProvider>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
