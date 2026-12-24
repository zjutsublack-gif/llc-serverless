export type LandingViewId =
  | 'index'
  | 'services'
  | 'formation'
  | 'registered-agent'
  | 'ein'
  | 'itin'
  | 'operating-agreement'
  | 'annual-compliance'
  | 'bank-account'
  | 'web-app-development'
  | 'ui-ux-design';

export type PastelTheme = 'peach' | 'mint' | 'sun' | 'sky' | 'lilac';

export interface ServiceLinkItem {
  id: Exclude<LandingViewId, 'index' | 'services'>;
  label: string;
  price: string;
  theme: PastelTheme;
}

export interface TimelineStep {
  id: string;
  num: number;
  title: string;
  subtitle: string;
  time: string;
  range: string;
  description: string;
  bullets: string[];
}

export interface ServiceDetailPageData {
  id: Exclude<LandingViewId, 'index' | 'services'>;
  theme: PastelTheme;
  headlineWords: string[];
  lead: string;
  price: string;
  timing: string;
  marqueeText: string;
  overview: string;
  whatWeDo: string[];
  whatYouNeed: string[];
  howItWorks: Array<{ title: string; text: string }>;
  inDetail: Array<{ title: string; text: string }>;
  goodToKnow: string[];
  faqs: Array<{ q: string; a: string }>;
}

export const ALL_SERVICE_LINKS: ServiceLinkItem[] = [
  { id: 'formation', label: 'LLC and C-Corp formation', price: 'From $348', theme: 'peach' },
  { id: 'registered-agent', label: 'Registered agent', price: 'Included with formation', theme: 'lilac' },
  { id: 'ein', label: 'EIN and Tax ID', price: '$99', theme: 'mint' },
  { id: 'itin', label: 'ITIN', price: '$249', theme: 'sun' },
  { id: 'operating-agreement', label: 'Operating agreement', price: 'Ask us', theme: 'peach' },
  { id: 'annual-compliance', label: 'Annual compliance', price: 'Ask us', theme: 'mint' },
  { id: 'bank-account', label: 'US bank account', price: 'From $129', theme: 'sky' },
];

export const STACKING_SERVICE_CARDS: Array<{
  title: string;
  description: string;
  cta: string;
  pricePrefix?: string;
  price: string;
  theme: PastelTheme;
  target: LandingViewId | 'signup';
}> = [
  {
    title: 'Register LLC / C-Corp',
    description:
      'Five guided steps across our supported states, with live state filing fee calculation and vault delivery.',
    cta: 'Start formation',
    pricePrefix: 'From',
    price: '$348',
    theme: 'peach',
    target: 'formation',
  },
  {
    title: 'Apply for EIN',
    description:
      'IRS Form SS-4 preparation, filing coordination, and your official CP 575 confirmation letter in your vault.',
    cta: 'Apply for EIN',
    price: '$99',
    theme: 'mint',
    target: 'ein',
  },
  {
    title: 'Apply for ITIN',
    description:
      'Form W-7 preparation by certified acceptance partners for international founders who need a US tax ID.',
    cta: 'Apply for ITIN',
    price: '$249',
    theme: 'sun',
    target: 'itin',
  },
  {
    title: 'Apply for US banking',
    description:
      'Choose between US virtual banks and US physical banks, with live pricing set by our operations desk.',
    cta: 'Apply for banking',
    pricePrefix: 'From',
    price: '$129',
    theme: 'sky',
    target: 'bank-account',
  },
  {
    title: 'Business Website',
    description:
      'A website for your new US company, so customers can find you and get in touch.',
    cta: 'Ask about a website',
    pricePrefix: 'Price',
    price: 'Ask us',
    theme: 'lilac',
    target: 'signup',
  },
];

export interface DeckCardItem {
  id: string;
  targetView: LandingViewId;
  anchor?: string;
  indexLabel: string;
  tag: string;
  price: string;
  title: string;
  description: string;
  timing: string;
  cta: string;
}

