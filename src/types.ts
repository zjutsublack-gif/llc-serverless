export type PageId =
  | 'home'
  | 'register'
  | 'company'
  | 'banking'
  | 'documents'
  | 'bookkeeping'
  | 'tax'
  | 'addresses'
  | 'trademark'
  | 'campaigns'
  | 'hub'
  | 'settings'
  // Dedicated Admin Portal pages
  | 'admin-formations'
  | 'admin-formation-detail'
  | 'admin-users'
  | 'admin-taxes'
  | 'admin-requests'
  | 'admin-settings';

export type UserRole = 'user' | 'admin';

export type UserAccountStatus = 'Active' | 'Deactivated';

export type EntityType = 'LLC' | 'C-Corp';

export type CompanySuffix = 'LLC' | 'L.L.C.' | 'Inc.' | 'Corp.';

export type USState = string;

export type PlanId = string;

export type FormationStatus =
  | 'Application Received'
  | 'Name Check'
  | 'State Filing Submitted'
  | 'Articles Approved'
  | 'EIN Assigned'
  | 'Formation Complete';

export type DocumentType =
  | 'Articles of Organization'
  | 'EIN Confirmation Letter (CP 575)'
  | 'Operating Agreement'
  | 'Certificate of Good Standing'
  | 'Bylaws'
  | 'Tax Return'
  | 'Bank Statement'
  | 'Service Deliverable'
  | 'Other';

export type MailStatus =
  | 'Unopened'
  | 'Scan Requested'
  | 'Scanned'
  | 'Forward Requested'
  | 'Forwarded';

export type TaxStatus = 'Pending' | 'In Progress' | 'Upcoming' | 'Action Required' | 'Filed';

export type BookkeepingStatus = 'Reconciled' | 'In Review' | 'Pending';

export type ServiceRequestType = 'ein' | 'itin' | 'banking';

export type ServiceRequestStatus =
  | 'Pending'
  | 'In Review'
  | 'Approved'
  | 'Action Required'
  | 'Completed';

export type BankAccountType = 'Physical' | 'Virtual';

export type BankCredentialStatus =
  | 'Active'
  | 'Pending Verification'
  | 'Under Review'
  | 'Suspended'
  | 'Closed';

export interface MemberShare {
  name: string;
  email: string;
  ownership: number;
}

