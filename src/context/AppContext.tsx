import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { deleteApp, initializeApp } from 'firebase/app';
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import {
  ADMIN_EMAIL,
  activeFirebaseConfig,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
  storage,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  BankAccountType,
  BankCredentialStatus,
  BookkeepingEntry,
  BookkeepingStatus,
  Campaign,
  CompanyBankAccount,
  CompanyRecord,
  DocumentRecord,
  DocumentType,
  FormationStatus,
  MailItem,
  MailStatus,
  OperationType,
  PageId,
  PlatformSettings,
  ServiceRequest,
  ServiceRequestStatus,
  ServiceRequestType,
  StructuredAddress,
  TaxDeadline,
  TaxStatus,
  ToastItem,
  TrademarkRequest,
  UserAccountStatus,
  UserProfile,
  UserRole,
  WizardDraft,
} from '../types';
import { DEFAULT_PLATFORM_SETTINGS, VALID_PROMO_CODE } from '../data/constants';
import { generateId, makeReferralCode, todayIsoDate } from '../lib/utils';
import {
  deleteFileBlob,
  getFileBlob,
  getMimeTypeFromName,
  saveFileBlob,
} from '../lib/fileStore';
import {
  deleteFileChunksFromFirestore,
  downloadFileBlobFromFirestore,
  uploadFileChunksToFirestore,
} from '../lib/cloudFiles';

const WIZARD_DRAFT_KEY = 'foundra_wizard_draft_v1';
const SESSION_KEY = 'foundra_active_session_v1';
const ACTIVE_COMPANY_KEY_PREFIX = 'foundra_active_company_';
const PLATFORM_SETTINGS_DOC = 'global';

function formatStructuredAddress(addr: StructuredAddress | null | undefined): string | null {
  if (!addr) return null;
  const street = addr.street.trim();
  const city = addr.city.trim();
  const state = addr.state.trim();
  const zip = addr.zip.trim();
  const label = (addr.label || '').trim();
  if (!street) return null;
  const cityStateZip = [city, [state, zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return [label, street, cityStateZip].filter(Boolean).join(', ');
}

function readInitialCompanyFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('company') || '';
  } catch {
    return '';
  }
}

function readAdminFormationIdFromPath(): string {
  try {
    const match = window.location.pathname.match(/^\/admin\/formations\/([^/]+)/);
    return match ? decodeURIComponent(match[1]) : '';
  } catch {
    return '';
  }
}

function syncCompanyIdToUrl(companyId: string) {
  try {
    if (window.location.pathname.startsWith('/admin/')) return;
    const url = new URL(window.location.href);
    if (companyId) {
      url.searchParams.set('company', companyId);
    } else {
      url.searchParams.delete('company');
    }
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history API restrictions
  }
}

function readStoredCompanyId(uid: string): string {
  try {
    return localStorage.getItem(`${ACTIVE_COMPANY_KEY_PREFIX}${uid}`) || '';
  } catch {
    return '';
  }
}

function writeStoredCompanyId(uid: string, companyId: string) {
  try {
    if (companyId) {
      localStorage.setItem(`${ACTIVE_COMPANY_KEY_PREFIX}${uid}`, companyId);
    } else {
      localStorage.removeItem(`${ACTIVE_COMPANY_KEY_PREFIX}${uid}`);
    }
  } catch {
    // Ignore storage errors
  }
}

function createInitialWizardDraft(user: UserProfile | null, settings: PlatformSettings): WizardDraft {
  const firstEnabledState = settings.states.find((s) => s.enabled)?.state || 'Wyoming';
  const defaultPlan =
    settings.plans.find((p) => p.recommended && p.enabled)?.id ||
    settings.plans.find((p) => p.enabled)?.id ||
    'growth';
  try {
    const raw = localStorage.getItem(WIZARD_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WizardDraft;
      return {
        ...parsed,
        fullName: parsed.fullName || user?.fullName || '',
        email: parsed.email || user?.email || '',
        country: parsed.country || user?.country || 'United States',
        state: parsed.state || firstEnabledState,
        planId: parsed.planId || defaultPlan,
      };
    }
  } catch {
    // Ignore
  }
  return {
    step: 1,
    fullName: user?.fullName || '',
    email: user?.email || '',
    phoneCode: '+1',
    phone: '',
    country: user?.country || 'United States',
    address: '',
    dob: '1993-04-18',
    entityType: 'LLC',
    companyName: '',
    altName: '',
    suffix: 'LLC',
    industry: 'Software & SaaS',
    description: '',
    memberCount: 1,
    members: [{ name: user?.fullName || '', email: user?.email || '', ownership: 100 }],
    state: firstEnabledState,
    planId: defaultPlan,
    promoCode: '',
    promoApplied: false,
    termsAccepted: false,
  };
}

interface AppContextValue {
  // Navigation
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedAdminFormationId: string;
  openAdminFormationDetail: (companyId: string) => void;
  backToAdminFormations: () => void;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;
  activeJurisdiction: 'US' | 'UK' | 'EE';
  setActiveJurisdiction: (j: 'US' | 'UK' | 'EE') => void;

  // Auth & Connection
  authReady: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  mode: 'firebase';
  firebaseStatus: 'connected' | 'offline';
  currentUser: UserProfile | null;
  deactivatedMessage: string;
  clearDeactivatedMessage: () => void;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;

  // Platform Settings (plans, state fees, EIN/ITIN prices, US banks catalog)
  platformSettings: PlatformSettings;
  savePlatformSettings: (next: PlatformSettings) => Promise<void>;

  // Company Workspace Switcher state (used ONLY in UserLayout)
  userCompanies: CompanyRecord[];
  activeCompany: CompanyRecord | null;
  activeCompanyId: string;
  setActiveCompanyId: (id: string, options?: { silent?: boolean }) => void;
  companiesLoading: boolean;
  refreshCompanies: () => Promise<void>;

  // Global & Scoped Collections
  allUsers: UserProfile[];
  allCompanies: CompanyRecord[];
  allDocuments: DocumentRecord[];
  allMailItems: MailItem[];
  allTaxDeadlines: TaxDeadline[];
  allBookkeepingEntries: BookkeepingEntry[];
  allTrademarks: TrademarkRequest[];
  allServiceRequests: ServiceRequest[];
  allBankAccounts: CompanyBankAccount[];
  campaigns: Campaign[];

  // Scoped strictly to activeCompanyId for User Portal views
  userDocuments: DocumentRecord[];
  userMailItems: MailItem[];
  userTaxDeadlines: TaxDeadline[];
  userBookkeepingEntries: BookkeepingEntry[];
  trademarkRequests: TrademarkRequest[];
  userServiceRequests: ServiceRequest[];
  userBankAccounts: CompanyBankAccount[];

  // Wizard state
  wizardDraft: WizardDraft;
  updateWizardDraft: (patch: Partial<WizardDraft>) => void;
  resetWizardDraft: () => void;
  submitCompanyApplication: () => Promise<CompanyRecord>;

  // User Mutations
  updateProfileSettings: (
    patch: Partial<
      Pick<UserProfile, 'fullName' | 'phone' | 'country' | 'twoFactorEnabled' | 'taxRemindersEnabled'>
    >
  ) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  requestMailAction: (mailId: string, status: MailStatus) => Promise<void>;
  toggleTaxReminder: (taxId: string) => Promise<void>;
  uploadUserDocument: (payload: {
    companyId: string;
    ownerId: string;
    companyName: string;
    title: string;
    type: DocumentType;
    file?: File | null;
    fileName?: string;
    fileSize?: string;
  }) => Promise<DocumentRecord>;
  loadDocumentFile: (
    docRec: Pick<DocumentRecord, 'id' | 'fileName' | 'fileUrl' | 'storageMode' | 'hasCloudFile'>
  ) => Promise<{ blob: Blob | null; url: string | null; mimeType: string }>;
  addBookkeepingEntry: (payload: {
    month: string;
    revenue: number;
    expenses: number;
    pendingItems?: number;
    status?: BookkeepingStatus;
  }) => Promise<void>;
  decrementBookkeepingPending: (entryId: string) => Promise<void>;
  submitTrademarkRequest: (payload: {
    markName: string;
    niceClass: string;
    description: string;
  }) => Promise<void>;
  submitServiceRequest: (payload: {
    type: ServiceRequestType;
    companyId: string;
    companyName: string;
    price: number;
    bankType?: BankAccountType;
    bankName?: string;
    formFields: Record<string, string>;
    attachmentFile?: File | null;
  }) => Promise<ServiceRequest>;

  // Admin Mutations
  adminUpdateCompany: (
    companyId: string,
    patch: { status?: FormationStatus; ein?: string; formationDate?: string }
  ) => Promise<void>;
  adminSaveCompanyAddresses: (
    companyId: string,
    raDetails: StructuredAddress | null,
    vaDetails: StructuredAddress | null
  ) => Promise<void>;
  adminDeleteDocument: (docId: string) => Promise<void>;
  adminUpsertBankAccount: (payload: {
    id?: string;
    ownerId: string;
    companyId: string;
    bankId: string;
    bankName: string;
    bankType: BankAccountType;
    loginEmail: string;
    loginPassword: string;
    status: BankCredentialStatus;
    notes: string;
  }) => Promise<CompanyBankAccount>;
  adminDeleteBankAccount: (accountId: string) => Promise<void>;
  adminCreateUserAccount: (payload: {
    fullName: string;
    email: string;
    tempPassword: string;
    role: UserRole;
  }) => Promise<UserProfile>;
  adminToggleUserStatus: (uid: string, nextStatus: UserAccountStatus) => Promise<void>;
  adminUpsertTaxFiling: (
    payload: {
      id?: string;
      ownerId: string;
      companyId: string;
      title: string;
      form: string;
      jurisdiction: string;
      taxYear: string;
      dueDate: string;
      status: TaxStatus;
      description: string;
      adminNotes: string;
    },
    file?: File | null
  ) => Promise<void>;
  adminUpdateServiceRequest: (
    requestId: string,
    patch: { status: ServiceRequestStatus; adminNotes: string },
    deliverableFile?: File | null
  ) => Promise<void>;
  adminUpdateTrademarkRequest: (
    requestId: string,
    patch: { status: TrademarkRequest['status']; adminNotes: string },
    deliverableFile?: File | null
  ) => Promise<void>;
  adminUpdateBookkeepingRequest: (
    entryId: string,
    patch: { status: BookkeepingStatus; adminNotes: string },
    deliverableFile?: File | null
  ) => Promise<void>;
  adminUpdateMailRequest: (
    mailId: string,
    patch: { status: MailStatus; adminNotes: string },
    deliverableFile?: File | null
  ) => Promise<void>;

