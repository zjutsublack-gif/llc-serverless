/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { ToastContainer } from './components/ToastContainer';
import { FoundpierPreloader } from './components/FoundpierPreloader';

const loadAuthScreen = () => import('./components/AuthScreen');
const AuthScreen = lazy(() =>
  loadAuthScreen().then((m) => ({ default: m.AuthScreen }))
);
const UserPortal = lazy(() => import('./components/UserPortal'));
const AdminPortal = lazy(() => import('./components/AdminPortal'));

let authPreloaded = false;
const preloadAuthScreen = () => {
  if (authPreloaded) return;
  authPreloaded = true;
  void loadAuthScreen();
};

const ShellLoader: React.FC = () => (
  <div className="min-h-screen bg-[#F4F5F9] flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-[#4F46E5] border-t-transparent animate-spin" />
      <p className="text-xs font-medium text-neutral-500">Loading workspace...</p>
    </div>
  </div>
);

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
    return <ShellLoader />;
  }

  if (!isAuthenticated) {
    if (authView !== 'landing' || deactivatedMessage) {
      return (
        <>
          <Suspense fallback={<ShellLoader />}>
            <AuthScreen
              initialTab={deactivatedMessage ? 'login' : authView === 'signup' ? 'signup' : 'login'}
              onBack={() => setAuthView('landing')}
            />
          </Suspense>
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </>
      );
    }
    return (
      <>
        <LandingPage
          onPreloadAuth={preloadAuthScreen}
          onOpenAuth={(mode) => {
            window.scrollTo(0, 0);
            setAuthView(mode);
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Dedicated Admin Portal Shell (loaded only for admins)
  if (isAdmin) {
    return (
      <>
        <Suspense fallback={<ShellLoader />}>
          <AdminPortal />
        </Suspense>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Dedicated User Portal Shell (loaded only for authenticated users)
  return (
    <>
      <Suspense fallback={<ShellLoader />}>
        <UserPortal />
      </Suspense>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
        <FoundpierPreloader />
      </AppProvider>
    </ErrorBoundary>
  );
}
