import {
  BankCatalogItem,
  FormationStatus,
  HubArticle,
  PlanPricingConfig,
  PlatformSettings,
  StatePricingConfig,
} from '../types';

export interface StatePricing extends StatePricingConfig {
  registeredAgentAddress: string;
}

export const US_STATES: StatePricing[] = [
  {
    state: 'Wyoming',
    stateFee: 102,
    annualReportFee: '$60/yr',
    processingDays: '1–3 business days',
    highlight: 'Most Popular · Low Annual Fee',
    description: 'Strongest privacy protection, zero state income tax, and low annual upkeep for global founders.',
    registeredAgentAddress: '',
    enabled: true,
  },
  {
    state: 'Delaware',
    stateFee: 110,
    annualReportFee: '$300/yr LLC tax',
    processingDays: '2–5 business days',
    highlight: 'Best for VC & C-Corps',
    description: 'The gold standard for venture-backed startups, institutional investors, and corporate court precedent.',
    registeredAgentAddress: '',
    enabled: true,
  },
  {
    state: 'New Mexico',
    stateFee: 50,
    annualReportFee: '$0/yr',
    processingDays: '3–6 business days',
    highlight: 'Lowest State Fee',
    description: 'Budget-friendly anonymous LLC option with no annual report requirement and low entry cost.',
    registeredAgentAddress: '',
    enabled: true,
  },
  {
    state: 'Florida',
    stateFee: 125,
    annualReportFee: '$138.75/yr',
    processingDays: '3–7 business days',
    description: 'No state personal income tax with a fast-growing commercial and Latin American trade hub.',
    registeredAgentAddress: '',
    enabled: true,
  },
  {
    state: 'Texas',
    stateFee: 300,
    annualReportFee: '$0 franchise under $2.47M',
    processingDays: '4–8 business days',
    description: 'Large domestic market economy with zero personal income tax and strong operational incentives.',
    registeredAgentAddress: '',
    enabled: true,
  },
];

export const REGISTERED_AGENT_FEE = 119;

export type PlanOption = PlanPricingConfig;

export const PLANS: PlanOption[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For solo founders launching lean',
    serviceFee: 179,
    enabled: true,
    turnaround: 'Standard filing queue',
    features: [
      'US state formation filing',
      '1 year Registered Agent included',
      'Standard EIN application (SS-4)',
      'Digital Articles & Operating Agreement',
      'Secure Documents Vault access',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    tagline: 'Most chosen by international founders',
    serviceFee: 299,
    recommended: true,
    enabled: true,
    turnaround: 'Priority 24-hour filing',
    features: [
      'Everything in Starter',
      'Expedited EIN coordination',
      'US Business Bank Account setup support',
      'Virtual Business Address & Mailroom',
      'Annual federal & state tax deadline tracking',
    ],
  },
  {
    id: 'pro',
    name: 'All-Inclusive Pro',
    tagline: 'Complete formation, banking & compliance',
    serviceFee: 549,
    enabled: true,
    turnaround: 'Express same-day filing',
    features: [
      'Everything in Growth',
      'First 3 months bookkeeping trial',
      'Dedicated compliance account manager',
      'IRS Form 5472 / 1120 filing readiness review',
      'Preliminary US trademark search credit ($99)',
    ],
  },
];

export const DEFAULT_BANKS: BankCatalogItem[] = [
  {
    id: 'bank_mercury',
    name: 'Mercury',
    type: 'Virtual',
    price: 149,
    turnaround: '2–5 business days',
    description: 'Startup-friendly US business checking with virtual debit cards, free wires, and API access.',
    enabled: true,
  },
  {
    id: 'bank_relay',
    name: 'Relay Financial',
    type: 'Virtual',
    price: 149,
    turnaround: '2–5 business days',
    description: 'Multi-account business banking designed for LLC bookkeeping, team permissions, and ACH payouts.',
    enabled: true,
  },
  {
    id: 'bank_airwallex',
    name: 'Airwallex',
    type: 'Virtual',
    price: 129,
    turnaround: '3–7 business days',
    description: 'Global multi-currency US accounts ideal for e-commerce, SaaS, and international payouts.',
    enabled: true,
  },
  {
    id: 'bank_chase',
    name: 'Chase Business',
    type: 'Physical',
    price: 399,
    turnaround: '7–14 business days',
    description: 'Tier-1 US physical branch checking account with assisted banker onboarding for eligible entities.',
    enabled: true,
  },
  {
    id: 'bank_bofa',
    name: 'Bank of America',
    type: 'Physical',
    price: 399,
    turnaround: '7–14 business days',
    description: 'Established nationwide US commercial bank supporting high-volume wires and corporate credit lines.',
    enabled: true,
  },
];

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  registeredAgentFee: REGISTERED_AGENT_FEE,
  einServicePrice: 99,
  einServiceDescription:
    'IRS Form SS-4 preparation, filing coordination, and official CP 575 confirmation letter delivery to your vault.',
  itinServicePrice: 249,
  itinServiceDescription:
    'Form W-7 preparation by certified acceptance partners for international founders needing a US tax ID.',
  states: US_STATES.map(({ registeredAgentAddress: _ignore, ...s }) => s),
  plans: PLANS,
  banks: DEFAULT_BANKS,
  updatedAt: '2026-12-22T00:00:00.000Z',
};