export const DECK_CARDS: DeckCardItem[] = [
  {
    id: 'remote-setup',
    targetView: 'index',
    anchor: 'path',
    indexLabel: '01',
    tag: '01 · Remote Setup',
    price: 'Global',
    title: 'No US visit required',
    description:
      'Form your entity, receive official state approval, and coordinate federal tax IDs entirely from abroad without an SSN.',
    timing: 'Built for non-residents',
    cta: 'See how it works',
  },
  {
    id: 'state-guidance',
    targetView: 'formation',
    indexLabel: '02',
    tag: '02 · State Guidance',
    price: 'DE · WY · NM',
    title: 'Pick the right state',
    description:
      'Wyoming and New Mexico keep yearly costs low; Delaware is standard for startups raising venture capital.',
    timing: 'LLC & C-Corp ready',
    cta: 'Compare structures',
  },
  {
    id: 'compliance',
    targetView: 'annual-compliance',
    indexLabel: '03',
    tag: '03 · Compliance',
    price: 'Ongoing',
    title: 'Stay in good standing',
    description:
      'Keep track of registered agent renewals, annual reports, franchise tax dates, and IRS Form 5472 obligations.',
    timing: 'BOI exempt for US entities',
    cta: 'View compliance',
  },
  {
    id: 'document-vault',
    targetView: 'index',
    anchor: 'tools',
    indexLabel: '04',
    tag: '04 · Document Vault',
    price: 'Organized',
    title: 'Every filing, one vault',
    description:
      'Store your approved Articles, IRS CP 575 letter, operating agreement, and bank-ready documents in one workspace.',
    timing: 'Always accessible',
    cta: 'After-launch tools',
  },
];

export const DECK_MARQUEE_ROWS: Array<{ text: string; reverse?: boolean }> = [
  { text: 'Remote Setup • No US Visit Required • Remote Setup • No US Visit Required • ' },
  { text: 'Delaware • Wyoming • New Mexico • LLC & C-Corp • Delaware • Wyoming • ', reverse: true },
  { text: 'Compliance • Annual Reports • Document Vault • Compliance • Document Vault • ' },
];

export const SEQUENTIAL_STEPS: TimelineStep[] = [
  {
    id: 's1',
    num: 1,
    title: 'File with the state',
    subtitle: 'Your company legally comes into existence',
    time: '1–3 days',
    range: 'Range: 1–3 business days',
    description:
      'We run a name-availability check, prepare your Articles of Organization (LLC) or Certificate of Formation (Corp), and file them with the Secretary of State. When the state approves, your company legally exists — and nothing downstream can start until it does.',
    bullets: [
      'Chosen formation state',
      'Company name',
      'Registered agent (included)',
      'State filing fee',
      'Owner / organizer details',
    ],
  },
  {
    id: 's2',
    num: 2,
    title: 'Get your EIN',
    subtitle: 'Your company’s federal tax ID',
    time: '~4 days',
    range: 'Range: ~4 days to ~4 weeks',
    description:
      'Once the company exists, we apply to the IRS for your Employer Identification Number — the tax ID your business uses to open a bank account, hire, and file taxes. It is assigned to the named legal entity, which is why we form the company first.',
    bullets: [
      'Approved formation documents',
      'Completed Form SS-4',
      'Responsible-party details (“Foreign” / “N/A” on line 7b if no SSN/ITIN)',
    ],
  },
];

