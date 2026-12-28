export interface FaqEntry {
  id: string;
  category: string;
  question: string;
  answer: string;
  related?: string[];
}

export const FAQ_CATEGORIES = [
  'Quotes & Policies',
  'Claims',
  'Payments',
  'Documents & KYC',
  'Privacy & Security',
  'Calculators',
] as const;

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'quote-binding',
    category: 'Quotes & Policies',
    question: 'Are quotes shown in QuickCover binding insurer offers?',
    answer:
      'No. Premiums calculated in this app without a live insurer connection are clearly labelled indicative estimates. A binding premium, coverage acceptance and policy issuance can only come from an authorised insurer after underwriting.',
    related: ['policy-active', 'gst-in-estimates'],
  },
  {
    id: 'policy-active',
    category: 'Quotes & Policies',
    question: 'When does a policy become officially active?',
    answer:
      'Only after payment verification succeeds server-side and the authorised insurer confirms cover and issues a policy number. Saving a draft in this app does not create or activate any insurance policy.',
    related: ['quote-binding', 'payments-verified'],
  },
  {
    id: 'gst-in-estimates',
    category: 'Quotes & Policies',
    question: 'Why do estimates include 18% GST?',
    answer:
      'Most general insurance premiums in India attract 18% GST, while some life and health products follow different tax treatment. Our indicative engine applies an assumed 18% GST for consistency; your actual policy schedule and tax treatment will differ by product and insurer.',
    related: ['quote-binding', 'payments-verified'],
  },
  {
    id: 'tp-vs-comprehensive',
    category: 'Quotes & Policies',
    question: 'What is the difference between third-party and comprehensive motor cover?',
    answer:
      'Third-party cover meets the legal requirement and pays for injury or property damage your vehicle causes to others. Comprehensive cover adds protection for your own vehicle against accidents, theft, fire and listed natural calamities. Optional add-ons require comprehensive cover.',
    related: ['ncb-explained', 'own-damage'],
  },
  {
    id: 'ncb-explained',
    category: 'Quotes & Policies',
    question: 'How does No Claim Bonus (NCB) work?',
    answer:
      'NCB is a discount on the own-damage premium that grows with each claim-free policy year, up to 50% in the standard scale. Making a claim can reset the bonus unless you have opted for an NCB protection add-on.',
    related: ['tp-vs-comprehensive', 'own-damage'],
  },
  {
    id: 'own-damage',
    category: 'Quotes & Policies',
    question: 'Can I buy own-damage cover without a previous policy?',
    answer:
      'Yes, but the insurer usually needs a self-inspection of the vehicle and may apply terms based on its age and condition. Providing accurate previous-policy and claim information helps avoid disputes at claim time.',
    related: ['ncb-explained', 'tp-vs-comprehensive'],
  },
  {
    id: 'claim-approval',
    category: 'Claims',
    question: 'Does submitting a claim guarantee approval or settlement?',
    answer:
      'No. Every claim is assessed by the authorised insurer or its claims team against the policy wording, exclusions, deductibles, waiting periods and required documents. Approval, deductions and timelines depend on the facts of the claim.',
    related: ['claim-timeline', 'claim-documents'],
  },
  {
    id: 'claim-timeline',
    category: 'Claims',
    question: 'How long does a claim take to settle?',
    answer:
      'Timelines vary by claim type, insurer and whether documents are complete. A registered claim is usually reviewed first, may require a surveyor or medical records, then moves to approval and settlement. Use Track Claim to see the latest status recorded in the backend.',
    related: ['claim-approval', 'claim-track-mismatch'],
  },
  {
    id: 'claim-documents',
    category: 'Claims',
    question: 'Which documents are generally needed for a claim?',
    answer:
      'Most claims need the claim form, policy details, identity and address proof, and incident-specific papers — such as FIR and repair estimate for motor, discharge summary and bills for health, or cancellation invoices for travel. The checklist on the Claims page lists typical documents; the insurer may ask for more.',
    related: ['claim-approval', 'health-waiting-periods'],
  },
  {
    id: 'claim-track-mismatch',
    category: 'Claims',
    question: 'Why does claim tracking say no claim was found?',
    answer:
      'For your privacy, tracking requires both the claim reference number and the mobile number registered on the policy. If either does not match the backend record, the same generic message is shown. Contact support if you are sure your details are correct.',
    related: ['claim-timeline', 'privacy-data-stored'],
  },
  {
    id: 'payments-verified',
    category: 'Payments',
    question: 'How are online payments verified?',
    answer:
      'The backend is designed to verify payment-gateway signatures server-side. This demonstration build does not process real payments, does not collect card credentials, and never marks a policy active from a browser callback.',
    related: ['policy-active', 'privacy-data-stored'],
  },
  {
    id: 'premium-payment',
    category: 'Payments',
    question: 'Can I pay premiums through QuickCover?',
    answer:
      'Not in this build. Premium payments must be made only through the authorised insurer or an authorised intermediary channel. Never send money to personal accounts or pay against unofficial QR codes.',
    related: ['policy-active', 'payments-verified'],
  },
  {
    id: 'vehicle-pan-check',
    category: 'Documents & KYC',
    question: 'Does the vehicle or PAN checker verify government records?',
    answer:
      'No. Built-in utilities validate formatting and parse state, RTO or entity codes locally. Official record verification requires authorised registry or API integrations.',
    related: ['ckyc-explained', 'privacy-data-stored'],
  },
  {
    id: 'ckyc-explained',
    category: 'Documents & KYC',
    question: 'What is CKYC and do I need it?',
    answer:
      'CKYC (Central KYC) is a one-time KYC registry for financial products. Insurers may ask for your 14-digit CKYC number or complete KYC during proposal. QuickCover does not issue or store CKYC records itself.',
    related: ['vehicle-pan-check', 'privacy-data-stored'],
  },
  {
    id: 'health-waiting-periods',
    category: 'Documents & KYC',
    question: 'Why do health policies have waiting periods?',
    answer:
      'Waiting periods are designed to prevent misuse and keep premiums fair. Common examples are an initial 30-day waiting period, 1–2 year waiting periods for specified illnesses and 2–4 years for pre-existing diseases. Porting can preserve accrued credits.',
    related: ['claim-documents', 'claim-approval'],
  },
  {
    id: 'privacy-data-stored',
    category: 'Privacy & Security',
    question: 'What information is stored in my browser?',
    answer:
      'Quote drafts, portal demo records and display preferences are stored in this browser only. Public contact submissions and claim-tracking requests are sent to the backend API when it is available; quote calculations happen locally in your browser.',
    related: ['payments-verified', 'contact-storage'],
  },
  {
    id: 'contact-storage',
    category: 'Privacy & Security',
    question: 'What happens when I submit the contact form?',
    answer:
      'Your name, email, mobile number, subject and message are validated, rate-limited and stored as a support ticket so the desk can respond. We do not ask for passwords, OTPs or full card numbers — never include them in a message.',
    related: ['privacy-data-stored', 'claim-track-mismatch'],
  },
  {
    id: 'calculator-accuracy',
    category: 'Calculators',
    question: 'How accurate are the calculators?',
    answer:
      'Calculators use transparent formulas shown on each tool and are meant for planning and education. Insurance premium estimates are indicative and not insurer offers. Tax calculators reflect the assumptions stated on screen and are not tax advice.',
    related: ['quote-binding', 'gst-in-estimates'],
  },
  {
    id: 'print-calculator',
    category: 'Calculators',
    question: 'Can I save or print my calculator results?',
    answer:
      'Yes. Each calculator has a print / save-as-PDF option that opens a print-friendly summary in a new window. If your browser blocks pop-ups, allow pop-ups for this site or use your browser’s print command.',
    related: ['calculator-accuracy', 'quote-binding'],
  },
];
