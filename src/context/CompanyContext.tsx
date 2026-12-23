import React, { createContext, useContext, useMemo } from 'react';
import { CompanyRecord } from '../types';
import { useApp } from './AppContext';

export interface CompanyContextValue {
  companies: CompanyRecord[];
  activeCompany: CompanyRecord | null;
  activeCompanyId: string;
  setActiveCompanyId: (id: string, options?: { silent?: boolean }) => void;
  loading: boolean;
  refreshCompanies: () => Promise<void>;
}

const CompanyContext = createContext<CompanyContextValue | null>(null);

export const CompanyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    userCompanies,
    activeCompany,
    activeCompanyId,
    setActiveCompanyId,
    companiesLoading,
    refreshCompanies,
  } = useApp();

  const value = useMemo<CompanyContextValue>(
    () => ({
      companies: userCompanies,
      activeCompany,
      activeCompanyId,
      setActiveCompanyId,
      loading: companiesLoading,
      refreshCompanies,
    }),
    [userCompanies, activeCompany, activeCompanyId, setActiveCompanyId, companiesLoading, refreshCompanies]
  );

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
};

export function useActiveCompany(): CompanyContextValue {
  const ctx = useContext(CompanyContext);
  if (!ctx) {
    throw new Error('useActiveCompany must be used inside CompanyProvider');
  }
  return ctx;
}