export const PARALLEL_STEPS: TimelineStep[] = [
  {
    id: 's3',
    num: 3,
    title: 'Apply for your ITIN',
    subtitle: 'Your personal US tax ID — only if you need one',
    time: '~7 weeks',
    range: 'Range: ~7 to 11 weeks',
    description:
      'If your personal circumstances require a US taxpayer ID, we help you file Form W-7 — usually alongside a federal tax return or a documented exception. Because it depends only on your tax status, it runs in parallel with your bank account and never holds up your company.',
    bullets: [
      'A qualifying US tax purpose',
      'Completed Form W-7',
      'Valid passport / accepted ID',
      'Attached federal tax return, unless an exception applies',
    ],
  },
  {
    id: 's4',
    num: 4,
    title: 'Open your US bank account',
    subtitle: 'Start receiving and spending in USD',
    time: '~2 days',
    range: 'Range: ~1 to 5 business days',
    description:
      'You can open a US business account with just your EIN — no ITIN or SSN needed. For most fintech providers it is a remote application using your EIN, formation documents, and passport; approval is case-by-case and depends on your country of residence and business.',
    bullets: [
      'EIN confirmation letter — no ITIN or SSN needed',
      'Formation documents',
      'Valid passport (some ask for a second ID)',
      'Sometimes a US business address',
    ],
  },
  {
    id: 's5',
    num: 5,
    title: 'Confirm your FinCEN BOI status',
    subtitle: 'Beneficial-ownership reporting — usually nothing to file',
    time: 'Exempt (US)',
    range: 'Range: No filing for US-formed companies',
    description:
      'Once your company exists, we check whether you have a FinCEN beneficial-ownership (BOI) obligation. Under FinCEN’s final rule, effective August 14, 2026, US-formed entities file nothing — but we confirm it and flag you if the rules change, so you are never caught out.',
    bullets: ['Beneficial-owner details on file, in case rules change'],
  },
];

export const HOME_TOOLS = [
  { name: 'Bookkeeping', desc: 'Keep your company’s books.' },
  { name: 'Tax Center', desc: 'Handle your tax forms.' },
  { name: 'Mailroom', desc: 'Manage business mail.' },
  { name: 'Documents', desc: 'Store company files.' },
  { name: 'Trademark', desc: 'Look after your brand.' },
];

export type FaqCategory = 'Business' | 'IT Services';

export interface HomeFaqItem {
  id: string;
  category: FaqCategory;
  q: string;
  a: string;
}

export const HOME_FAQS: HomeFaqItem[] = [
  {
    id: 'faq-live-us',
    category: 'Business',
    q: 'Do I need to live in the US to form a company?',
    a: 'No. Non-residents can form a US LLC or C-Corp entirely remotely without visiting the US or holding an SSN. Banking approval depends on each bank’s own compliance review and your country of residence.',
  },
  {
    id: 'faq-ein',
    category: 'Business',
    q: 'What is an EIN and how long does it take?',
    a: 'An Employer Identification Number (EIN) is the federal tax ID issued by the IRS to your company. We prepare Form SS-4 and coordinate filing; once processed, you receive your official CP 575 confirmation letter inside your document vault.',
  },
  {
    id: 'faq-itin',
    category: 'Business',
    q: 'Do I need an ITIN before opening a bank account?',
    a: 'No. Most founders can apply for a US business bank account using their EIN, formation documents, and passport. An ITIN is only needed if your personal tax situation requires an individual US taxpayer ID.',
  },
  {
    id: 'faq-state',
    category: 'Business',
    q: 'Which state should I pick for my LLC or C-Corp?',
    a: 'Wyoming and New Mexico are popular for low ongoing fees and simple annual maintenance. Delaware is the standard choice for startups planning to raise venture capital or issue equity to investors.',
  },
  {
    id: 'faq-it-alongside',
    category: 'IT Services',
    q: 'Can Foundpier build our website or software alongside formation?',
    a: 'Yes. Our engineering team works in parallel with your company setup to design and ship marketing sites, web apps, mobile products, and internal automation so your launch assets are ready when your bank account opens.',
  },
  {
    id: 'faq-it-pricing',
    category: 'IT Services',
    q: 'How is pricing handled for IT Services?',
    a: 'Every IT engagement is scoped individually based on deliverables, timeline, and technical complexity. After a short discovery brief, you receive a transparent fixed-scope or monthly retainer proposal with no hidden fees.',
  },
  {
    id: 'faq-it-ownership',
    category: 'IT Services',
    q: 'Do we own the source code and cloud accounts?',
    a: 'Yes, 100%. All repositories, cloud infrastructure, domains, design files, and third-party accounts are provisioned under your company’s name and transferred directly to your team upon completion.',
  },
  {
    id: 'faq-it-maintenance',
    category: 'IT Services',
    q: 'Do you offer ongoing maintenance after launch?',
    a: 'Yes. We provide optional ongoing support plans covering bug fixes, security updates, uptime monitoring, performance tuning, and iterative feature development as your business grows.',
  },
];