export interface StructuredAddress {
  label?: string; // Agent Name for RA, Suite # for Virtual Address
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  role: UserRole;
  accountStatus?: UserAccountStatus;
  referralCode: string;
  referralCount: number;
  referralCredits: number;
  twoFactorEnabled: boolean;
  taxRemindersEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyRecord {
  id: string;
  ownerId: string;
  companyName: string;
  altName: string;
  suffix: CompanySuffix;
  entityType: EntityType;
  state: USState;
  industry: string;
  description: string;
  planId: PlanId;
  memberCount: number;
  members: MemberShare[];
  status: FormationStatus;
  ein: string;
  formationDate: string;
  promoCode: string;
  stateFee: number;
  registeredAgentFee: number;
  serviceFee: number;
  discountAmount: number;
  totalFee: number;
  registeredAgentAddress: string | null;
  virtualAddress: string | null;
  registeredAgentDetails?: StructuredAddress | null;
  virtualAddressDetails?: StructuredAddress | null;
  founderName: string;
  founderEmail: string;
  founderPhone: string;
  founderCountry: string;
  founderAddress: string;
  founderDob: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentRecord {
  id: string;
  ownerId: string;
  companyId: string;
  companyName: string;
  title: string;
  type: DocumentType;
  fileName: string;
  fileSize: string;
  fileUrl: string;
  storagePath?: string;
  storageMode?: 'storage' | 'firestore';
  hasCloudFile?: boolean;
  uploadedBy: string;
  uploadedAt: string;
  createdAt: string;
}

export interface MailItem {
  id: string;
  ownerId: string;
  companyId: string;
  sender: string;
  subject: string;
  receivedDate: string;
  status: MailStatus;
  fileSize: string;
  adminNotes?: string;
  deliverableDocId?: string;
  deliverableFileName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaxDeadline {
  id: string;
  ownerId: string;
  companyId: string;
  title: string;
  form: string;
  jurisdiction: string;
  taxYear?: string;
  dueDate: string;
  status: TaxStatus;
  description: string;
  adminNotes?: string;
  filingDocId?: string;
  filingFileName?: string;
  reminderEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookkeepingEntry {
  id: string;
  ownerId: string;
  companyId: string;
  month: string;
  revenue: number;
  expenses: number;
  netProfit: number;
  pendingItems: number;
  status: BookkeepingStatus;
  adminNotes?: string;
  deliverableDocId?: string;
  deliverableFileName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  title: string;
  partner: string;
  category: string;
  discount: string;
  code: string;
  description: string;
  featured: boolean;
  active: boolean;
  createdAt: string;
}

export interface TrademarkRequest {
  id: string;
  ownerId: string;
  companyId: string;
  markName: string;
  niceClass: string;
  description: string;
  status: 'Search Requested' | 'In Review' | 'Ready to File' | 'Completed' | 'Action Required';
  adminNotes?: string;
  deliverableDocId?: string;
  deliverableFileName?: string;
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  ownerId: string;
  ownerEmail: string;
  companyId: string;
  companyName: string;
  type: ServiceRequestType;
  status: ServiceRequestStatus;
  price: number;
  bankType?: BankAccountType;
  bankName?: string;
  payload: Record<string, string>;
  attachmentDocId?: string;
  attachmentFileName?: string;
  adminNotes?: string;
  deliverableDocId?: string;
  deliverableFileName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyBankAccount {
  id: string;
  ownerId: string;
  companyId: string;
  bankId: string;
  bankName: string;
  bankType: BankAccountType;
  loginEmail: string;
  loginPassword: string;
  status: BankCredentialStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface StatePricingConfig {
  state: string;
  stateFee: number;
  annualReportFee: string;
  processingDays: string;
  highlight?: string;
  description: string;
  enabled: boolean;
}

export interface PlanPricingConfig {
  id: string;
  name: string;
  tagline: string;
  serviceFee: number;
  recommended?: boolean;
  enabled: boolean;
  features: string[];
  turnaround: string;
}

export interface BankCatalogItem {
  id: string;
  name: string;
  type: BankAccountType;
  price: number;
  turnaround: string;
  description: string;
  enabled: boolean;
}

export interface PlatformSettings {
  registeredAgentFee: number;
  einServicePrice: number;
  einServiceDescription: string;
  itinServicePrice: number;
  itinServiceDescription: string;
  states: StatePricingConfig[];
  plans: PlanPricingConfig[];
  banks: BankCatalogItem[];
  updatedAt: string;
}

export interface WizardDraft {
  step: number;
  fullName: string;
  email: string;
  phoneCode: string;
  phone: string;
  country: string;
  address: string;
  dob: string;
  entityType: EntityType;
  companyName: string;
  altName: string;
  suffix: CompanySuffix;
  industry: string;
  description: string;
  memberCount: number;
  members: MemberShare[];
  state: USState;
  planId: PlanId;
  promoCode: string;
  promoApplied: boolean;
  termsAccepted: boolean;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'info' | 'error';
  title: string;
  message?: string;
}

export interface HubArticle {
  id: string;
  title: string;
  category: 'Getting Started' | 'Taxes & Compliance' | 'Banking' | 'FAQs';
  readTime: string;
  updatedAt: string;
  summary: string;
  body: string[];
}

export interface BookkeepingCycle {
  id: string;
  month: string;
  revenue: number;
  expenses: number;
  netProfit: number;
  pendingItems: number;
  status: BookkeepingStatus;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
