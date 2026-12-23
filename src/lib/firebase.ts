import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, Firestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import defaultFirebaseConfig from '../../firebase-applet-config.json';
import { FirestoreErrorInfo, OperationType } from '../types';

export interface FirebaseRuntimeConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
}

const CUSTOM_CONFIG_STORAGE_KEY = 'foundra_firebase_config_override';

export function loadActiveFirebaseConfig(): FirebaseRuntimeConfig {
  const envConfig: Partial<FirebaseRuntimeConfig> = {
    ...(import.meta.env.VITE_FIREBASE_PROJECT_ID
      ? { projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID }
      : {}),
    ...(import.meta.env.VITE_FIREBASE_APP_ID
      ? { appId: import.meta.env.VITE_FIREBASE_APP_ID }
      : {}),
    ...(import.meta.env.VITE_FIREBASE_API_KEY
      ? { apiKey: import.meta.env.VITE_FIREBASE_API_KEY }
      : {}),
    ...(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN
      ? { authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN }
      : {}),
    ...(import.meta.env.VITE_FIREBASE_DATABASE_ID
      ? { firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID }
      : {}),
    ...(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET
      ? { storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET }
      : {}),
    ...(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID
      ? { messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID }
      : {}),
  };

  const baseConfig: FirebaseRuntimeConfig = {
    ...defaultFirebaseConfig,
    ...envConfig,
  };

  try {
    const raw = localStorage.getItem(CUSTOM_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FirebaseRuntimeConfig>;
      if (parsed.projectId && parsed.apiKey && parsed.authDomain) {
        return {
          ...baseConfig,
          ...parsed,
        };
      }
    }
  } catch {
    // Ignore malformed override
  }
  return baseConfig;
}

export function saveCustomFirebaseConfig(config: FirebaseRuntimeConfig): void {
  localStorage.setItem(CUSTOM_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function clearCustomFirebaseConfig(): void {
  localStorage.removeItem(CUSTOM_CONFIG_STORAGE_KEY);
}

export const activeFirebaseConfig: FirebaseRuntimeConfig = loadActiveFirebaseConfig();

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;
let configured = false;

try {
  if (
    activeFirebaseConfig.apiKey &&
    activeFirebaseConfig.projectId &&
    activeFirebaseConfig.apiKey !== 'undefined'
  ) {
    appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(activeFirebaseConfig);
    authInstance = getAuth(appInstance);
    dbInstance = activeFirebaseConfig.firestoreDatabaseId
      ? getFirestore(appInstance, activeFirebaseConfig.firestoreDatabaseId)
      : getFirestore(appInstance);
    storageInstance = getStorage(appInstance);
    configured = true;
  }
} catch (error) {
  console.error('Firebase initialization failed.', error);
  configured = false;
}

export const firebaseApp = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const storage = storageInstance;
export const googleProvider = new GoogleAuthProvider();
export const isFirebaseConfigured = configured;

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<'connected' | 'offline'> {
  if (!db) return 'offline';
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return 'connected';
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return 'offline';
    }
    // Permission denied simply indicates rules are active and endpoint responded
    if (message.toLowerCase().includes('permission') || message.toLowerCase().includes('insufficient')) {
      return 'connected';
    }
    return 'connected';
  }
}

export const ADMIN_EMAIL = 'zjutsublack@gmail.com';