export type BusinessServiceViewId = Exclude<
  LandingViewId,
  'index' | 'services' | 'web-app-development' | 'ui-ux-design'
>;

export const SERVICE_PAGES: Record<BusinessServiceViewId, ServiceDetailPageData> = {
  'registered-agent': {
    id: 'registered-agent',
    theme: 'lilac',
    headlineWords: ['A', 'registered', 'agent', 'in', 'your', 'state'],
    lead: 'Someone in your formation state to receive legal and state mail for your company.',
    price: 'Included with formation',
    timing: 'Set up with your formation',
    marqueeText: 'Registered agent ✱ Registered agent ✱ Registered agent ✱ ',
    overview:
      'Every LLC and corporation needs a registered agent with a street address in its state of formation. The agent accepts legal papers and official state notices during business hours. It is not a general business mailing address.',
    whatWeDo: ['Receive legal mail', 'Help keep your company in good standing'],
    whatYouNeed: ['Your company name', 'Formation state', 'Contact details'],
    howItWorks: [
      { title: 'Appoint the agent', text: 'The agent is named on your formation documents.' },
      { title: 'Receive notices', text: 'Legal and state mail arrives at the agent’s address.' },
      { title: 'Get it to you', text: 'The documents are passed on so you can act in time.' },
      { title: 'Renew', text: 'The appointment has to stay active for as long as the company exists.' },
    ],
    inDetail: [
      { title: 'What arrives', text: 'Lawsuit papers, state notices and annual report reminders.' },
      {
        title: 'Physical address',
        text: 'The agent needs a street address in your state of formation. A P.O. box does not qualify.',
      },
      {
        title: 'If you have none',
        text: 'A company without an agent can lose good standing and eventually be dissolved by the state.',
      },
      {
        title: 'Not a mailing address',
        text: 'The agent receives official and legal documents. General business mail needs a separate service.',
      },
    ],
    goodToKnow: [
      'Available during business hours',
      'Required in every state where your company is registered',
      'Changing agents means filing a form with the state',
    ],
    faqs: [
      {
        q: 'Can I be my own agent?',
        a: 'Only if you have a physical street address in that state and are available during business hours.',
      },
      {
        q: 'What if I have none?',
        a: 'The state can mark the company as not in good standing and eventually dissolve it.',
      },
      { q: 'Is this my office address?', a: 'No. Ask about a mailing address separately.' },
    ],
  },
  'bank-account': {
    id: 'bank-account',
    theme: 'sky',
    headlineWords: ['Apply', 'for', 'a', 'US', 'business', 'account'],
    lead: 'We prepare your documents. The bank decides on approval.',
    price: 'From $129',
    timing: 'About 1 to 5 business days',
    marqueeText: 'US bank account ✱ US bank account ✱ US bank account ✱ ',
    overview:
      'A US business account lets your company receive and spend in dollars. Many fintech providers accept remote applications, while traditional banks often want a visit. Every bank runs its own checks and can refuse.',
    whatWeDo: ['Prepare your application documents', 'Guide you through the application'],
    whatYouNeed: [
      'EIN confirmation letter',
      'Formation documents',
      'Valid passport',
      'Sometimes a US business address',
    ],
    howItWorks: [
      { title: 'Get your EIN', text: 'Apply after the company and EIN exist.' },
      { title: 'Choose a provider', text: 'Virtual or physical, based on where you can be.' },
      {
        title: 'Prepare documents',
        text: 'Formation papers, EIN letter, passport and proof of business activity.',
      },
      { title: 'Apply and respond', text: 'Answer the bank’s questions quickly.' },
    ],
    inDetail: [
      {
        title: 'Banks and fintechs',
        text: 'Many remote-friendly providers are fintechs that hold funds with partner banks.',
      },
      {
        title: 'Your business',
        text: 'Expect questions about what you sell, who your customers are and where money comes from.',
      },
      {
        title: 'Restrictions',
        text: 'Some countries and industries are not accepted. Each provider sets its own list.',
      },
      {
        title: 'If declined',
        text: 'Check the reason, fix any mismatched documents, and consider another provider.',
      },
    ],
    goodToKnow: [
      'EIN confirmation letter and formation documents',
      'Valid passport',
      'A business address or website may be requested',
    ],
    faqs: [
      {
        q: 'Is approval guaranteed?',
        a: 'No. The provider makes the decision based on your country, documents, and business.',
      },
      {
        q: 'Do I need an ITIN?',
        a: 'Many providers accept an EIN and passport without one.',
      },
      {
        q: 'Must I travel?',
        a: 'Some physical banks require it. Confirm before you apply.',
      },
    ],
  },
  'operating-agreement': {
    id: 'operating-agreement',
    theme: 'peach',
    headlineWords: ['Put', 'your', 'ownership', 'in', 'writing'],
    lead: 'An operating agreement for an LLC, or bylaws for a corporation.',
    price: 'Ask us',
    timing: 'Ask us',
    marqueeText: 'Operating agreement ✱ Operating agreement ✱ Operating agreement ✱ ',
    overview:
      'This is your company’s rulebook: who owns what, who decides, how money is shared and what happens if someone leaves. LLCs use an operating agreement and corporations use bylaws. Banks often ask to see it.',
    whatWeDo: ['Draft to match your ownership', 'Send it to you to sign'],
    whatYouNeed: ['Owner names and shares', 'Management structure'],
    howItWorks: [
      { title: 'Share the details', text: 'Tell us the owners, their shares and who manages.' },
      { title: 'Draft', text: 'We prepare a document to match.' },
      {
        title: 'Review',
        text: 'Check it, ideally with a lawyer if there are several owners.',
      },
      { title: 'Sign and store', text: 'All owners sign and you keep a copy.' },
    ],
    inDetail: [
      { title: 'Ownership', text: 'Who owns what share and what each person contributed.' },
      { title: 'Control', text: 'Who makes day-to-day decisions and which ones need a vote.' },
      {
        title: 'Money',
        text: 'How profits and losses are split and when distributions are paid.',
      },
      {
        title: 'Changes',
        text: 'What happens when a member leaves, sells, or the company closes.',
      },
    ],
    goodToKnow: [
      'Useful even with one owner, to show the company is separate from you',
      'Banks may ask for it',
      'Corporations use bylaws instead',
    ],
    faqs: [
      {
        q: 'Do I need one with a single owner?',
        a: 'It is still recommended, as it shows the company is separate from you.',
      },
      {
        q: 'Is it filed with the state?',
        a: 'Generally no. You keep it with your company records.',
      },
      {
        q: 'Can it be changed later?',
        a: 'Yes, by following the amendment terms written into it with the owners’ agreement.',
      },
    ],
  },
  'annual-compliance': {
    id: 'annual-compliance',
    theme: 'mint',
    headlineWords: ['Keep', 'your', 'company', 'in', 'good', 'standing'],
    lead: 'Reminders and filing help for annual reports and franchise tax.',
    price: 'Ask us',
    timing: 'Yearly, dates vary by state',
    marqueeText: 'Annual compliance ✱ Annual compliance ✱ Annual compliance ✱ ',
    overview:
      'A US company has yearly duties even with no sales. State reports and taxes vary. A foreign-owned single-member LLC generally also files IRS Form 5472 with a pro forma Form 1120, and the penalty for missing it starts at $25,000.',
    whatWeDo: ['Deadline reminders', 'Annual report filing support'],
    whatYouNeed: ['Company details', 'Formation state'],
    howItWorks: [
      { title: 'Note your dates', text: 'Deadlines depend on your state and entity type.' },
      {
        title: 'Collect information',
        text: 'Confirm owners, addresses and the year’s transactions.',
      },
      {
        title: 'File',
        text: 'Annual report or franchise tax goes to the state, returns go to the IRS.',
      },
      { title: 'Keep proof', text: 'Save every filing receipt.' },
    ],
    inDetail: [
      {
        title: 'State reports',
        text: 'Most states want an annual or periodic report with a fee. New Mexico LLCs do not file one.',
      },
      {
        title: 'Franchise tax',
        text: 'Some states, including Delaware, charge a yearly amount even with no revenue.',
      },
      {
        title: 'Foreign-owned single-member LLC',
        text: 'Usually files Form 5472 with a pro forma Form 1120. The penalty for missing it starts at $25,000.',
      },
      {
        title: 'BOI reporting',
        text: 'US-formed companies are exempt under FinCEN’s August 2026 final rule.',
      },
    ],
    goodToKnow: [
      'Due dates depend on your state and entity type',
      'Late filing can bring penalties or loss of good standing',
      'Keep bookkeeping current through the year',
    ],
    faqs: [
      {
        q: 'No income, do I still file?',
        a: 'Often yes. State reports and some federal forms apply regardless of revenue.',
      },
      {
        q: 'What are typical state dates?',
        a: 'Delaware LLC tax is due June 1. Wyoming reports are due by your anniversary month.',
      },
      {
        q: 'Is tax advice included?',
        a: 'No. Ask a qualified tax professional.',
      },
    ],
  },
  ein: {
    id: 'ein',
    theme: 'mint',
    headlineWords: ['Get', 'your', 'company’s', 'EIN'],
    lead: 'The federal tax ID your business uses for banking, hiring and taxes.',
    price: '$99',
    timing: 'About 4 days to 4 weeks',
    marqueeText: 'EIN and Tax ID ✱ EIN and Tax ID ✱ EIN and Tax ID ✱ ',
    overview:
      'An Employer Identification Number is a nine-digit number the IRS gives your business. Banks and payment providers ask for it. Founders without an SSN cannot use the IRS online application, so the form goes by fax or mail.',
    whatWeDo: [
      'Prepare Form SS-4',
      'Coordinate the IRS filing',
      'Store your confirmation letter',
    ],
    whatYouNeed: ['Approved formation documents', 'Responsible-party details'],
    howItWorks: [
      { title: 'Form first', text: 'The IRS issues the EIN to a company that already exists.' },
      {
        title: 'Prepare Form SS-4',
        text: 'We fill it in with your responsible-party details.',
      },
      { title: 'Submit to the IRS', text: 'Fax is much faster than mail.' },
      { title: 'Receive confirmation', text: 'Your EIN letter is saved to your vault.' },
    ],
    inDetail: [
      {
        title: 'When you need it',
        text: 'Opening a bank account, joining payment processors, hiring staff and filing federal returns.',
      },
      {
        title: 'Cost from the IRS',
        text: 'The IRS charges nothing for an EIN. Our fee covers preparing and following up the application.',
      },
      {
        title: 'Responsible party',
        text: 'A person who controls the company. The IRS asks for their name on Form SS-4.',
      },
      {
        title: 'Keep the letter',
        text: 'The IRS confirmation notice (CP 575) is often requested by banks. A 147C letter can replace it.',
      },
    ],
    goodToKnow: [
      'Names and addresses are checked against your formation documents',
      'Fax applications often take a few weeks',
      'Mail applications take longer',
    ],
    faqs: [
      {
        q: 'Do I need an ITIN first?',
        a: 'No. Line 7b can show “Foreign” if you have no SSN or ITIN.',
      },
      {
        q: 'How long does it take?',
        a: 'Around 4 days at best, and several weeks if the IRS is busy or you apply by mail.',
      },
      {
        q: 'Can it be refused?',
        a: 'Errors or mismatched details can delay it, so the names must match your filing.',
      },
      {
        q: 'Does an EIN expire?',
        a: 'No. It stays with the entity and is not reused.',
      },
    ],
  },
  formation: {
    id: 'formation',
    theme: 'peach',
    headlineWords: ['Form', 'your', 'US', 'company'],
    lead: 'We file your LLC or C-Corp with the state you choose.',
    price: 'From $348',
    timing: '1–3 business days',
    marqueeText: 'LLC and C-Corp formation ✱ LLC and C-Corp formation ✱ LLC and C-Corp formation ✱ ',
    overview:
      'Forming a company creates a legal entity separate from you. An LLC is simple and flexible. A C-Corporation is the usual choice if you plan to raise venture capital. Nothing else, including your EIN or bank account, can start until the state approves the filing.',
    whatWeDo: [
      'Name availability check',
      'Articles of Organization or Certificate of Formation',
      'Filing with the Secretary of State',
    ],
    whatYouNeed: [
      'Company name',
      'Formation state',
      'Owner details',
      'State filing fee',
    ],
    howItWorks: [
      {
        title: 'Choose your structure and state',
        text: 'Pick LLC or C-Corp and where to register. Wyoming is popular for low fees, Delaware for startups raising money.',
      },
      {
        title: 'Check the name',
        text: 'We search the state’s records to see whether your name is available.',
      },
      {
        title: 'File the documents',
        text: 'We prepare Articles of Organization or a Certificate of Formation and submit them.',
      },
      {
        title: 'Receive your company',
        text: 'Once approved, your filed documents are stored in your vault.',
      },
    ],
    inDetail: [
      {
        title: 'LLC',
        text: 'Flexible ownership and light paperwork. A common choice for e-commerce, agencies and solo founders.',
      },
      {
        title: 'C-Corporation',
        text: 'Issues shares and is the structure investors usually expect. It pays corporate tax on profits.',
      },
      {
        title: 'S-Corporation',
        text: 'A tax election rather than a separate entity. Non-resident aliens cannot be shareholders.',
      },
      {
        title: 'Choosing a state',
        text: 'Wyoming and New Mexico keep yearly costs low. Delaware suits startups raising capital. If you operate inside one state, you will usually need to register there.',
      },
    ],
    goodToKnow: [
      'Name availability check',
      'Articles of Organization or Certificate of Formation',
      'State approval usually takes a few business days, longer in busy periods or some states',
    ],
    faqs: [
      {
        q: 'Do I need to visit the US?',
        a: 'No. Formation can be completed remotely, and no SSN is needed to form a company.',
      },
      {
        q: 'Do I need an SSN?',
        a: 'No. You can form an LLC or C-Corp without one.',
      },
      {
        q: 'Which state should I pick?',
        a: 'If you operate from one US state, that state is usually the right one. Forming elsewhere can mean registering twice.',
      },
      {
        q: 'Are state fees fixed?',
        a: 'No. Each state sets its own fees and can change them.',
      },
    ],
  },
  itin: {
    id: 'itin',
    theme: 'sun',
    headlineWords: ['Apply', 'for', 'your', 'ITIN'],
    lead: 'A personal US tax ID, only if your tax situation calls for one.',
    price: '$249',
    timing: 'About 7 to 11 weeks',
    marqueeText: 'ITIN ✱ ITIN ✱ ITIN ✱ ',
    overview:
      'An Individual Taxpayer Identification Number is for people who need a US tax ID but cannot get a Social Security number. It identifies you, not your company, and most founders do not need one to form a company, get an EIN or apply for a bank account.',
    whatWeDo: ['Prepare Form W-7', 'Check your supporting documents'],
    whatYouNeed: [
      'A qualifying US tax purpose',
      'Passport or accepted ID',
      'Federal tax return, unless an exception applies',
    ],
    howItWorks: [
      {
        title: 'Confirm you qualify',
        text: 'We check the tax purpose or exception that applies.',
      },
      {
        title: 'Gather documents',
        text: 'A passport is the simplest proof of identity and foreign status.',
      },
      {
        title: 'Prepare Form W-7',
        text: 'It usually goes with a federal tax return.',
      },
      { title: 'Wait for the IRS', text: 'The number arrives by letter.' },
    ],
    inDetail: [
      {
        title: 'Who needs one',
        text: 'People with a US tax filing or reporting need who cannot get an SSN. Not every founder does.',
      },
      {
        title: 'What it does not do',
        text: 'It does not give permission to work or any immigration status.',
      },
      {
        title: 'Identity documents',
        text: 'A valid passport is the simplest proof. Otherwise the IRS asks for a combination of documents.',
      },
      {
        title: 'Usual attachment',
        text: 'Form W-7 normally goes with a federal tax return, unless an exception applies.',
      },
    ],
    goodToKnow: [
      'IRS processing is commonly around 7 weeks',
      'Allow 9 to 11 weeks in tax season or when applying from abroad',
      'Your company can operate and get an EIN while you wait',
    ],
    faqs: [
      {
        q: 'Is an ITIN a work permit?',
        a: 'No. It gives no right to work or live in the US.',
      },
      {
        q: 'Do I send my passport?',
        a: 'A certifying acceptance agent can verify it so the original need not be mailed.',
      },
      {
        q: 'Does an ITIN expire?',
        a: 'Yes, if it is not used on a federal tax return for three consecutive years.',
      },
    ],
  },
};