export const FORMATION_STEPS: FormationStatus[] = [
  'Application Received',
  'Name Check',
  'State Filing Submitted',
  'Articles Approved',
  'EIN Assigned',
  'Formation Complete',
];

export const VALID_PROMO_CODE = 'LAUNCH20';

export const COUNTRIES = [
  'United States',
  'Turkey',
  'United Kingdom',
  'Germany',
  'Canada',
  'India',
  'Brazil',
  'Singapore',
  'United Arab Emirates',
  'Netherlands',
  'France',
  'Australia',
  'Japan',
  'Pakistan',
  'Nigeria',
  'Estonia',
  'Spain',
  'Mexico',
];

export const PHONE_CODES = ['+1', '+90', '+44', '+49', '+91', '+55', '+65', '+971', '+31', '+33', '+61', '+81', '+92', '+234', '+34', '+52'];

export const INDUSTRIES = [
  'Software & SaaS',
  'E-Commerce & Retail',
  'Digital Marketing & Agency',
  'Consulting & Advisory',
  'Fintech & Payments',
  'Content, Media & Creator',
  'Import / Export & Wholesale',
  'Real Estate Holding',
  'AI & Data Services',
  'Other',
];

export const HUB_ARTICLES: HubArticle[] = [
  {
    id: 'art_wy_vs_de',
    title: 'Wyoming LLC vs. Delaware C-Corp: Choosing the right state',
    category: 'Getting Started',
    readTime: '5 min read',
    updatedAt: 'Feb 2026',
    summary: 'Compare annual franchise fees, privacy laws, investor preferences, and pass-through taxation side by side.',
    body: [
      'Choosing between Wyoming and Delaware comes down to how you intend to fund and operate your company. For bootstrapped SaaS, e-commerce, and consulting businesses, a Wyoming LLC offers lower annual costs ($60/year), strong charging-order protection, and member privacy.',
      'If you plan to raise institutional venture capital, grant employee stock options, or eventually pursue an acquisition, investors overwhelmingly require a Delaware C-Corp. Delaware’s Court of Chancery provides predictable corporate case law recognized worldwide.',
      'International founders who do not live in the United States typically avoid state income tax in both states when income is not effectively connected to a physical US trade or business.',
    ],
  },
  {
    id: 'art_form_5472',
    title: 'IRS Form 1120 & Form 5472 guide for foreign-owned LLCs',
    category: 'Taxes & Compliance',
    readTime: '7 min read',
    updatedAt: 'Mar 2026',
    summary: 'Avoid the $25,000 IRS penalty by filing your annual pro-forma return and reportable transaction disclosures on time.',
    body: [
      'Every foreign-owned single-member US LLC classified as a disregarded entity must file an annual pro-forma Form 1120 together with Form 5472 by April 15 each year.',
      'Even if your company had zero revenue during the tax year, any capital contribution, owner reimbursement, or formation fee paid personally by the founder counts as a reportable related-party transaction.',
      'Enabling compliance reminders inside Foundpier keeps your Form 5472, state annual reports, and franchise tax deadlines visible 60, 30, and 7 days before due dates.',
    ],
  },
  {
    id: 'art_us_banking',
    title: 'How to open a US business bank account remotely',
    category: 'Banking',
    readTime: '4 min read',
    updatedAt: 'Jan 2026',
    summary: 'Exact documents fintech banks ask for—Articles, EIN CP 575, Operating Agreement, and passport verification.',
    body: [
      'Most non-resident founders successfully open accounts with modern US fintech banking platforms using four core records from your Documents Vault: stamped Articles of Organization, your official IRS EIN letter (CP 575 or 147C), a signed Operating Agreement, and a valid government passport.',
      'Banks also review your website and description of goods or services. Ensure your business description in your formation record accurately reflects your actual invoices, software product, or store URL.',
      'Avoid using a PO box for bank onboarding—your assigned Foundpier Virtual Business Address provides a real commercial street address.',
    ],
  },
  {
    id: 'art_ein_timeline',
    title: 'EIN timelines for non-SSN international founders',
    category: 'Getting Started',
    readTime: '3 min read',
    updatedAt: 'Feb 2026',
    summary: 'Why faxed Form SS-4 applications take longer than online SSN filings and what CP 575 looks like.',
    body: [
      'US residents with an SSN can obtain an EIN instantly online, while international founders without an SSN submit Form SS-4 via fax or mail directly to the IRS International EIN Operation.',
      'Standard processing averages 10–15 business days, though expedited tracking and follow-up calls often reduce total wait time during lower seasonal volume.',
      'Once assigned, your EIN Confirmation Letter (CP 575) is uploaded directly into your Foundpier Documents Vault and mirrored on your My Company dashboard.',
    ],
  },
  {
    id: 'art_annual_report',
    title: 'Keeping your LLC in Good Standing every year',
    category: 'Taxes & Compliance',
    readTime: '4 min read',
    updatedAt: 'Jan 2026',
    summary: 'State annual report fees, registered agent renewals, and how to reinstate an administratively dissolved entity.',
    body: [
      'Every state requires active entities to maintain a Registered Agent with a physical street address inside the state of formation and submit an annual or biennial report.',
      'Wyoming annual reports are due on the first day of your anniversary month and start at $60. Delaware LLC franchise tax is a flat $300 due by June 1 each year.',
      'Late filings trigger penalties and eventual administrative dissolution, which can freeze merchant processor and bank accounts until reinstated.',
    ],
  },
  {
    id: 'art_stripe_setup',
    title: 'Connecting Stripe & US payment processors to your LLC',
    category: 'Banking',
    readTime: '4 min read',
    updatedAt: 'Mar 2026',
    summary: 'Prepare clean KYC records so your payout schedule activates without compliance holds.',
    body: [
      'Once your EIN arrives and your US checking account is active, you can register a US Stripe or merchant processing account under your LLC’s legal name and matching address.',
      'Keep your exact legal suffix consistent across your bank statement, Articles of Organization, invoice footer, and payment gateway onboarding form.',
      'Use our exclusive Campaigns perks to claim fee-free processing credits and discounted virtual accounting software during your first year.',
    ],
  },
];

