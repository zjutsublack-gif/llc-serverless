import React, { Suspense, lazy } from 'react';
import { useApp } from '../context/AppContext';
import { CompanyProvider } from '../context/CompanyContext';
import { UserLayout } from './UserLayout';

const HomePage = lazy(() =>
  import('../pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const RegisterHubPage = lazy(() =>
  import('../pages/RegisterHubPage').then((m) => ({ default: m.RegisterHubPage }))
);
const MyCompanyPage = lazy(() =>
  import('../pages/MyCompanyPage').then((m) => ({ default: m.MyCompanyPage }))
);
const BankingPage = lazy(() =>
  import('../pages/BankingPage').then((m) => ({ default: m.BankingPage }))
);
const DocumentsVaultPage = lazy(() =>
  import('../pages/DocumentsVaultPage').then((m) => ({ default: m.DocumentsVaultPage }))
);
const BookkeepingPage = lazy(() =>
  import('../pages/BookkeepingPage').then((m) => ({ default: m.BookkeepingPage }))
);
const TaxManagementPage = lazy(() =>
  import('../pages/TaxManagementPage').then((m) => ({ default: m.TaxManagementPage }))
);
const MyAddressesPage = lazy(() =>
  import('../pages/MyAddressesPage').then((m) => ({ default: m.MyAddressesPage }))
);
const TrademarkPage = lazy(() =>
  import('../pages/TrademarkPage').then((m) => ({ default: m.TrademarkPage }))
);
const CampaignsPage = lazy(() =>
  import('../pages/CampaignsPage').then((m) => ({ default: m.CampaignsPage }))
);
const HubPage = lazy(() =>
  import('../pages/HubPage').then((m) => ({ default: m.HubPage }))
);
const SettingsPage = lazy(() =>
  import('../pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const PageFallback: React.FC = () => (
  <div className="min-h-[40vh] flex items-center justify-center">
    <div className="w-6 h-6 rounded-full border-2 border-[#4F46E5] border-t-transparent animate-spin" />
  </div>
);

export const UserPortal: React.FC = () => {
  const { activePage } = useApp();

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
      <UserLayout>
        <Suspense fallback={<PageFallback />}>{renderUserPage()}</Suspense>
      </UserLayout>
    </CompanyProvider>
  );
};

export default UserPortal;