export interface MegaMenuLinkItem {
  label: string;
  price: string;
  href: string;
  view: LandingViewId;
  anchor?: string;
}

export const MEGA_MENU_BUSINESS: MegaMenuLinkItem[] = [
  { label: 'LLC & C-Corp formation', price: 'From $348', href: '#p-formation', view: 'formation' },
  { label: 'Registered agent', price: 'Included', href: '#p-registered-agent', view: 'registered-agent' },
  { label: 'EIN & Tax ID', price: '$99', href: '#p-ein', view: 'ein' },
  { label: 'ITIN application', price: '$249', href: '#p-itin', view: 'itin' },
  { label: 'Operating agreement', price: 'Ask us', href: '#p-operating-agreement', view: 'operating-agreement' },
  { label: 'Annual compliance', price: 'Ask us', href: '#p-annual-compliance', view: 'annual-compliance' },
  { label: 'US bank account', price: 'From $129', href: '#p-bank-account', view: 'bank-account' },
];

export const MEGA_MENU_IT: Array<MegaMenuLinkItem & { description: string }> = [
  {
    label: 'Web & App Development',
    price: 'From $1,200',
    href: '#p-web-app-development',
    view: 'web-app-development',
    description: 'Production web apps, customer portals, and mobile products built to scale.',
  },
  {
    label: 'UI/UX & Product Design',
    price: 'From $950',
    href: '#p-ui-ux-design',
    view: 'ui-ux-design',
    description: 'Design systems, user flows, prototypes, and high-converting marketing sites.',
  },
  {
    label: 'AI & Automation',
    price: 'Custom',
    href: '#p-services',
    view: 'services',
    anchor: 'it-services',
    description: 'Workflow automation, internal copilots, document parsing, and API integrations.',
  },
  {
    label: 'Cloud & DevOps',
    price: 'Custom',
    href: '#p-services',
    view: 'services',
    anchor: 'it-services',
    description: 'Infrastructure setup, CI/CD pipelines, monitoring, and cost optimization.',
  },
  {
    label: 'Custom Software',
    price: 'Custom',
    href: '#p-services',
    view: 'services',
    anchor: 'it-services',
    description: 'Bespoke internal platforms, ERP connectors, and multi-tenant SaaS backends.',
  },
  {
    label: 'Cybersecurity & Support',
    price: 'Custom',
    href: '#p-services',
    view: 'services',
    anchor: 'it-services',
    description: 'Security audits, access hardening, compliance readiness, and ongoing support.',
  },
];

export const MENU_SECTIONS: Record<
  'Services' | 'Company',
  Array<{ label: string; href: string; view?: LandingViewId; anchor?: string }>
> = {
  Services: [
    { label: 'All services', href: '#p-services', view: 'services' },
    ...ALL_SERVICE_LINKS.map((s) => ({
      label: s.label,
      href: `#p-${s.id}`,
      view: s.id,
    })),
  ],
  Company: [
    { label: 'How it works', href: '#path', view: 'index', anchor: 'path' },
    { label: 'Banking', href: '#banking', view: 'index', anchor: 'banking' },
    { label: 'FAQ', href: '#faq', view: 'index', anchor: 'faq' },
  ],
};