export const FAQS = [
  {
    q: 'Do I need to be a US citizen or visit the United States to form an LLC?',
    a: 'No. Founders from almost any country can legally own 100% of a US LLC or C-Corp remotely without a visa, SSN, or physical trip to the United States.',
  },
  {
    q: 'How does the LAUNCH20 promo code work?',
    a: 'Enter LAUNCH20 during Step 5 (Confirmation & Payment) of the Register Company wizard to receive an instant 20% discount off the Foundpier service fee. State filing fees and registered agent pass-through costs remain unchanged.',
  },
  {
    q: 'Where will my official Articles and EIN letter be delivered?',
    a: 'As soon as the state approves your filing or the IRS issues your EIN, our team uploads the official PDF to your Documents Vault and updates your live My Company status tracker.',
  },
  {
    q: 'Are my company filings and documents saved live in the cloud?',
    a: 'Yes. All accounts, company applications, formation status updates, and document records sync in real time with Firebase Firestore so changes made by our filing team appear immediately.',
  },
  {
    q: 'What is the difference between a Registered Agent and a Virtual Business Address?',
    a: 'A Registered Agent receives official state notices and legal service of process inside your state of formation. A Virtual Business Address is your everyday commercial mailing address for banks, vendors, and customer correspondence.',
  },
];

export const BOOKKEEPING_CYCLES = [
  { id: 'bk_1', month: 'December 2026', revenue: 18420, expenses: 6140, netProfit: 12280, pendingItems: 2, status: 'In Review' as const },
  { id: 'bk_2', month: 'November 2026', revenue: 15900, expenses: 5280, netProfit: 10620, pendingItems: 0, status: 'Reconciled' as const },
  { id: 'bk_3', month: 'October 2026', revenue: 14120, expenses: 4910, netProfit: 9210, pendingItems: 0, status: 'Reconciled' as const },
  { id: 'bk_4', month: 'September 2026', revenue: 12650, expenses: 5400, netProfit: 7250, pendingItems: 0, status: 'Reconciled' as const },
  { id: 'bk_5', month: 'August 2026', revenue: 10840, expenses: 4120, netProfit: 6720, pendingItems: 0, status: 'Reconciled' as const },
];
