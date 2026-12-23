import React, { Suspense, lazy } from 'react';
import { useApp } from '../context/AppContext';
import { AdminLayout } from './AdminLayout';

const AdminFormationsPage = lazy(() =>
  import('../pages/admin/AdminFormationsPage').then((m) => ({ default: m.AdminFormationsPage }))
);
const AdminFormationDetailPage = lazy(() =>
  import('../pages/admin/AdminFormationDetailPage').then((m) => ({
    default: m.AdminFormationDetailPage,
  }))
);
const AdminUsersPage = lazy(() =>
  import('../pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminTaxFilingsPage = lazy(() =>
  import('../pages/admin/AdminTaxFilingsPage').then((m) => ({ default: m.AdminTaxFilingsPage }))
);
const AdminOtherRequestsPage = lazy(() =>
  import('../pages/admin/AdminOtherRequestsPage').then((m) => ({
    default: m.AdminOtherRequestsPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('../pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

const AdminPageFallback: React.FC = () => (
  <div className="min-h-[40vh] flex items-center justify-center">
    <div className="w-6 h-6 rounded-full border-2 border-[#4F46E5] border-t-transparent animate-spin" />
  </div>
);

export const AdminPortal: React.FC = () => {
  const { activePage } = useApp();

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
    <AdminLayout>
      <Suspense fallback={<AdminPageFallback />}>{renderAdminPage()}</Suspense>
    </AdminLayout>
  );
};

export default AdminPortal;
