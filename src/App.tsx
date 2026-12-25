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

  let content: React.ReactNode;

  if (!authReady) {
    content = <div className="min-h-screen bg-[#f4f5f9]" aria-hidden="true" />;
  } else if (!isAuthenticated) {
    if (authView !== 'landing' || deactivatedMessage) {
      content = (
        <>
          <Suspense fallback={<FoundpierPreloader hold />}>
            <AuthScreen
              initialTab={deactivatedMessage ? 'login' : authView === 'signup' ? 'signup' : 'login'}
              onBack={() => setAuthView('landing')}
            />
          </Suspense>
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </>
      );
    } else {
      content = (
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
  } else if (isAdmin) {
    // Dedicated Admin Portal Shell (loaded only for admins)
    content = (
      <>
        <Suspense fallback={<FoundpierPreloader hold />}>
          <AdminPortal />
        </Suspense>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  } else {
    // Dedicated User Portal Shell (loaded only for authenticated users)
    content = (
      <>
        <Suspense fallback={<FoundpierPreloader hold />}>
          <UserPortal />
        </Suspense>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      {content}
      <FoundpierPreloader ready={authReady} />
    </>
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