  // Toasts
  toasts: ToastItem[];
  pushToast: (title: string, message?: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePageState] = useState<PageId>(() => {
    const detailId = readAdminFormationIdFromPath();
    if (detailId) return 'admin-formation-detail';
    if (window.location.pathname === '/admin/users') return 'admin-users';
    if (window.location.pathname === '/admin/taxes') return 'admin-taxes';
    if (window.location.pathname === '/admin/requests') return 'admin-requests';
    if (window.location.pathname === '/admin/settings') return 'admin-settings';
    if (window.location.pathname.startsWith('/admin')) return 'admin-formations';
    return 'home';
  });
  const [selectedAdminFormationId, setSelectedAdminFormationId] = useState<string>(() =>
    readAdminFormationIdFromPath()
  );
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeJurisdiction, setActiveJurisdiction] = useState<'US' | 'UK' | 'EE'>('US');

  const [mode] = useState<'firebase'>('firebase');
  const [firebaseStatus, setFirebaseStatus] = useState<'connected' | 'offline'>(
    isFirebaseConfigured ? 'connected' : 'offline'
  );
  const [authReady, setAuthReady] = useState(false);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [deactivatedMessage, setDeactivatedMessage] = useState('');
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [rawActiveCompanyId, setRawActiveCompanyId] = useState<string>(() =>
    readInitialCompanyFromUrl()
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Dynamic Platform Settings
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);

  // Firebase-synced arrays (strictly empty until loaded from Firestore)
  const [fbUsers, setFbUsers] = useState<UserProfile[]>([]);
  const [fbCompanies, setFbCompanies] = useState<CompanyRecord[]>([]);
  const [fbDocuments, setFbDocuments] = useState<DocumentRecord[]>([]);
  const [fbMailItems, setFbMailItems] = useState<MailItem[]>([]);
  const [fbTaxDeadlines, setFbTaxDeadlines] = useState<TaxDeadline[]>([]);
  const [fbBookkeepingEntries, setFbBookkeepingEntries] = useState<BookkeepingEntry[]>([]);
  const [fbCampaigns, setFbCampaigns] = useState<Campaign[]>([]);
  const [fbTrademarks, setFbTrademarks] = useState<TrademarkRequest[]>([]);
  const [fbServiceRequests, setFbServiceRequests] = useState<ServiceRequest[]>([]);
  const [fbBankAccounts, setFbBankAccounts] = useState<CompanyBankAccount[]>([]);

  const [wizardDraft, setWizardDraft] = useState<WizardDraft>(() =>
    createInitialWizardDraft(null, DEFAULT_PLATFORM_SETTINGS)
  );

  const pushToast = useCallback(
    (title: string, message?: string, type: ToastItem['type'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearDeactivatedMessage = useCallback(() => setDeactivatedMessage(''), []);

  // Sync URL paths cleanly for Admin Portal
  const setActivePage = useCallback((page: PageId) => {
    setActivePageState(page);
    try {
      if (page === 'admin-formations') {
        window.history.pushState({}, '', '/admin/formations');
        setSelectedAdminFormationId('');
      } else if (page === 'admin-users') {
        window.history.pushState({}, '', '/admin/users');
      } else if (page === 'admin-taxes') {
        window.history.pushState({}, '', '/admin/taxes');
      } else if (page === 'admin-requests') {
        window.history.pushState({}, '', '/admin/requests');
      } else if (page === 'admin-settings') {
        window.history.pushState({}, '', '/admin/settings');
      } else if (page !== 'admin-formation-detail' && window.location.pathname.startsWith('/admin')) {
        window.history.pushState({}, '', '/');
      }
    } catch {
      // Ignore history API restrictions
    }
  }, []);

  const openAdminFormationDetail = useCallback((companyId: string) => {
    setSelectedAdminFormationId(companyId);
    setActivePageState('admin-formation-detail');
    try {
      window.history.pushState({}, '', `/admin/formations/${encodeURIComponent(companyId)}`);
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const backToAdminFormations = useCallback(() => {
    setSelectedAdminFormationId('');
    setActivePage('admin-formations');
  }, [setActivePage]);

  // Listen to browser Back/Forward buttons for /admin/formations/:companyId
  useEffect(() => {
    const onPopState = () => {
      const detailId = readAdminFormationIdFromPath();
      if (detailId) {
        setSelectedAdminFormationId(detailId);
        setActivePageState('admin-formation-detail');
      } else if (window.location.pathname === '/admin/users') {
        setActivePageState('admin-users');
      } else if (window.location.pathname === '/admin/taxes') {
        setActivePageState('admin-taxes');
      } else if (window.location.pathname === '/admin/requests') {
        setActivePageState('admin-requests');
      } else if (window.location.pathname === '/admin/settings') {
        setActivePageState('admin-settings');
      } else if (window.location.pathname.startsWith('/admin')) {
        setSelectedAdminFormationId('');
        setActivePageState('admin-formations');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Persist wizard draft
  useEffect(() => {
    try {
      localStorage.setItem(WIZARD_DRAFT_KEY, JSON.stringify(wizardDraft));
    } catch {
      // Ignore
    }
  }, [wizardDraft]);

  // Check Firestore connection on startup
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setFirebaseStatus('offline');
      return;
    }
    testFirestoreConnection().then((status) => setFirebaseStatus(status));
  }, []);

  // Strict single-email Admin check
  const isAdmin = Boolean(
    currentUser &&
      currentUser.role === 'admin' &&
      currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  // Load company-scoped Firestore collections strictly filtered by ownerId + companyId for standard users
  const loadCompanyScopedFirebaseData = useCallback(
    async (profile: UserProfile, targetCompanyId: string) => {
      if (!db) return;
      const isAdm =
        profile.role === 'admin' &&
        profile.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      if (isAdm) return; // Admin uses global real-time listeners

      if (!targetCompanyId) {
        setFbDocuments([]);
        setFbMailItems([]);
        setFbTaxDeadlines([]);
        setFbBookkeepingEntries([]);
        setFbTrademarks([]);
        setFbBankAccounts([]);
        return;
      }

      try {
        const [docSnap, mailSnap, taxSnap, bkSnap, tmSnap, bankSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'documents'),
              where('ownerId', '==', profile.uid),
              where('companyId', '==', targetCompanyId),
              limit(100)
            )
          ),
          getDocs(
            query(
              collection(db, 'mail_items'),
              where('ownerId', '==', profile.uid),
              where('companyId', '==', targetCompanyId),
              limit(100)
            )
          ),
          getDocs(
            query(
              collection(db, 'tax_deadlines'),
              where('ownerId', '==', profile.uid),
              where('companyId', '==', targetCompanyId),
              limit(100)
            )
          ),
          getDocs(
            query(
              collection(db, 'bookkeeping_entries'),
              where('ownerId', '==', profile.uid),
              where('companyId', '==', targetCompanyId),
              limit(100)
            )
          ),
          getDocs(
            query(
              collection(db, 'trademark_requests'),
              where('ownerId', '==', profile.uid),
              where('companyId', '==', targetCompanyId),
              limit(100)
            )
          ),
          getDocs(
            query(
              collection(db, 'bank_accounts'),
              where('ownerId', '==', profile.uid),
              where('companyId', '==', targetCompanyId),
              limit(50)
            )
          ),
        ]);
        setFbDocuments(
          docSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentRecord, 'id'>) }))
        );
        setFbMailItems(
          mailSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MailItem, 'id'>) }))
        );
        setFbTaxDeadlines(
          taxSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TaxDeadline, 'id'>) }))
        );
        setFbBookkeepingEntries(
          bkSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookkeepingEntry, 'id'>) }))
        );
        setFbTrademarks(
          tmSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TrademarkRequest, 'id'>) }))
        );
        setFbBankAccounts(
          bankSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CompanyBankAccount, 'id'>) }))
        );
      } catch (error) {
        console.error('Error loading scoped company data:', error);
      }
    },
    []
  );

  const loadFirebaseCollections = useCallback(
    async (profile: UserProfile) => {
      if (!db) return;
      setCompaniesLoading(true);
      const isAdm =
        profile.role === 'admin' &&
        profile.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      try {
        // Load Platform Settings for everyone
        try {
          const settingsSnap = await getDoc(doc(db, 'platform_settings', PLATFORM_SETTINGS_DOC));
          if (settingsSnap.exists()) {
            const loaded = settingsSnap.data() as Partial<PlatformSettings>;
            setPlatformSettings({
              ...DEFAULT_PLATFORM_SETTINGS,
              ...loaded,
              states: loaded.states && loaded.states.length > 0 ? loaded.states : DEFAULT_PLATFORM_SETTINGS.states,
              plans: loaded.plans && loaded.plans.length > 0 ? loaded.plans : DEFAULT_PLATFORM_SETTINGS.plans,
              banks: loaded.banks && loaded.banks.length > 0 ? loaded.banks : DEFAULT_PLATFORM_SETTINGS.banks,
            });
          }
        } catch {
          // Keep defaults if not yet created
        }

        if (!isAdm) {
          const compSnap = await getDocs(
            query(collection(db, 'companies'), where('ownerId', '==', profile.uid), limit(50))
          );
          const comps: CompanyRecord[] = compSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CompanyRecord, 'id'>),
          }));
          setFbCompanies(comps);

          const urlCompany = readInitialCompanyFromUrl();
          const storedCompany = readStoredCompanyId(profile.uid);
          const preferred =
            comps.find((c) => c.id === urlCompany)?.id ||
            comps.find((c) => c.id === storedCompany)?.id ||
            comps[0]?.id ||
            '';

          setRawActiveCompanyId(preferred);
          writeStoredCompanyId(profile.uid, preferred);
          syncCompanyIdToUrl(preferred);

          await loadCompanyScopedFirebaseData(profile, preferred);

          // Load user's service requests (EIN, ITIN, Banking)
          const srSnap = await getDocs(
            query(collection(db, 'service_requests'), where('ownerId', '==', profile.uid), limit(100))
          );
          setFbServiceRequests(
            srSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceRequest, 'id'>) }))
          );

          setFbUsers([profile]);
        }

        // Live active campaigns from Firestore only (no demo fallback)
        try {
          const campSnap = await getDocs(
            query(collection(db, 'campaigns'), where('active', '==', true), limit(50))
          );
          setFbCampaigns(
            campSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Campaign, 'id'>) }))
          );
        } catch {
          setFbCampaigns([]);
        }
      } catch (error) {
        console.error('Error loading workspace collections:', error);
      } finally {
        setCompaniesLoading(false);
      }
    },
    [loadCompanyScopedFirebaseData]
  );

  const refreshCompanies = useCallback(async () => {
    if (!currentUser || !db) return;
    await loadFirebaseCollections(currentUser);
  }, [currentUser, loadFirebaseCollections]);

  const profileSyncInFlightRef = useRef<Map<string, Promise<UserProfile>>>(new Map());

  const ensureFirebaseUserProfile = useCallback((u: FirebaseUser, preferredName?: string): Promise<UserProfile> => {
    const existingPromise = profileSyncInFlightRef.current.get(u.uid);
    if (existingPromise) {
      return existingPromise;
    }

    const promise = (async () => {
      if (!db) throw new Error('Firestore not initialized');
      const userRef = doc(db, 'users', u.uid);
      let snap;
      try {
        snap = await getDoc(userRef);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
          handleFirestoreError(err, OperationType.GET, `users/${u.uid}`);
        }
        throw err;
      }
      const now = new Date().toISOString();
      const isAdminEmail = u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      const isBootstrappedAdmin = Boolean(u.emailVerified && isAdminEmail);

      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        const effectiveRole: UserRole = isBootstrappedAdmin ? 'admin' : 'user';
        if (data.role !== effectiveRole && isBootstrappedAdmin) {
          try {
            await updateDoc(userRef, { role: 'admin', updatedAt: now });
          } catch (err) {
            console.warn('Unable to upgrade admin role field:', err);
          }
        }
        return {
          ...data,
          role: effectiveRole,
          accountStatus: data.accountStatus || 'Active',
        };
      }

      const displayName = (preferredName || u.displayName || u.email?.split('@')[0] || 'Founder')
        .trim()
        .slice(0, 120) || 'Founder';
      const newProfile: UserProfile = {
        uid: u.uid,
        fullName: displayName,
        email: (u.email || '').trim().slice(0, 180),
        phone: '',
        country: 'United States',
        role: isBootstrappedAdmin ? 'admin' : 'user',
        accountStatus: 'Active',
        referralCode: makeReferralCode(displayName).slice(0, 32),
        referralCount: 0,
        referralCredits: 0,
        twoFactorEnabled: false,
        taxRemindersEnabled: true,
        createdAt: now,
        updatedAt: now,
      };
      try {
        await setDoc(userRef, newProfile);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
          handleFirestoreError(err, OperationType.CREATE, `users/${u.uid}`);
        }
        throw err;
      }
      return newProfile;
    })();

    profileSyncInFlightRef.current.set(u.uid, promise);
    promise.finally(() => {
      if (profileSyncInFlightRef.current.get(u.uid) === promise) {
        profileSyncInFlightRef.current.delete(u.uid);
      }
    });
    return promise;
  }, []);

  // Strict Live Firebase Auth listener
  useEffect(() => {
    if (!auth) {
      setCurrentUser(null);
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setFbUser(u);
        try {
          const profile = await ensureFirebaseUserProfile(u);

          // Block deactivated accounts immediately
          if (profile.accountStatus === 'Deactivated' && profile.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
            setDeactivatedMessage('Your account has been deactivated. Please contact support to restore access.');
            setCurrentUser(null);
            setFbUser(null);
            if (auth) {
              await signOut(auth);
            }
            setAuthReady(true);
            return;
          }

          setDeactivatedMessage('');
          setCurrentUser(profile);
          setWizardDraft((prev) => ({
            ...prev,
            fullName: prev.fullName || profile.fullName,
            email: prev.email || profile.email,
          }));

          const adm =
            profile.role === 'admin' &&
            profile.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

          if (adm) {
            setActivePageState((curr) =>
              curr.startsWith('admin-') ? curr : 'admin-formations'
            );
          } else {
            setActivePageState((curr) =>
              curr.startsWith('admin-') ? 'home' : curr
            );
          }

          if (
            u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
            !u.emailVerified
          ) {
            pushToast(
              'Verify admin email',
              `Sign in with Google using ${ADMIN_EMAIL} to unlock the live Admin Portal.`,
              'info'
            );
          }
          await loadFirebaseCollections(profile);
        } catch (err) {
          console.error('Firebase profile sync failed:', err);
          setFbUser(null);
          setCurrentUser(null);
          pushToast(
            'Unable to sync account',
            err instanceof Error ? err.message : 'Check Firestore connection and sign in again.',
            'error'
          );
        }
      } else {
        setFbUser(null);
        setCurrentUser(null);
        setFbUsers([]);
        setFbCompanies([]);
        setFbDocuments([]);
        setFbMailItems([]);
        setFbTaxDeadlines([]);
        setFbBookkeepingEntries([]);
        setFbTrademarks([]);
        setFbServiceRequests([]);
        setFbBankAccounts([]);
        setRawActiveCompanyId('');
        syncCompanyIdToUrl('');
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [ensureFirebaseUserProfile, loadFirebaseCollections, pushToast]);

  // Live real-time Firestore listeners
  useEffect(() => {
    if (mode !== 'firebase' || !db || !currentUser) return;
    const firestoreDb = db;
    const unsubs: Array<() => void> = [];

    // Live platform settings listener for ALL authenticated users
    unsubs.push(
      onSnapshot(
        doc(firestoreDb, 'platform_settings', PLATFORM_SETTINGS_DOC),
        (snap) => {
          if (snap.exists()) {
            const loaded = snap.data() as Partial<PlatformSettings>;
            setPlatformSettings({
              ...DEFAULT_PLATFORM_SETTINGS,
              ...loaded,
              states: loaded.states && loaded.states.length > 0 ? loaded.states : DEFAULT_PLATFORM_SETTINGS.states,
              plans: loaded.plans && loaded.plans.length > 0 ? loaded.plans : DEFAULT_PLATFORM_SETTINGS.plans,
              banks: loaded.banks && loaded.banks.length > 0 ? loaded.banks : DEFAULT_PLATFORM_SETTINGS.banks,
            });
          }
        },
        (err) => console.warn('Platform settings listener:', err.message)
      )
    );

    if (isAdmin) {
      unsubs.push(
        onSnapshot(
          query(collection(firestoreDb, 'companies'), limit(200)),
          (snap) => {
            setFbCompanies(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CompanyRecord, 'id'>) }))
            );
          },
          (err) => console.error('Live companies listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'users'), limit(200)),
          (snap) => {
            setFbUsers(snap.docs.map((d) => d.data() as UserProfile));
          },
          (err) => console.error('Live users listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'documents'), limit(300)),
          (snap) => {
            setFbDocuments(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentRecord, 'id'>) }))
            );
          },
          (err) => console.error('Live documents listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'mail_items'), limit(200)),
          (snap) => {
            setFbMailItems(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MailItem, 'id'>) }))
            );
          },
          (err) => console.error('Live mail listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'tax_deadlines'), limit(200)),
          (snap) => {
            setFbTaxDeadlines(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TaxDeadline, 'id'>) }))
            );
          },
          (err) => console.error('Live tax listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'bookkeeping_entries'), limit(200)),
          (snap) => {
            setFbBookkeepingEntries(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookkeepingEntry, 'id'>) }))
            );
          },
          (err) => console.error('Live bookkeeping listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'trademark_requests'), limit(200)),
          (snap) => {
            setFbTrademarks(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TrademarkRequest, 'id'>) }))
            );
          },
          (err) => console.error('Live trademarks listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'service_requests'), limit(200)),
          (snap) => {
            setFbServiceRequests(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceRequest, 'id'>) }))
            );
          },
          (err) => console.error('Live service requests listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'bank_accounts'), limit(200)),
          (snap) => {
            setFbBankAccounts(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CompanyBankAccount, 'id'>) }))
            );
          },
          (err) => console.error('Live bank accounts listener error:', err)
        )
      );
    } else {
      // Founders listen live to own companies, service requests, and account status
      unsubs.push(
        onSnapshot(
          query(collection(firestoreDb, 'companies'), where('ownerId', '==', currentUser.uid), limit(50)),
          (snap) => {
            setFbCompanies(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CompanyRecord, 'id'>) }))
            );
          },
          (err) => console.error('Live user companies listener error:', err)
        ),
        onSnapshot(
          query(collection(firestoreDb, 'service_requests'), where('ownerId', '==', currentUser.uid), limit(100)),
          (snap) => {
            setFbServiceRequests(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceRequest, 'id'>) }))
            );
          },
          (err) => console.error('Live user service requests listener error:', err)
        ),
        onSnapshot(
          doc(firestoreDb, 'users', currentUser.uid),
          async (snap) => {
            if (snap.exists()) {
              const latest = snap.data() as UserProfile;
              if (latest.accountStatus === 'Deactivated' && auth) {
                setDeactivatedMessage('Your account has been deactivated. Please contact support to restore access.');
                await signOut(auth);
              }
            }
          },
          (err) => console.error('Live user status listener error:', err)
        )
      );
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [currentUser, isAdmin, mode]);

  // Live Firestore collections (zero demo fallback)
  const allUsers = fbUsers;
  const allCompanies = fbCompanies;
  const allDocuments = fbDocuments;
  const allMailItems = fbMailItems;
  const allTaxDeadlines = fbTaxDeadlines;
  const allBookkeepingEntries = fbBookkeepingEntries;
  const campaigns = fbCampaigns;
  const allTrademarks = fbTrademarks;
  const allServiceRequests = fbServiceRequests;
  const allBankAccounts = fbBankAccounts;

  // User Portal companies strictly owned by currentUser.uid
  const userCompanies = useMemo(() => {
    if (!currentUser || isAdmin) return [];
    return allCompanies.filter((c) => c.ownerId === currentUser.uid);
  }, [allCompanies, currentUser, isAdmin]);

  const activeCompany = useMemo(() => {
    if (userCompanies.length === 0) return null;
    return userCompanies.find((c) => c.id === rawActiveCompanyId) || userCompanies[0];
  }, [rawActiveCompanyId, userCompanies]);

  const activeCompanyId = activeCompany?.id || '';

  useEffect(() => {
    if (!currentUser || isAdmin || userCompanies.length === 0) return;
    const urlId = readInitialCompanyFromUrl();
    const storedId = readStoredCompanyId(currentUser.uid);
    const valid =
      userCompanies.find((c) => c.id === rawActiveCompanyId)?.id ||
      userCompanies.find((c) => c.id === urlId)?.id ||
      userCompanies.find((c) => c.id === storedId)?.id ||
      userCompanies[0].id;
    if (valid !== rawActiveCompanyId) {
      setRawActiveCompanyId(valid);
    }
    writeStoredCompanyId(currentUser.uid, valid);
    syncCompanyIdToUrl(valid);
  }, [currentUser, isAdmin, rawActiveCompanyId, userCompanies]);

  // Re-query Firestore company-scoped collections when switching active company
  useEffect(() => {
    if (mode !== 'firebase' || !currentUser || isAdmin || !activeCompanyId) return;
    loadCompanyScopedFirebaseData(currentUser, activeCompanyId);
  }, [mode, currentUser, isAdmin, activeCompanyId, loadCompanyScopedFirebaseData]);

  // Keep user's documents / mail / tax / bookkeeping / bank_accounts live for active company
  useEffect(() => {
    if (mode !== 'firebase' || !db || !currentUser || isAdmin || !activeCompanyId) return;
    const firestoreDb = db;
    const unsubs = [
      onSnapshot(
        query(
          collection(firestoreDb, 'documents'),
          where('ownerId', '==', currentUser.uid),
          where('companyId', '==', activeCompanyId),
          limit(100)
        ),
        (snap) => {
          setFbDocuments(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentRecord, 'id'>) }))
          );
        },
        (err) => console.error('Live user documents listener error:', err)
      ),
      onSnapshot(
        query(
          collection(firestoreDb, 'mail_items'),
          where('ownerId', '==', currentUser.uid),
          where('companyId', '==', activeCompanyId),
          limit(100)
        ),
        (snap) => {
          setFbMailItems(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MailItem, 'id'>) }))
          );
        },
        (err) => console.error('Live user mail listener error:', err)
      ),
      onSnapshot(
        query(
          collection(firestoreDb, 'tax_deadlines'),
          where('ownerId', '==', currentUser.uid),
          where('companyId', '==', activeCompanyId),
          limit(100)
        ),
        (snap) => {
          setFbTaxDeadlines(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TaxDeadline, 'id'>) }))
          );
        },
        (err) => console.error('Live user tax listener error:', err)
      ),
      onSnapshot(
        query(
          collection(firestoreDb, 'bank_accounts'),
          where('ownerId', '==', currentUser.uid),
          where('companyId', '==', activeCompanyId),
          limit(50)
        ),
        (snap) => {
          setFbBankAccounts(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CompanyBankAccount, 'id'>) }))
          );
        },
        (err) => console.error('Live user bank accounts listener error:', err)
      ),
    ];
    return () => unsubs.forEach((u) => u());
  }, [activeCompanyId, currentUser, isAdmin, mode]);

  const setActiveCompanyId = useCallback(
    (id: string, options?: { silent?: boolean }) => {
      const target = userCompanies.find((c) => c.id === id);
      if (!target) return;
      const changed = target.id !== activeCompanyId;
      setRawActiveCompanyId(target.id);
      if (currentUser) {
        writeStoredCompanyId(currentUser.uid, target.id);
      }
      syncCompanyIdToUrl(target.id);
      if (!options?.silent && changed) {
        pushToast(
          `Switched workspace to ${target.companyName} ${target.suffix}`,
          `${target.entityType} · ${target.state}`,
          'info'
        );
      }
    },
    [activeCompanyId, currentUser, pushToast, userCompanies]
  );

  // STRICT MULTI-LLC ISOLATION for User Portal
  const userDocuments = useMemo(() => {
    if (!currentUser || !activeCompanyId) return [];
    return allDocuments.filter((d) => d.companyId === activeCompanyId && d.ownerId === currentUser.uid);
  }, [activeCompanyId, allDocuments, currentUser]);

  const userMailItems = useMemo(() => {
    if (!currentUser || !activeCompanyId) return [];
    return allMailItems.filter((m) => m.companyId === activeCompanyId && m.ownerId === currentUser.uid);
  }, [activeCompanyId, allMailItems, currentUser]);

  const userTaxDeadlines = useMemo(() => {
    if (!currentUser || !activeCompanyId) return [];
    return allTaxDeadlines.filter((t) => t.companyId === activeCompanyId && t.ownerId === currentUser.uid);
  }, [activeCompanyId, allTaxDeadlines, currentUser]);

  const userBookkeepingEntries = useMemo(() => {
    if (!currentUser || !activeCompanyId) return [];
    return allBookkeepingEntries.filter(
      (b) => b.companyId === activeCompanyId && b.ownerId === currentUser.uid
    );
  }, [activeCompanyId, allBookkeepingEntries, currentUser]);

  const trademarkRequests = useMemo(() => {
    if (!currentUser || !activeCompanyId) return [];
    return allTrademarks.filter((t) => t.companyId === activeCompanyId && t.ownerId === currentUser.uid);
  }, [activeCompanyId, allTrademarks, currentUser]);

  const userServiceRequests = useMemo(() => {
    if (!currentUser) return [];
    return allServiceRequests.filter((sr) => {
      if (sr.ownerId !== currentUser.uid) return false;
      if (!activeCompanyId) return true;
      return sr.companyId === activeCompanyId || sr.companyId === 'pending' || !sr.companyId;
    });
  }, [activeCompanyId, allServiceRequests, currentUser]);

  const userBankAccounts = useMemo(() => {
    if (!currentUser || !activeCompanyId) return [];
    return allBankAccounts.filter((b) => b.companyId === activeCompanyId && b.ownerId === currentUser.uid);
  }, [activeCompanyId, allBankAccounts, currentUser]);

  // --- AUTH ---
  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      setDeactivatedMessage('');
      if (!auth || !isFirebaseConfigured) {
        throw new Error('Firebase is not configured yet.');
      }
      try {
        await signInWithEmailAndPassword(auth, email, password);
        localStorage.setItem(SESSION_KEY, 'firebase');
        pushToast('Signed in successfully');
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unable to sign in.';
        if (msg.includes('operation-not-allowed')) {
          throw new Error(
            'Email/Password sign-in is not yet enabled in Firebase Console. Use Google Sign-In, or enable Email/Password under Authentication → Sign-in method.'
          );
        }
        throw error;
      }
    },
    [pushToast]
  );

  const signupWithEmail = useCallback(
    async (fullName: string, email: string, password: string) => {
      setDeactivatedMessage('');
      if (!auth || !isFirebaseConfigured) {
        throw new Error('Firebase is not configured yet.');
      }
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: fullName });
        const profile = await ensureFirebaseUserProfile(cred.user, fullName);
        setCurrentUser(profile);
        localStorage.setItem(SESSION_KEY, 'firebase');
        setActivePage('home');
        pushToast('Account created', `Welcome to Foundpier, ${fullName}`);
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unable to create account.';
        if (msg.includes('operation-not-allowed')) {
          throw new Error(
            'Email/Password sign-up is not yet enabled in Firebase Console. Use Google Sign-In, or enable Email/Password under Authentication → Sign-in method.'
          );
        }
        throw error;
      }
    },
    [ensureFirebaseUserProfile, pushToast, setActivePage]
  );

  const loginWithGoogle = useCallback(async () => {
    setDeactivatedMessage('');
    if (!auth) throw new Error('Firebase Auth is not configured.');
    const cred = await signInWithPopup(auth, googleProvider);
    localStorage.setItem(SESSION_KEY, 'firebase');
    const profile = await ensureFirebaseUserProfile(cred.user);
    if (profile.accountStatus === 'Deactivated' && profile.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setDeactivatedMessage('Your account has been deactivated. Please contact support to restore access.');
      await signOut(auth);
      throw new Error('Your account has been deactivated.');
    }
    setCurrentUser(profile);
    const adm =
      profile.role === 'admin' &&
      profile.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
    setActivePage(adm ? 'admin-formations' : 'home');
    pushToast('Signed in with Google', `Welcome, ${profile.fullName}`);
  }, [ensureFirebaseUserProfile, pushToast, setActivePage]);

  const sendResetEmail = useCallback(
    async (email: string) => {
      if (!auth) throw new Error('Firebase Auth is not configured.');
      await sendPasswordResetEmail(auth, email);
      pushToast('Reset link sent', `Check ${email} for password reset instructions.`);
    },
    [pushToast]
  );

  const logout = useCallback(async () => {
    if (mode === 'firebase' && auth) {
      await signOut(auth);
    }
    localStorage.setItem(SESSION_KEY, 'signed_out');
    setCurrentUser(null);
    setFbUser(null);
    setRawActiveCompanyId('');
    syncCompanyIdToUrl('');
    setSelectedAdminFormationId('');
    try {
      window.history.pushState({}, '', '/');
    } catch {
      // Ignore
    }
    setActivePageState('home');
    pushToast('Signed out', 'See you soon.', 'info');
  }, [mode, pushToast]);

  // --- PLATFORM SETTINGS ---
  const savePlatformSettings = useCallback(
    async (next: PlatformSettings) => {
      const updated: PlatformSettings = { ...next, updatedAt: new Date().toISOString() };
      if (mode === 'firebase' && db) {
        try {
          await setDoc(doc(db, 'platform_settings', PLATFORM_SETTINGS_DOC), updated);
          setPlatformSettings(updated);
        } catch (err) {
          pushToast(
            'Unable to save settings',
            err instanceof Error ? err.message : 'Check admin permissions and try again.',
            'error'
          );
          handleFirestoreError(err, OperationType.WRITE, 'platform_settings/global');
        }
      } else {
        setPlatformSettings(updated);
      }
      pushToast('Platform settings saved', 'Plans, state fees, EIN/ITIN pricing, and US banks updated live.');
    },
    [mode, pushToast]
  );

  // --- WIZARD ---
  const updateWizardDraft = useCallback((patch: Partial<WizardDraft>) => {
    setWizardDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetWizardDraft = useCallback(() => {
    localStorage.removeItem(WIZARD_DRAFT_KEY);
    setWizardDraft(createInitialWizardDraft(currentUser, platformSettings));
  }, [currentUser, platformSettings]);

  const submitCompanyApplication = useCallback(async (): Promise<CompanyRecord> => {
    if (!currentUser) throw new Error('Please sign in first.');
    const stateList = platformSettings.states;
    const planList = platformSettings.plans;
    const stateObj = stateList.find((s) => s.state === wizardDraft.state) || stateList[0];
    const planObj = planList.find((p) => p.id === wizardDraft.planId) || planList[0];
    const promoValid =
      wizardDraft.promoApplied &&
      wizardDraft.promoCode.trim().toUpperCase() === VALID_PROMO_CODE;
    const discountAmount = promoValid ? Math.round(planObj.serviceFee * 0.2) : 0;
    const totalFee =
      stateObj.stateFee + platformSettings.registeredAgentFee + planObj.serviceFee - discountAmount;
    const now = new Date().toISOString();
    const id = generateId('comp');

    // RULE: New LLCs MUST initialize both addresses as null (unassigned)
    const record: CompanyRecord = {
      id,
      ownerId: currentUser.uid,
      companyName: wizardDraft.companyName.trim(),
      altName: wizardDraft.altName.trim(),
      suffix: wizardDraft.suffix,
      entityType: wizardDraft.entityType,
      state: stateObj.state,
      industry: wizardDraft.industry,
      description: wizardDraft.description.trim(),
      planId: planObj.id,
      memberCount: wizardDraft.memberCount,
      members: wizardDraft.members,
      status: 'Application Received',
      ein: '',
      formationDate: '',
      promoCode: promoValid ? VALID_PROMO_CODE : '',
      stateFee: stateObj.stateFee,
      registeredAgentFee: platformSettings.registeredAgentFee,
      serviceFee: planObj.serviceFee,
      discountAmount,
      totalFee,
      registeredAgentAddress: null,
      virtualAddress: null,
      registeredAgentDetails: null,
      virtualAddressDetails: null,
      founderName: wizardDraft.fullName.trim(),
      founderEmail: wizardDraft.email.trim(),
      founderPhone: `${wizardDraft.phoneCode} ${wizardDraft.phone}`.trim(),
      founderCountry: wizardDraft.country,
      founderAddress: wizardDraft.address.trim(),
      founderDob: wizardDraft.dob,
      createdAt: now,
      updatedAt: now,
    };

    if (!db) {
      throw new Error('Firebase Firestore is not connected.');
    }
    const { id: _ignore, ...payload } = record;
    try {
      await setDoc(doc(db, 'companies', id), payload);
      setFbCompanies((prev) => (prev.some((c) => c.id === id) ? prev : [record, ...prev]));
      setFbDocuments([]);
      setFbMailItems([]);
      setFbTaxDeadlines([]);
      setFbBookkeepingEntries([]);
      setFbTrademarks([]);
      setFbBankAccounts([]);
    } catch (err) {
      pushToast(
        'Unable to submit application',
        err instanceof Error ? err.message : 'Please check your connection and try again.',
        'error'
      );
      handleFirestoreError(err, OperationType.CREATE, `companies/${id}`);
    }

    setRawActiveCompanyId(id);
    writeStoredCompanyId(currentUser.uid, id);
    syncCompanyIdToUrl(id);
    resetWizardDraft();
    setActivePage('company');
    pushToast(
      'Application submitted!',
      `${record.companyName} ${record.suffix} has been created. Addresses will appear once assigned by our team.`
    );
    return record;
  }, [currentUser, mode, platformSettings, pushToast, resetWizardDraft, setActivePage, wizardDraft]);

  // --- DOCUMENT UPLOAD HELPER ---
  const uploadUserDocument = useCallback(
    async (payload: {
      companyId: string;
      ownerId: string;
      companyName: string;
      title: string;
      type: DocumentType;
      file?: File | null;
      fileName?: string;
      fileSize?: string;
    }): Promise<DocumentRecord> => {
      const now = new Date().toISOString();
      const id = generateId('doc');
      const finalFileName =
        payload.file?.name ||
        payload.fileName ||
        `${payload.title.replace(/\s+/g, '_')}.pdf`;
      const finalFileSize = payload.file
        ? `${Math.max(1, Math.round(payload.file.size / 1024))} KB`
        : payload.fileSize || '—';

      if (!db) {
        pushToast('Upload failed', 'Cloud database is not connected.', 'error');
        throw new Error('Firebase Firestore is not connected.');
      }

      let fileUrl = '';
      let storagePath = '';
      let storageMode: 'storage' | 'firestore' | undefined;
      let hasCloudFile = false;

      if (payload.file) {
        // Cache locally for instant preview on the uploader's device
        try {
          await saveFileBlob(id, payload.file);
        } catch (err) {
          console.warn('Unable to store uploaded file locally in IndexedDB:', err);
        }

        // 1. Try Firebase Storage first (with a short timeout in case bucket/rules block or hang)
        if (mode === 'firebase' && storage) {
          const candidatePath = `companies/${payload.ownerId}/${payload.companyId || 'pending'}/${id}_${finalFileName}`;
          try {
            const fileRef = storageRef(storage, candidatePath);
            const storageUploadPromise = (async () => {
              await uploadBytes(fileRef, payload.file!);
              return getDownloadURL(fileRef);
            })();
            const timeoutPromise = new Promise<never>((_, reject) =>
              window.setTimeout(() => reject(new Error('Storage upload timed out')), 6000)
            );
            fileUrl = await Promise.race([storageUploadPromise, timeoutPromise]);
            storagePath = candidatePath;
            storageMode = 'storage';
            hasCloudFile = true;
          } catch (err) {
            console.warn('Firebase Storage unavailable; switching to Firestore cloud file storage:', err);
          }
        }

        // 2. Fallback: persist file bytes cross-device in chunked Firestore collection
        if (!hasCloudFile) {
          try {
            await uploadFileChunksToFirestore(
              db,
              id,
              payload.file,
              payload.ownerId,
              payload.companyId || 'pending'
            );
            storageMode = 'firestore';
            hasCloudFile = true;
          } catch (err) {
            await deleteFileBlob(id).catch(() => {});
            const message =
              err instanceof Error
                ? err.message
                : 'Unable to store file in cloud storage.';
            pushToast('File upload failed', message, 'error');
            throw new Error(message);
          }
        }
      }

      const record: DocumentRecord = {
        id,
        ownerId: payload.ownerId,
        companyId: payload.companyId || 'pending',
        companyName: payload.companyName,
        title: payload.title,
        type: payload.type,
        fileName: finalFileName,
        fileSize: finalFileSize,
        fileUrl,
        storagePath,
        ...(storageMode ? { storageMode } : {}),
        ...(payload.file ? { hasCloudFile } : {}),
        uploadedBy: isAdmin ? 'Foundpier Admin' : currentUser?.fullName || 'Founder',
        uploadedAt: todayIsoDate(),
        createdAt: now,
      };

      const { id: _ignore, ...docData } = record;
      try {
        await setDoc(doc(db, 'documents', id), docData);
        setFbDocuments((prev) => (prev.some((d) => d.id === id) ? prev : [record, ...prev]));
      } catch (err) {
        if (storageMode === 'firestore') {
          await deleteFileChunksFromFirestore(db, id).catch(() => {});
        }
        await deleteFileBlob(id).catch(() => {});
        pushToast(
          'Document upload failed',
          err instanceof Error ? err.message : 'Unable to save document record.',
          'error'
        );
        handleFirestoreError(err, OperationType.CREATE, `documents/${id}`);
      }

      pushToast('Document uploaded', `${record.title} saved to ${payload.companyName}.`);
      return record;
    },
    [currentUser?.fullName, isAdmin, mode, pushToast]
  );

  const loadDocumentFile = useCallback(
    async (
      docRec: Pick<DocumentRecord, 'id' | 'fileName' | 'fileUrl' | 'storageMode' | 'hasCloudFile'>
    ): Promise<{ blob: Blob | null; url: string | null; mimeType: string }> => {
      const fallbackMime = getMimeTypeFromName(docRec.fileName);

      // 1. Check fast local IndexedDB cache first
      const localBlob = await getFileBlob(docRec.id).catch(() => null);
      if (localBlob) {
        const mimeType = localBlob.type || fallbackMime;
        const typedBlob = localBlob.type ? localBlob : new Blob([localBlob], { type: mimeType });
        return { blob: typedBlob, url: null, mimeType };
      }

      // 2. If a direct Storage download URL is available, return it directly
      if (docRec.fileUrl) {
        return { blob: null, url: docRec.fileUrl, mimeType: fallbackMime };
      }

      // 3. Otherwise fetch the cross-device cloud blob from Firestore chunks and cache locally
      if (db && (docRec.storageMode === 'firestore' || docRec.hasCloudFile !== false)) {
        try {
          const cloudBlob = await downloadFileBlobFromFirestore(db, docRec.id, docRec.fileName);
          if (cloudBlob) {
            saveFileBlob(docRec.id, cloudBlob).catch(() => {});
            const mimeType = cloudBlob.type || fallbackMime;
            const typedBlob = cloudBlob.type ? cloudBlob : new Blob([cloudBlob], { type: mimeType });
            return { blob: typedBlob, url: null, mimeType };
          }
        } catch (err) {
          console.warn('Unable to load cloud file from Firestore:', err);
        }
      }

      return { blob: null, url: null, mimeType: fallbackMime };
    },
    []
  );

  // --- USER MUTATIONS ---
  const updateProfileSettings = useCallback(
    async (
      patch: Partial<
        Pick<UserProfile, 'fullName' | 'phone' | 'country' | 'twoFactorEnabled' | 'taxRemindersEnabled'>
      >
    ) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      const updated = { ...currentUser, ...patch, updatedAt: now };
      if (!db) throw new Error('Firebase Firestore is not connected.');
      try {
        await updateDoc(doc(db, 'users', currentUser.uid), { ...patch, updatedAt: now });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
      setCurrentUser(updated);
      pushToast('Settings saved', 'Your profile preferences have been updated.');
    },
    [currentUser, mode, pushToast]
  );

  const changePassword = useCallback(
    async (newPassword: string) => {
      if (mode === 'firebase' && fbUser) {
        await updatePassword(fbUser, newPassword);
        pushToast('Password updated', 'Your credentials have been refreshed.');
      }
    },
    [fbUser, mode, pushToast]
  );

  const requestMailAction = useCallback(
    async (mailId: string, status: MailStatus) => {
      const now = new Date().toISOString();
      if (!db) throw new Error('Firebase Firestore is not connected.');
      try {
        await updateDoc(doc(db, 'mail_items', mailId), { status, updatedAt: now });
        setFbMailItems((prev) =>
          prev.map((m) => (m.id === mailId ? { ...m, status, updatedAt: now } : m))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `mail_items/${mailId}`);
      }
      pushToast(
        status === 'Scan Requested' ? 'PDF scan requested' : 'Mail forwarding requested',
        'Our mailroom team typically fulfills requests within 1 business day.'
      );
    },
    [mode, pushToast]
  );

  const toggleTaxReminder = useCallback(
    async (taxId: string) => {
      const existing = allTaxDeadlines.find((t) => t.id === taxId);
      if (!existing) return;
      const nextVal = !existing.reminderEnabled;
      const now = new Date().toISOString();
      if (!db) throw new Error('Firebase Firestore is not connected.');
      try {
        await updateDoc(doc(db, 'tax_deadlines', taxId), {
          reminderEnabled: nextVal,
          updatedAt: now,
        });
        setFbTaxDeadlines((prev) =>
          prev.map((t) => (t.id === taxId ? { ...t, reminderEnabled: nextVal, updatedAt: now } : t))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `tax_deadlines/${taxId}`);
      }
      pushToast(
        nextVal ? 'Reminder enabled' : 'Reminder paused',
        `${existing.form} due ${existing.dueDate}`
      );
    },
    [allTaxDeadlines, mode, pushToast]
  );

  const addBookkeepingEntry = useCallback(
    async (payload: {
      month: string;
      revenue: number;
      expenses: number;
      pendingItems?: number;
      status?: BookkeepingStatus;
    }) => {
      if (!currentUser || !activeCompany) return;
      const now = new Date().toISOString();
      const id = generateId('bk');
      const revenue = Math.max(0, Number(payload.revenue) || 0);
      const expenses = Math.max(0, Number(payload.expenses) || 0);
      const entry: BookkeepingEntry = {
        id,
        ownerId: currentUser.uid,
        companyId: activeCompany.id,
        month: payload.month.trim(),
        revenue,
        expenses,
        netProfit: revenue - expenses,
        pendingItems: Math.max(0, Math.round(Number(payload.pendingItems ?? 1))),
        status: payload.status || 'In Review',
        createdAt: now,
        updatedAt: now,
      };
      if (!db) throw new Error('Firebase Firestore is not connected.');
      const { id: _ignore, ...data } = entry;
      try {
        await setDoc(doc(db, 'bookkeeping_entries', id), data);
        setFbBookkeepingEntries((prev) => (prev.some((b) => b.id === id) ? prev : [entry, ...prev]));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `bookkeeping_entries/${id}`);
      }
      pushToast('Ledger cycle added', `${entry.month} recorded for ${activeCompany.companyName} ${activeCompany.suffix}.`);
    },
    [activeCompany, currentUser, mode, pushToast]
  );

  const decrementBookkeepingPending = useCallback(
    async (entryId: string) => {
      const existing = allBookkeepingEntries.find((b) => b.id === entryId);
      if (!existing) return;
      const nextPending = Math.max(0, existing.pendingItems - 1);
      const now = new Date().toISOString();
      if (mode === 'firebase' && db) {
        try {
          await updateDoc(doc(db, 'bookkeeping_entries', entryId), {
            pendingItems: nextPending,
            updatedAt: now,
          });
          setFbBookkeepingEntries((prev) =>
            prev.map((b) =>
              b.id === entryId ? { ...b, pendingItems: nextPending, updatedAt: now } : b
            )
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `bookkeeping_entries/${entryId}`);
        }
      }
    },
    [allBookkeepingEntries, mode]
  );

  const submitTrademarkRequest = useCallback(
    async (payload: { markName: string; niceClass: string; description: string }) => {
      if (!currentUser || !activeCompany) {
        pushToast('Select a company first', 'Register or choose an entity before requesting a trademark.', 'error');
        return;
      }
      const now = new Date().toISOString();
      const id = generateId('tm');
      const req: TrademarkRequest = {
        id,
        ownerId: currentUser.uid,
        companyId: activeCompany.id,
        markName: payload.markName.trim(),
        niceClass: payload.niceClass,
        description: payload.description.trim(),
        status: 'Search Requested',
        createdAt: now,
      };
      if (mode === 'firebase' && db) {
        const { id: _ignore, ...data } = req;
        try {
          await setDoc(doc(db, 'trademark_requests', id), data);
          setFbTrademarks((prev) => (prev.some((t) => t.id === id) ? prev : [req, ...prev]));
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `trademark_requests/${id}`);
        }
      }
      pushToast('Trademark search submitted', `"${req.markName}" filed under ${activeCompany.companyName} ${activeCompany.suffix}.`);
    },
    [activeCompany, currentUser, mode, pushToast]
  );

  const submitServiceRequest = useCallback(
    async (payload: {
      type: ServiceRequestType;
      companyId: string;
      companyName: string;
      price: number;
      bankType?: BankAccountType;
      bankName?: string;
      formFields: Record<string, string>;
      attachmentFile?: File | null;
    }): Promise<ServiceRequest> => {
      if (!currentUser) throw new Error('Please sign in first.');
      const now = new Date().toISOString();
      const id = generateId('srv');

      let attachmentDocId = '';
      let attachmentFileName = '';
      if (payload.attachmentFile) {
        const uploaded = await uploadUserDocument({
          companyId: payload.companyId || 'pending',
          ownerId: currentUser.uid,
          companyName: payload.companyName,
          title: `${payload.type.toUpperCase()} Supporting Document — ${payload.companyName}`,
          type: 'Other',
          file: payload.attachmentFile,
        });
        attachmentDocId = uploaded.id;
        attachmentFileName = uploaded.fileName;
      }

      const record: ServiceRequest = {
        id,
        ownerId: currentUser.uid,
        ownerEmail: currentUser.email,
        companyId: payload.companyId || 'pending',
        companyName: payload.companyName.trim() || 'New Entity',
        type: payload.type,
        status: 'Pending',
        price: Number(payload.price) || 0,
        ...(payload.bankType ? { bankType: payload.bankType } : {}),
        ...(payload.bankName ? { bankName: payload.bankName } : {}),
        payload: payload.formFields,
        ...(attachmentDocId ? { attachmentDocId, attachmentFileName } : {}),
        createdAt: now,
        updatedAt: now,
      };

      if (!db) throw new Error('Firebase Firestore is not connected.');
      const { id: _ignore, ...data } = record;
      try {
        await setDoc(doc(db, 'service_requests', id), data);
        setFbServiceRequests((prev) => (prev.some((s) => s.id === id) ? prev : [record, ...prev]));
      } catch (err) {
        pushToast(
          'Unable to submit request',
          err instanceof Error ? err.message : 'Please try again.',
          'error'
        );
        handleFirestoreError(err, OperationType.CREATE, `service_requests/${id}`);
      }

      const label =
        payload.type === 'ein'
          ? 'EIN Application'
          : payload.type === 'itin'
          ? 'ITIN Application'
          : `US Banking (${payload.bankName || payload.bankType})`;
      pushToast(`${label} submitted`, 'Our operations team has received your request.');
      return record;
    },
    [currentUser, mode, pushToast, uploadUserDocument]
  );

  // --- ADMIN MUTATIONS ---
  const adminUpdateCompany = useCallback(
    async (
      companyId: string,
      patch: { status?: FormationStatus; ein?: string; formationDate?: string }
    ) => {
      const now = new Date().toISOString();
      const updatePayload: Record<string, unknown> = { updatedAt: now };
      if (patch.status !== undefined) updatePayload.status = patch.status;
      if (patch.ein !== undefined) updatePayload.ein = patch.ein;
      if (patch.formationDate !== undefined) updatePayload.formationDate = patch.formationDate;

      if (mode === 'firebase' && db) {
        try {
          await updateDoc(doc(db, 'companies', companyId), updatePayload);
          setFbCompanies((prev) =>
            prev.map((c) => (c.id === companyId ? { ...c, ...patch, updatedAt: now } : c))
          );
        } catch (err) {
          pushToast('Update failed', err instanceof Error ? err.message : 'Unable to save.', 'error');
          handleFirestoreError(err, OperationType.UPDATE, `companies/${companyId}`);
        }
      }
      pushToast('Company updated', 'Changes are now live in the founder workspace.');
    },
    [mode, pushToast]
  );

  const adminSaveCompanyAddresses = useCallback(
    async (
      companyId: string,
      raDetails: StructuredAddress | null,
      vaDetails: StructuredAddress | null
    ) => {
      const now = new Date().toISOString();
      const raFormatted = formatStructuredAddress(raDetails);
      const vaFormatted = formatStructuredAddress(vaDetails);

      const updatePayload = {
        registeredAgentAddress: raFormatted,
        virtualAddress: vaFormatted,
        registeredAgentDetails: raFormatted ? raDetails : null,
        virtualAddressDetails: vaFormatted ? vaDetails : null,
        updatedAt: now,
      };

      if (mode === 'firebase' && db) {
        try {
          await updateDoc(doc(db, 'companies', companyId), updatePayload);
          setFbCompanies((prev) =>
            prev.map((c) => (c.id === companyId ? { ...c, ...updatePayload } : c))
          );
        } catch (err) {
          pushToast('Address save failed', err instanceof Error ? err.message : 'Unable to save.', 'error');
          handleFirestoreError(err, OperationType.UPDATE, `companies/${companyId}`);
        }
      }
      if (raFormatted || vaFormatted) {
        pushToast('Addresses saved', 'Assigned addresses are now live in the client Mailroom.');
      } else {
        pushToast('Addresses cleared', 'Both addresses are now unassigned (Pending Assignment).', 'info');
      }
    },
    [mode, pushToast]
  );

  const adminDeleteDocument = useCallback(
    async (docId: string) => {
      const targetDoc = allDocuments.find((d) => d.id === docId);
      if (mode === 'firebase' && db) {
        try {
          await deleteDoc(doc(db, 'documents', docId));
          setFbDocuments((prev) => prev.filter((d) => d.id !== docId));
          if (targetDoc?.storagePath && storage) {
            deleteObject(storageRef(storage, targetDoc.storagePath)).catch(() => {});
          }
          deleteFileChunksFromFirestore(db, docId).catch(() => {});
          deleteFileBlob(docId).catch(() => {});
        } catch (err) {
          pushToast('Delete failed', err instanceof Error ? err.message : 'Unable to delete file.', 'error');
          handleFirestoreError(err, OperationType.DELETE, `documents/${docId}`);
        }
      }
      pushToast('Document deleted', 'Removed from the client vault.', 'info');
    },
    [allDocuments, mode, pushToast]
  );

  const adminUpsertBankAccount = useCallback(
    async (payload: {
      id?: string;
      ownerId: string;
      companyId: string;
      bankId: string;
      bankName: string;
      bankType: BankAccountType;
      loginEmail: string;
      loginPassword: string;
      status: BankCredentialStatus;
      notes: string;
    }): Promise<CompanyBankAccount> => {
      const now = new Date().toISOString();
      const id = payload.id || generateId('bankacc');
      const existing = payload.id ? allBankAccounts.find((b) => b.id === payload.id) : null;
      const record: CompanyBankAccount = {
        id,
        ownerId: payload.ownerId,
        companyId: payload.companyId,
        bankId: payload.bankId,
        bankName: payload.bankName.trim(),
        bankType: payload.bankType,
        loginEmail: payload.loginEmail.trim(),
        loginPassword: payload.loginPassword,
        status: payload.status,
        notes: payload.notes.trim(),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      if (mode === 'firebase' && db) {
        const { id: _ignore, ...data } = record;
        try {
          await setDoc(doc(db, 'bank_accounts', id), data);
          setFbBankAccounts((prev) => {
            const found = prev.some((b) => b.id === id);
            return found ? prev.map((b) => (b.id === id ? record : b)) : [record, ...prev];
          });
        } catch (err) {
          pushToast('Unable to save bank account', err instanceof Error ? err.message : 'Check permissions.', 'error');
          handleFirestoreError(err, OperationType.WRITE, `bank_accounts/${id}`);
        }
      }
      pushToast('Bank details saved', `${record.bankName} synced to client Banking page.`);
      return record;
    },
    [allBankAccounts, mode, pushToast]
  );

  const adminDeleteBankAccount = useCallback(
    async (accountId: string) => {
      if (mode === 'firebase' && db) {
        try {
          await deleteDoc(doc(db, 'bank_accounts', accountId));
          setFbBankAccounts((prev) => prev.filter((b) => b.id !== accountId));
        } catch (err) {
          pushToast('Unable to remove bank account', err instanceof Error ? err.message : 'Check permissions.', 'error');
          handleFirestoreError(err, OperationType.DELETE, `bank_accounts/${accountId}`);
        }
      }
      pushToast('Bank account removed', undefined, 'info');
    },
    [mode, pushToast]
  );

  const adminCreateUserAccount = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      tempPassword: string;
      role: UserRole;
    }): Promise<UserProfile> => {
      if (!db || !isFirebaseConfigured) {
        throw new Error('Firebase is not configured.');
      }
      // Create Auth account using a temporary secondary Firebase App so the admin stays signed in!
      const secondaryName = `foundra_admin_create_${Date.now()}`;
      const secondaryApp = initializeApp(activeFirebaseConfig, secondaryName);
      let newUid = '';
      try {
        const secondaryAuth = getAuth(secondaryApp);
        const cred = await createUserWithEmailAndPassword(
          secondaryAuth,
          payload.email.trim(),
          payload.tempPassword
        );
        await updateProfile(cred.user, { displayName: payload.fullName.trim() });
        newUid = cred.user.uid;
        await signOut(secondaryAuth);
      } finally {
        await deleteApp(secondaryApp).catch(() => {});
      }

      const now = new Date().toISOString();
      const newProfile: UserProfile = {
        uid: newUid,
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: '',
        country: 'United States',
        role: payload.role,
        accountStatus: 'Active',
        referralCode: makeReferralCode(payload.fullName),
        referralCount: 0,
        referralCredits: 0,
        twoFactorEnabled: false,
        taxRemindersEnabled: true,
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, 'users', newUid), newProfile);
      setFbUsers((prev) => (prev.some((u) => u.uid === newUid) ? prev : [newProfile, ...prev]));
      pushToast('User account created', `${newProfile.email} can now sign in.`);
      return newProfile;
    },
    [pushToast]
  );

  const adminToggleUserStatus = useCallback(
    async (uid: string, nextStatus: UserAccountStatus) => {
      const now = new Date().toISOString();
      if (mode === 'firebase' && db) {
        try {
          await updateDoc(doc(db, 'users', uid), { accountStatus: nextStatus, updatedAt: now });
          setFbUsers((prev) =>
            prev.map((u) => (u.uid === uid ? { ...u, accountStatus: nextStatus, updatedAt: now } : u))
          );
        } catch (err) {
          pushToast('Status update failed', err instanceof Error ? err.message : 'Unable to update.', 'error');
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        }
      }
      pushToast(
        nextStatus === 'Active' ? 'Account activated' : 'Account deactivated',
        nextStatus === 'Deactivated'
          ? 'The user has been blocked from signing in.'
          : 'The user can now sign in again.',
        nextStatus === 'Active' ? 'success' : 'info'
      );
    },
    [mode, pushToast]
  );

  const adminUpsertTaxFiling = useCallback(
    async (
      payload: {
        id?: string;
        ownerId: string;
        companyId: string;
        title: string;
        form: string;
        jurisdiction: string;
        taxYear: string;
        dueDate: string;
        status: TaxStatus;
        description: string;
        adminNotes: string;
      },
      file?: File | null
    ) => {
      const now = new Date().toISOString();
      const id = payload.id || generateId('tax');
      const existing = payload.id ? allTaxDeadlines.find((t) => t.id === payload.id) : null;
      const comp = allCompanies.find((c) => c.id === payload.companyId);

      let filingDocId = existing?.filingDocId || '';
      let filingFileName = existing?.filingFileName || '';
      if (file) {
        const uploaded = await uploadUserDocument({
          companyId: payload.companyId,
          ownerId: payload.ownerId,
          companyName: comp ? `${comp.companyName} ${comp.suffix}` : 'Company',
          title: `${payload.form} (${payload.taxYear || '2026'}) — Filed Return`,
          type: 'Tax Return',
          file,
        });
        filingDocId = uploaded.id;
        filingFileName = uploaded.fileName;
      }

      const record: TaxDeadline = {
        id,
        ownerId: payload.ownerId,
        companyId: payload.companyId,
        title: payload.title.trim(),
        form: payload.form.trim(),
        jurisdiction: payload.jurisdiction.trim(),
        taxYear: payload.taxYear.trim(),
        dueDate: payload.dueDate,
        status: payload.status,
        description: payload.description.trim(),
        adminNotes: payload.adminNotes.trim(),
        ...(filingDocId ? { filingDocId, filingFileName } : {}),
        reminderEnabled: existing?.reminderEnabled ?? true,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      if (mode === 'firebase' && db) {
        const { id: _ignore, ...data } = record;
        try {
          await setDoc(doc(db, 'tax_deadlines', id), data);
          setFbTaxDeadlines((prev) => {
            const exists = prev.some((t) => t.id === id);
            return exists ? prev.map((t) => (t.id === id ? record : t)) : [record, ...prev];
          });
        } catch (err) {
          pushToast('Tax filing save failed', err instanceof Error ? err.message : 'Check permissions.', 'error');
          handleFirestoreError(err, OperationType.WRITE, `tax_deadlines/${id}`);
        }
      }
      pushToast('Tax filing saved', `${record.form} updated for ${comp?.companyName || 'company'}.`);
    },
    [allCompanies, allTaxDeadlines, mode, pushToast, uploadUserDocument]
  );

  const adminUpdateServiceRequest = useCallback(
    async (
      requestId: string,
      patch: { status: ServiceRequestStatus; adminNotes: string },
      deliverableFile?: File | null
    ) => {
      const existing = allServiceRequests.find((s) => s.id === requestId);
      if (!existing) return;
      const now = new Date().toISOString();
      let deliverableDocId = existing.deliverableDocId || '';
      let deliverableFileName = existing.deliverableFileName || '';

      if (deliverableFile) {
        const uploaded = await uploadUserDocument({
          companyId: existing.companyId || 'pending',
          ownerId: existing.ownerId,
          companyName: existing.companyName,
          title: `${existing.type.toUpperCase()} Deliverable — ${existing.companyName}`,
          type: 'Service Deliverable',
          file: deliverableFile,
        });
        deliverableDocId = uploaded.id;
        deliverableFileName = uploaded.fileName;
      }

      const updateData: Record<string, unknown> = {
        status: patch.status,
        adminNotes: patch.adminNotes.trim(),
        updatedAt: now,
      };
      if (deliverableDocId) {
        updateData.deliverableDocId = deliverableDocId;
        updateData.deliverableFileName = deliverableFileName;
      }

      if (mode === 'firebase' && db) {
        try {
          await updateDoc(doc(db, 'service_requests', requestId), updateData);
          setFbServiceRequests((prev) =>
            prev.map((s) => (s.id === requestId ? { ...s, ...updateData } as ServiceRequest : s))
          );
        } catch (err) {
          pushToast('Update failed', err instanceof Error ? err.message : 'Unable to save.', 'error');
          handleFirestoreError(err, OperationType.UPDATE, `service_requests/${requestId}`);
        }
      }
      pushToast('Request updated', `${existing.type.toUpperCase()} request set to ${patch.status}.`);
    },
    [allServiceRequests, mode, pushToast, uploadUserDocument]
  );

  const adminUpdateTrademarkRequest = useCallback(
    async (
      requestId: string,
      patch: { status: TrademarkRequest['status']; adminNotes: string },
      deliverableFile?: File | null
    ) => {
      const existing = allTrademarks.find((t) => t.id === requestId);
      if (!existing) return;
      let deliverableDocId = existing.deliverableDocId || '';
      let deliverableFileName = existing.deliverableFileName || '';

      if (deliverableFile) {
        const comp = allCompanies.find((c) => c.id === existing.companyId);
        const uploaded = await uploadUserDocument({
          companyId: existing.companyId,
          ownerId: existing.ownerId,
          companyName: comp ? `${comp.companyName} ${comp.suffix}` : 'Company',
          title: `Trademark Report — ${existing.markName}`,
          type: 'Service Deliverable',
          file: deliverableFile,
        });
        deliverableDocId = uploaded.id;
        deliverableFileName = uploaded.fileName;
      }

      const updateData: Record<string, unknown> = {
        status: patch.status,
        adminNotes: patch.adminNotes.trim(),
      };
      if (deliverableDocId) {
        updateData.deliverableDocId = deliverableDocId;
        updateData.deliverableFileName = deliverableFileName;
      }
      if (mode === 'firebase' && db) {
        try {
          await updateDoc(doc(db, 'trademark_requests', requestId), updateData);
          setFbTrademarks((prev) =>
            prev.map((t) => (t.id === requestId ? { ...t, ...updateData } as TrademarkRequest : t))
          );
        } catch (err) {
          pushToast('Update failed', err instanceof Error ? err.message : 'Unable to save.', 'error');
          handleFirestoreError(err, OperationType.UPDATE, `trademark_requests/${requestId}`);
        }
      }
      pushToast('Trademark updated', `${existing.markName} → ${patch.status}`);
    },
    [allCompanies, allTrademarks, mode, pushToast, uploadUserDocument]
  );

  const adminUpdateBookkeepingRequest = useCallback(
    async (
      entryId: string,
      patch: { status: BookkeepingStatus; adminNotes: string },
      deliverableFile?: File | null
    ) => {
      const existing = allBookkeepingEntries.find((b) => b.id === entryId);
      if (!existing) return;
      const now = new Date().toISOString();
      let deliverableDocId = existing.deliverableDocId || '';
      let deliverableFileName = existing.deliverableFileName || '';

      if (deliverableFile) {
        const comp = allCompanies.find((c) => c.id === existing.companyId);
        const uploaded = await uploadUserDocument({
          companyId: existing.companyId,
          ownerId: existing.ownerId,
          companyName: comp ? `${comp.companyName} ${comp.suffix}` : 'Company',
          title: `Bookkeeping Report — ${existing.month}`,
          type: 'Service Deliverable',
          file: deliverableFile,
        });
        deliverableDocId = uploaded.id;
        deliverableFileName = uploaded.fileName;
      }

      const updateData: Record<string, unknown> = {
        status: patch.status,
        adminNotes: patch.adminNotes.trim(),
        updatedAt: now,
      };
      if (deliverableDocId) {
        updateData.deliverableDocId = deliverableDocId;
        updateData.deliverableFileName = deliverableFileName;
      }
      if (mode === 'firebase' && db) {
        try {
          await updateDoc(doc(db, 'bookkeeping_entries', entryId), updateData);
          setFbBookkeepingEntries((prev) =>
            prev.map((b) => (b.id === entryId ? { ...b, ...updateData } as BookkeepingEntry : b))
          );
        } catch (err) {
          pushToast('Update failed', err instanceof Error ? err.message : 'Unable to save.', 'error');
          handleFirestoreError(err, OperationType.UPDATE, `bookkeeping_entries/${entryId}`);
        }
      }
      pushToast('Bookkeeping updated', `${existing.month} → ${patch.status}`);
    },
    [allBookkeepingEntries, allCompanies, mode, pushToast, uploadUserDocument]
  );

  const adminUpdateMailRequest = useCallback(
    async (
      mailId: string,
      patch: { status: MailStatus; adminNotes: string },
      deliverableFile?: File | null
    ) => {
      const existing = allMailItems.find((m) => m.id === mailId);
      if (!existing) return;
      const now = new Date().toISOString();
      let deliverableDocId = existing.deliverableDocId || '';
      let deliverableFileName = existing.deliverableFileName || '';

      if (deliverableFile) {
        const comp = allCompanies.find((c) => c.id === existing.companyId);
        const uploaded = await uploadUserDocument({
          companyId: existing.companyId,
          ownerId: existing.ownerId,
          companyName: comp ? `${comp.companyName} ${comp.suffix}` : 'Company',
          title: `Mail Scan — ${existing.subject}`,
          type: 'Service Deliverable',
          file: deliverableFile,
        });
        deliverableDocId = uploaded.id;
        deliverableFileName = uploaded.fileName;
      }

      const updateData: Record<string, unknown> = {
        status: patch.status,
        adminNotes: patch.adminNotes.trim(),
        updatedAt: now,
      };
      if (deliverableDocId) {
        updateData.deliverableDocId = deliverableDocId;
        updateData.deliverableFileName = deliverableFileName;
      }
      if (mode === 'firebase' && db) {
        try {
          await updateDoc(doc(db, 'mail_items', mailId), updateData);
          setFbMailItems((prev) =>
            prev.map((m) => (m.id === mailId ? { ...m, ...updateData } as MailItem : m))
          );
        } catch (err) {
          pushToast('Update failed', err instanceof Error ? err.message : 'Unable to save.', 'error');
          handleFirestoreError(err, OperationType.UPDATE, `mail_items/${mailId}`);
        }
      }
      pushToast('Mail item updated', `${existing.subject} → ${patch.status}`);
    },
    [allCompanies, allMailItems, mode, pushToast, uploadUserDocument]
  );

  const value: AppContextValue = {
    activePage,
    setActivePage,
    selectedAdminFormationId,
    openAdminFormationDetail,
    backToAdminFormations,
    globalSearch,
    setGlobalSearch,
    activeJurisdiction,
    setActiveJurisdiction,
    authReady,
    isAuthenticated: Boolean(currentUser),
    isAdmin,
    mode,
    firebaseStatus,
    currentUser,
    deactivatedMessage,
    clearDeactivatedMessage,
    loginWithEmail,
    signupWithEmail,
    loginWithGoogle,
    sendResetEmail,
    logout,
    platformSettings,
    savePlatformSettings,
    userCompanies,
    activeCompany,
    activeCompanyId,
    setActiveCompanyId,
    companiesLoading,
    refreshCompanies,
    allUsers,
    allCompanies,
    allDocuments,
    allMailItems,
    allTaxDeadlines,
    allBookkeepingEntries,
    allTrademarks,
    allServiceRequests,
    allBankAccounts,
    campaigns,
    userDocuments,
    userMailItems,
    userTaxDeadlines,
    userBookkeepingEntries,
    trademarkRequests,
    userServiceRequests,
    userBankAccounts,
    wizardDraft,
    updateWizardDraft,
    resetWizardDraft,
    submitCompanyApplication,
    updateProfileSettings,
    changePassword,
    requestMailAction,
    toggleTaxReminder,
    uploadUserDocument,
    loadDocumentFile,
    addBookkeepingEntry,
    decrementBookkeepingPending,
    submitTrademarkRequest,
    submitServiceRequest,
    adminUpdateCompany,
    adminSaveCompanyAddresses,
    adminDeleteDocument,
    adminUpsertBankAccount,
    adminDeleteBankAccount,
    adminCreateUserAccount,
    adminToggleUserStatus,
    adminUpsertTaxFiling,
    adminUpdateServiceRequest,
    adminUpdateTrademarkRequest,
    adminUpdateBookkeepingRequest,
    adminUpdateMailRequest,
    toasts,
    pushToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
