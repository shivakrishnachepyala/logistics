import type {
  FAQCategory,
  FAQItem,
  FAQFeedbackRecord,
  SupportTicketDraft,
  FAQFilterCriteria,
  FAQDashboardAnalytics,
} from '../types/faq';
import { validateManagerAuth, canManageFaqs } from '../utils/managerAuth';

// Storage Keys
const FAQ_CATEGORIES_KEY = 'vexivon_faq_categories';
const FAQS_KEY = 'vexivon_faqs';
const FAQ_FEEDBACK_KEY = 'vexivon_faq_feedback';
const SUPPORT_TICKETS_KEY = 'vexivon_support_tickets';
const FAQ_SEARCHES_KEY = 'vexivon_faq_searches';

// Cross-tab and component reactive event
const triggerStorageEvent = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('freightline_storage_update'));
    window.dispatchEvent(new Event('storage'));
  }
};

const getStored = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Error reading ${key} from storage:`, err);
    return fallback;
  }
};

const setStored = <T>(key: string, data: T): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    triggerStorageEvent();
  } catch (err) {
    console.error(`Error saving ${key} to storage:`, err);
  }
};

// 1. INITIAL SEED CATEGORIES (10 Categories)
export const INITIAL_FAQ_CATEGORIES: FAQCategory[] = [
  {
    id: 'general',
    name: 'General & Getting Started',
    shortName: 'Getting Started',
    description: 'Platform overview, account creation, user navigation, and basic logistics operations.',
    icon: 'info',
    displayOrder: 1,
    isPopular: true,
  },
  {
    id: 'booking',
    name: 'Shipment & Freight Booking',
    shortName: 'Freight Booking',
    description: 'Booking consignments, declared cargo values, Bilty/LR issuance, rates, and schedule options.',
    icon: 'box',
    displayOrder: 2,
    isPopular: true,
  },
  {
    id: 'tracking',
    name: 'Tracking & Delivery Operations',
    shortName: 'Live Tracking',
    description: 'Real-time GPS telemetry, checkpoint updates, delay advisories, OTP verification, and proof of delivery.',
    icon: 'search',
    displayOrder: 3,
    isPopular: true,
  },
  {
    id: 'carrier_verification',
    name: 'Carrier Registration & Verification',
    shortName: 'Carrier Onboarding',
    description: 'Onboarding process for 3PLs and fleet owners, GSTIN/PAN verification, and audit review cycles.',
    icon: 'shield',
    displayOrder: 4,
    isPopular: true,
  },
  {
    id: 'driver_verification',
    name: 'Driver Verification & Credentials',
    shortName: 'Driver Verification',
    description: 'Commercial DL validation via Parivahan Sarathi NSDL API, police background checks, and renewals.',
    icon: 'user',
    displayOrder: 5,
    isPopular: false,
  },
  {
    id: 'vehicle_compliance',
    name: 'Vehicle & Fleet Roadworthiness',
    shortName: 'Vehicle Compliance',
    description: 'Vahan RC records, fitness certificates, Pollution Under Control (PUC), national permits, and payload limits.',
    icon: 'truck',
    displayOrder: 6,
    isPopular: false,
  },
  {
    id: 'trust_protection',
    name: 'Trust & Protection System',
    shortName: 'Trust & Protection',
    description: 'Trust Before Transport principles, eligibility diagnostics, verification badges, and risk ratings.',
    icon: 'shield',
    displayOrder: 7,
    isPopular: true,
  },
  {
    id: 'insurance_claims',
    name: 'Insurance & Claims Management',
    shortName: 'Insurance & Claims',
    description: 'All-Risk Cargo Shield policies, Marine Open policies, reporting transit incidents, and claim settlement.',
    icon: 'file-text',
    displayOrder: 8,
    isPopular: true,
  },
  {
    id: 'privacy_security',
    name: 'Account, Privacy & Security',
    shortName: 'Privacy & Security',
    description: 'Data encryption, masked government IDs, role-based access control, document storage, and account safety.',
    icon: 'lock',
    displayOrder: 9,
    isPopular: false,
  },
  {
    id: 'technical_support',
    name: 'Technical & Platform Support',
    shortName: 'Technical Support',
    description: 'Resolving access issues, assignment failures, document upload errors, and system troubleshooting.',
    icon: 'wrench',
    displayOrder: 10,
    isPopular: false,
  },
];

// 2. INITIAL SEED FAQS (Comprehensive, Practical, Truthful)
export const INITIAL_FAQS: FAQItem[] = [
  // A. General & Getting Started
  {
    id: 'faq-gen-01',
    question: 'What is VEXIVON and how does the platform operate?',
    summary: 'VEXIVON is an enterprise logistics and freight management system connecting shippers with verified road, rail, air, and sea carriers.',
    answer: `VEXIVON is an enterprise logistics and multimodal freight orchestration platform. It connects shippers, manufacturers, and merchants with verified carriers, company-owned fleets, and independent transport operators.

The core operating philosophy is **"Trust Before Transport"**:
1. **Multimodal Corridors**: Seamless execution across Road, Rail Intermodal (CONCOR), Air Express (IndiGo CarGo), and Coastal Shipping (Maersk Line) linking 9 regional hubs (Delhi, Jaipur, Surat, Mumbai, Bengaluru, Kolkata, Hyderabad, Chennai, Ahmedabad).
2. **Authoritative Verification**: Every carrier, vehicle, and driver is verified through official national registries (Vahan and Parivahan Sarathi NSDL API) prior to dispatch eligibility.
3. **Transparent Bilty (LR)**: Instant generation of digital Lorry Receipts, electronic weighbridge readings, and real-time shipment status logs.
4. **End-to-End Cargo Protection**: Optional all-risk freight insurance underwritten by major general insurers with direct claims settlement workflows.`,
    categoryId: 'general',
    categoryName: 'General & Getting Started',
    status: 'published',
    isPopular: true,
    displayOrder: 1,
    keywords: ['what is vexivon', 'overview', 'platform', 'multimodal', 'corridors', 'about'],
    tags: ['platform', 'basics', 'introduction'],
    relatedFaqIds: ['faq-gen-02', 'faq-trust-01', 'faq-book-01'],
    author: 'Chief Operations Officer',
    lastEditor: 'Compliance Team',
    createdAt: '2026-10-15T09:00:00Z',
    updatedAt: '2026-11-20T14:30:00Z',
    publishedAt: '2026-10-15T10:00:00Z',
    viewCount: 1420,
    helpfulCount: 382,
    notHelpfulCount: 14,
  },
  {
    id: 'faq-gen-02',
    question: 'Who can use VEXIVON and what account types are supported?',
    summary: 'Shippers, B2B merchants, logistics managers, fleet owners, and external carriers have dedicated portal interfaces.',
    answer: `VEXIVON accommodates distinct participants across the logistics lifecycle:

1. **Customers & Shippers**: Register at \`/register\` to book consignments, generate instant digital Lorry Receipts (Bilty), configure receiver self-service options, and manage address books.
2. **Fleet Managers & Dispatchers**: Utilize the Enterprise Operations Portal (\`/manager/*\`) to allocate multimodal shipments, inspect telematics, manage warehouses, and review fleet compliance.
3. **Carriers & 3PL Partners**: Register corporate fleets, submit regulatory compliance documents, and receive transport assignments.
4. **Receivers**: Access shipment manifests via self-service links (\`/r/:id\`) to confirm doorstep delivery locations, specify preferred time slots, or share location landmarks without requiring an account.`,
    categoryId: 'general',
    categoryName: 'General & Getting Started',
    status: 'published',
    isPopular: false,
    displayOrder: 2,
    keywords: ['account types', 'who can use', 'shipper', 'carrier', 'dispatcher'],
    tags: ['account', 'roles', 'onboarding'],
    relatedFaqIds: ['faq-gen-01', 'faq-carr-01'],
    author: 'Operations Director',
    lastEditor: 'Operations Director',
    createdAt: '2026-10-16T11:00:00Z',
    updatedAt: '2026-11-18T16:00:00Z',
    publishedAt: '2026-10-16T12:00:00Z',
    viewCount: 890,
    helpfulCount: 210,
    notHelpfulCount: 8,
  },
  {
    id: 'faq-gen-03',
    question: 'How do I contact VEXIVON customer support or operational assistance?',
    summary: 'Reach the central control room via the Help Center inquiry drawer, WhatsApp hotline, or terminal helpdesk.',
    answer: `Support pathways are tailored to the nature of your operational inquiry:

- **Help Center Support Inquiries**: Submit an inquiry directly from this Help Center using the **"Contact Support"** drawer below. You can link your active Consignment ID (\`FLX-...\`), Carrier ID, or Claim reference for priority routing.
- **24/7 Operations Hotline**: WhatsApp support is accessible via the persistent quick-dial pill in the lower-right corner of the public portal (+91 6303766064).
- **Terminal Level Inquiries**: Each of the 9 regional hubs operates a local dispatch assistance desk available during hub operating hours (06:00 to 22:00 IST).

*Note: For cargo loss, in-transit accidents, or physical package tampering, submit an immediate formal incident report in the Incidents & Claims workspace (\`/manager/incidents\`).*`,
    categoryId: 'general',
    categoryName: 'General & Getting Started',
    status: 'published',
    isPopular: true,
    displayOrder: 3,
    keywords: ['contact support', 'customer care', 'phone', 'whatsapp', 'helpdesk', 'hotline'],
    tags: ['support', 'contact', 'help'],
    relatedFaqIds: ['faq-ins-01', 'faq-tech-02'],
    author: 'Customer Care Lead',
    lastEditor: 'Customer Care Lead',
    createdAt: '2026-10-18T10:00:00Z',
    updatedAt: '2026-11-25T11:20:00Z',
    publishedAt: '2026-10-18T12:00:00Z',
    viewCount: 1650,
    helpfulCount: 450,
    notHelpfulCount: 18,
  },

  // B. Shipment & Freight Booking
  {
    id: 'faq-book-01',
    question: 'How do I book a freight consignment and generate an official Bilty (LR)?',
    summary: 'Enter sender, receiver, cargo details, declared value, and protection tier in the booking wizard to instantly generate a digital LR.',
    answer: `Booking a consignment can be completed from either the Customer Portal (\`/account/book\`) or the Public Booking Desk (\`/create\`):

1. **Origin & Destination**: Enter sender details, pickup address, and destination hub pincode. The system automatically identifies the nearest regional corridor hub (DEL, BOM, JPR, SUR, BLR, KOL, HYD, MAA, AMD).
2. **Cargo Specifications**: Input weight (in kg/grams), package category (Cartons, Heavy Machinery, Apparel, Perishables), and item description.
3. **Declared Invoice Value**: Provide the accurate GST invoice value of the goods for statutory compliance and insurance rating.
4. **Freight Protection Tier**: Choose between **Standard Carrier Liability** or upgrade to **VEXIVON All-Risk Cargo Shield** (recommended for full financial protection).
5. **Confirmation & Bilty Issuance**: Upon submission, the platform assigns a permanent Tracking Identifier (\`FLX-XXXX-XXX\`), generates an electronic Bill of Lading / Bilty number (\`BOL-XXXXXX\`), and creates a unique delivery OTP.`,
    categoryId: 'booking',
    categoryName: 'Shipment & Freight Booking',
    status: 'published',
    isPopular: true,
    displayOrder: 1,
    keywords: ['book shipment', 'how to book', 'bilty', 'lorry receipt', 'lr', 'consignment'],
    tags: ['booking', 'manifest', 'bilty'],
    relatedFaqIds: ['faq-book-02', 'faq-trust-04', 'faq-track-01'],
    author: 'Commercial Operations',
    lastEditor: 'Commercial Operations',
    createdAt: '2026-10-19T08:30:00Z',
    updatedAt: '2026-11-22T10:00:00Z',
    publishedAt: '2026-10-19T09:00:00Z',
    viewCount: 2150,
    helpfulCount: 590,
    notHelpfulCount: 22,
  },
  {
    id: 'faq-book-02',
    question: 'How are freight charges calculated, and what does the price breakdown include?',
    summary: 'Pricing is computed using distance tariffs, dead vs volumetric weight, speed tier, GST, and optional cargo protection fees.',
    answer: `VEXIVON maintains transparent pricing structured around standardized logistics tariffs:

- **Base Freight Rate**: Calculated per quintal (100 kg) or metric ton across established regional lane distances.
- **Volumetric vs Actual Weight**: Billed on higher of dead weight or volumetric weight ($L \\times W \\times H / 5000$).
- **Priority Speed Multipliers**: Standard Freight (baseline), Express Transit (+25%), or Guaranteed Overnight (+50%).
- **Terminal & Handling Charges**: Electronic weighbridge certification, palletizing, and dock handling fees.
- **Freight Protection Shield Fee**: Optional 0.25% of declared invoice value (minimum ₹250) for comprehensive all-risk coverage.
- **GST (Goods & Services Tax)**: Applied in compliance with Indian transport tax guidelines (5% with RCM / 18% forward charge).

A full, itemized price breakdown is displayed prior to booking confirmation and rendered on the official Bilty receipt.`,
    categoryId: 'booking',
    categoryName: 'Shipment & Freight Booking',
    status: 'published',
    isPopular: false,
    displayOrder: 2,
    keywords: ['pricing', 'shipping cost', 'freight charges', 'rate calculation', 'weight', 'gst'],
    tags: ['pricing', 'rates', 'commercial'],
    relatedFaqIds: ['faq-book-01', 'faq-trust-04'],
    author: 'Billing & Commercial Desk',
    lastEditor: 'Billing & Commercial Desk',
    createdAt: '2026-10-20T11:00:00Z',
    updatedAt: '2026-11-20T12:00:00Z',
    publishedAt: '2026-10-20T12:00:00Z',
    viewCount: 1340,
    helpfulCount: 310,
    notHelpfulCount: 12,
  },

  // C. Tracking & Delivery
  {
    id: 'faq-track-01',
    question: 'How does live tracking work and how frequently are locations updated?',
    summary: 'Consignments are tracked using vehicle GPS telematics, checkpoint scans, and electronic hub arrivals updated in real time.',
    answer: `Consignment tracking is accessible publicly at \`/track\` or within your customer portal:

1. **GPS Telematics**: When assigned to in-house or verified 3PL line-haul vehicles, live coordinates stream every 3–5 minutes while in transit along national highways.
2. **Facility Checkpoints**: Every parcel is scanned at dispatch, transit hub arrival, electronic weighbridge, sorting interchange, and final delivery center.
3. **Milestone Events**: Status updates reflect real operational states: \`Pending\`, \`Assigned\`, \`In-Transit\`, \`Delayed\` (with explicit root-cause advisories), and \`Delivered\`.
4. **Estimated Time of Arrival (ETA)**: Continuously recalculated based on corridor lane velocity, weather advisories, and driver rest stop requirements.`,
    categoryId: 'tracking',
    categoryName: 'Tracking & Delivery Operations',
    status: 'published',
    isPopular: true,
    displayOrder: 1,
    keywords: ['tracking', 'live map', 'gps', 'status update', 'checkpoints', 'eta'],
    tags: ['tracking', 'telemetry', 'checkpoints'],
    relatedFaqIds: ['faq-track-02', 'faq-track-03'],
    author: 'Fleet Telematics Team',
    lastEditor: 'Fleet Telematics Team',
    createdAt: '2026-10-21T09:00:00Z',
    updatedAt: '2026-11-24T15:00:00Z',
    publishedAt: '2026-10-21T10:00:00Z',
    viewCount: 2980,
    helpfulCount: 840,
    notHelpfulCount: 31,
  },
  {
    id: 'faq-track-02',
    question: 'What happens when a shipment is delayed, and how are reasons communicated?',
    summary: 'When delays occur, the status transitions to Delayed and a transparent delay advisory card appears on the tracking screen.',
    answer: `VEXIVON enforces transparent delay accountability rather than leaving shippers in the dark:

- **Automated Advisory**: If traffic congestion, highway roadworks, weather disruptions, or mechanical checkpoints exceed the promised delivery window, the shipment status transitions to \`DELAYED\`.
- **Delay Reason Card**: The tracking interface displays a dedicated Delay Advisory highlighting:
  - Categorized reason (e.g. Highway Congestion, Weather Alert, Operational Hub Congestion, Border Inspection).
  - Estimated impact in hours.
  - Revised scheduled ETA.
  - Recommended action for receiver (e.g., no action needed, delivery scheduled next morning).
- **Internal Staff Notes**: Operations teams log confidential investigation notes to coordinate relief vehicles or route diversions without affecting the public status.`,
    categoryId: 'tracking',
    categoryName: 'Tracking & Delivery Operations',
    status: 'published',
    isPopular: false,
    displayOrder: 2,
    keywords: ['delayed shipment', 'delay reason', 'revised eta', 'late delivery', 'weather delay'],
    tags: ['delays', 'sla', 'status'],
    relatedFaqIds: ['faq-track-01', 'faq-ins-01'],
    author: 'Operations Director',
    lastEditor: 'Operations Director',
    createdAt: '2026-10-22T14:00:00Z',
    updatedAt: '2026-11-23T11:00:00Z',
    publishedAt: '2026-10-22T15:00:00Z',
    viewCount: 1720,
    helpfulCount: 460,
    notHelpfulCount: 19,
  },
  {
    id: 'faq-track-03',
    question: 'How is proof of delivery recorded and how does OTP verification work?',
    summary: 'Deliveries require a 4-digit numeric OTP and digital photo proof timestamped upon recipient handover.',
    answer: `To eliminate delivery disputes and unauthorized drop-offs, VEXIVON employs dual-factor Proof of Delivery (POD):

1. **One-Time Password (OTP)**: A 4-digit code is generated at booking and sent to the recipient's registered mobile number. The delivery driver cannot complete delivery in their terminal app without entering this exact OTP.
2. **Digital Photo Proof**: Upon physical handover, the driver captures a photo of the parcel carton at the delivery doorstep, recording:
   - Recipient signature / handover name.
   - Exact UTC/IST timestamp.
   - GPS coordinate geotag.
3. **Instant Bilty Stamp**: The official online receipt is updated with a verified green seal: \`DIGITALLY STAMPED & VERIFIED\`, viewable under the **Photo Proof & OTP** tab on the shipment details page.`,
    categoryId: 'tracking',
    categoryName: 'Tracking & Delivery Operations',
    status: 'published',
    isPopular: false,
    displayOrder: 3,
    keywords: ['proof of delivery', 'pod', 'otp', 'photo proof', 'delivery confirmation'],
    tags: ['delivery', 'pod', 'otp'],
    relatedFaqIds: ['faq-track-01', 'faq-book-01'],
    author: 'Last-Mile Delivery Desk',
    lastEditor: 'Last-Mile Delivery Desk',
    createdAt: '2026-10-23T10:00:00Z',
    updatedAt: '2026-11-20T16:00:00Z',
    publishedAt: '2026-10-23T11:00:00Z',
    viewCount: 1190,
    helpfulCount: 310,
    notHelpfulCount: 9,
  },

  // D. Carrier Registration & Verification
  {
    id: 'faq-carr-01',
    question: 'How does a carrier register, and what documents are required for onboarding?',
    summary: 'Carriers submit legal entity data, GSTIN, PAN, fleet lists, and insurance policies for review by the Trust & Safety team.',
    answer: `Carrier partners (3PLs, fleet operators, and transport corporations) undergo structured verification:

1. **Entity Identification**:
   - Registered Business Name and Legal Entity Type (Private Ltd, LLP, Partnership, Proprietorship).
   - Valid GSTIN (verified against the GST portal) and Corporate PAN.
   - Principal place of business address and Authorized Representative credentials.
2. **Fleet & Driver Roster**:
   - List of commercial vehicles with Vahan registration numbers.
   - Roster of dedicated heavy transport drivers.
3. **Mandatory Compliance Documents**:
   - Certificate of Incorporation / Partnership Deed.
   - Carrier Legal Liability (CLL) insurance policy.
   - Transport contractor permits.

Submissions enter the **Trust & Safety Command Center** under status \`pending\` and are inspected within 24 to 48 business hours.`,
    categoryId: 'carrier_verification',
    categoryName: 'Carrier Registration & Verification',
    status: 'published',
    isPopular: true,
    displayOrder: 1,
    keywords: ['carrier registration', 'onboarding', 'gstin', 'pan', 'carrier documents', '3pl'],
    tags: ['carrier', 'onboarding', 'compliance'],
    relatedFaqIds: ['faq-carr-02', 'faq-trust-01', 'faq-trust-02'],
    author: 'Trust & Safety Administrator',
    lastEditor: 'Trust & Safety Administrator',
    createdAt: '2026-10-24T09:00:00Z',
    updatedAt: '2026-11-25T14:00:00Z',
    publishedAt: '2026-10-24T10:00:00Z',
    viewCount: 1850,
    helpfulCount: 520,
    notHelpfulCount: 15,
  },
  {
    id: 'faq-carr-02',
    question: 'Why was my carrier verification rejected or suspended, and how do I appeal?',
    summary: 'Carriers are rejected or suspended for expired documents, tax discrepancies, high incident rates, or failed audits.',
    answer: `Under the VEXIVON Trust Before Transport system, carriers are suspended or held in conditional status when compliance criteria fail:

**Common Suspension Reasons**:
- **Expired Mandatory Documents**: Carrier Legal Liability policy expired without renewal on file.
- **Tax / Identity Flag**: Mismatch between declared legal name and GSTIN portal records.
- **Safety / Incident Spike**: Sustained safety score falling below threshold (<70/100) or unresolved high-severity cargo damage incidents.
- **Regulatory Sanctions**: Unresolved regional transport authority citations.

**Resolution & Appeal Procedure**:
1. Check your Carrier Trust Profile (\`/manager/carriers\`) to view the exact reason and timestamped audit log.
2. Update the expired policy or document in the Document Vault.
3. Submit an appeal or compliance review request via the Trust & Safety Command Center or support pathway. Reviews are prioritized and completed within 24 hours.`,
    categoryId: 'carrier_verification',
    categoryName: 'Carrier Registration & Verification',
    status: 'published',
    isPopular: false,
    displayOrder: 2,
    contextTriggers: [
      { triggerKey: 'rejected_verification', contextLabel: 'Carrier Verification Review' },
    ],
    keywords: ['carrier rejected', 'carrier suspended', 'appeal', 'compliance failure', 'reinstate'],
    tags: ['carrier', 'suspension', 'appeal'],
    relatedFaqIds: ['faq-carr-01', 'faq-trust-02'],
    author: 'Trust & Safety Administrator',
    lastEditor: 'Trust & Safety Administrator',
    createdAt: '2026-10-25T10:00:00Z',
    updatedAt: '2026-11-26T12:00:00Z',
    publishedAt: '2026-10-25T11:00:00Z',
    viewCount: 1420,
    helpfulCount: 390,
    notHelpfulCount: 17,
  },

  // E. Driver Verification
  {
    id: 'faq-drv-01',
    question: 'How are drivers verified and what credentials are authenticated?',
    summary: 'Commercial driving licenses are validated in real time via the Parivahan Sarathi NSDL API and background check records.',
    answer: `Driver verification is an essential pillar of VEXIVON freight security:

1. **Commercial Driving License (DL)**:
   - Validated against national databases (Parivahan Sarathi API).
   - Must hold an active **HMV (Heavy Motor Vehicle)** or Commercial Multi-Axle endorsement.
   - The license must be strictly active—any driver with an expired DL is instantly blocked by the dispatch engine.
2. **Identity Verification**:
   - Masked government identification (Aadhaar or Voter ID) with biometric deduplication.
   - In accordance with privacy regulations, only the last four digits (\`•••• •••• 9924\`) are stored and exposed in UI audits.
3. **Police Background Verification**:
   - Criminal record screening and background clearance verification status (\`cleared\`, \`under_review\`, or \`flagged\`).
4. **Safety Score**:
   - Drivers accumulate an operational safety rating (1.0 to 5.0) and incident tracking record over assignments.`,
    categoryId: 'driver_verification',
    categoryName: 'Driver Verification & Credentials',
    status: 'published',
    isPopular: false,
    displayOrder: 1,
    keywords: ['driver verification', 'sarathi api', 'driving license', 'hmv', 'aadhaar masked', 'background check'],
    tags: ['driver', 'credentials', 'sarathi'],
    relatedFaqIds: ['faq-drv-02', 'faq-trust-01'],
    author: 'Fleet Safety Officer',
    lastEditor: 'Fleet Safety Officer',
    createdAt: '2026-10-26T08:00:00Z',
    updatedAt: '2026-11-22T09:00:00Z',
    publishedAt: '2026-10-26T09:00:00Z',
    viewCount: 960,
    helpfulCount: 280,
    notHelpfulCount: 7,
  },
  {
    id: 'faq-drv-02',
    question: 'Can an unverified driver operate, and what happens if a driving license expires?',
    summary: 'Unverified or expired drivers are blocked by the Authoritative Freight Assignment Engine with zero dispatch exceptions.',
    answer: `**No.** Under the VEXIVON system architecture, unverified drivers cannot be dispatched under any circumstances:

- **Automated Hard Enforcement**: The Central Eligibility Engine checks the assigned driver ID prior to assignment confirmation.
- **License Expiry Check**: If the commercial driving license has passed its validity date (e.g. Test Driver \`DRV-901\`), the engine immediately throws a compliance block: \`"Driver Commercial Driving License expired"\`.
- **Assignment Disabling**: The dispatch button is disabled, and the transaction is blocked at the data layer.
- **Renewal Workflow**: Fleet managers must upload an active renewal certificate into the Document Vault to restore the driver's verified standing.`,
    categoryId: 'driver_verification',
    categoryName: 'Driver Verification & Credentials',
    status: 'published',
    isPopular: false,
    displayOrder: 2,
    contextTriggers: [
      { triggerKey: 'driver_expired', contextLabel: 'Driver License Expiry' },
    ],
    keywords: ['unverified driver', 'expired license', 'dl expired', 'blocked dispatch', 'driver renewal'],
    tags: ['driver', 'license', 'enforcement'],
    relatedFaqIds: ['faq-drv-01', 'faq-veh-02', 'faq-trust-02'],
    author: 'Fleet Safety Officer',
    lastEditor: 'Fleet Safety Officer',
    createdAt: '2026-10-27T10:00:00Z',
    updatedAt: '2026-11-24T14:00:00Z',
    publishedAt: '2026-10-27T11:00:00Z',
    viewCount: 1120,
    helpfulCount: 340,
    notHelpfulCount: 11,
  },

  // F. Vehicle & Fleet Compliance
  {
    id: 'faq-veh-01',
    question: 'How are fleet vehicles verified, and what regulatory documents must remain active?',
    summary: 'Vehicles must possess an active Registration Certificate (RC), Fitness Certificate, PUC, National Permit, and Motor Insurance.',
    answer: `Every road freight vehicle operating on VEXIVON routes must maintain active registration and safety records:

1. **Vahan RC Record**: Validated registration number (e.g. \`RJ-14-GA-8820\`), chassis and engine masked numbers, and authorized vehicle classification.
2. **Fitness Certificate**: Valid fitness certificate issued by an authorized Regional Transport Office (RTO) ensuring mechanical roadworthiness.
3. **Pollution Under Control (PUC)**: Current emissions certification with recorded validity date.
4. **Commercial Motor Insurance**: Comprehensive commercial motor third-party and own-damage insurance policy verified directly with the insurer or authorized broker.
5. **National Transport Permit**: Valid All-India or state carriage permit for interstate transit.
6. **Payload Capacity Compliance**: Maximum payload capacity in kilograms and cubic meters (CBM) recorded on file to prevent overloaded consignments.`,
    categoryId: 'vehicle_compliance',
    categoryName: 'Vehicle & Fleet Roadworthiness',
    status: 'published',
    isPopular: false,
    displayOrder: 1,
    keywords: ['vehicle verification', 'vahan', 'rc', 'fitness certificate', 'puc', 'national permit', 'motor insurance'],
    tags: ['vehicle', 'vahan', 'compliance'],
    relatedFaqIds: ['faq-veh-02', 'faq-trust-02'],
    author: 'Fleet Compliance Engineer',
    lastEditor: 'Fleet Compliance Engineer',
    createdAt: '2026-10-28T11:00:00Z',
    updatedAt: '2026-11-22T13:00:00Z',
    publishedAt: '2026-10-28T12:00:00Z',
    viewCount: 1250,
    helpfulCount: 360,
    notHelpfulCount: 14,
  },
  {
    id: 'faq-veh-02',
    question: 'Why is a vehicle blocked from assignments and how do vehicle restrictions work?',
    summary: 'Vehicles are automatically blocked if motor insurance, fitness, or PUC has expired, or if cargo weight exceeds capacity.',
    answer: `The Central Eligibility Engine inspects four vehicle parameters before allowing freight assignment:

- **Expired Motor Insurance**: If the vehicle's commercial insurance has expired (e.g. Benchmark Vehicle \`VEH-109 / RJ-14-GA-9912\`), the assignment is locked with: \`"Vehicle Commercial Motor Insurance expired"\`.
- **Expired Fitness or PUC**: If mechanical fitness or emissions certification has lapsed, assignment is blocked.
- **Payload Capacity Violation**: If the shipment's cargo weight exceeds the vehicle's authorized payload capacity (e.g. attempting to assign a 16,000 kg consignment to a 14,500 kg truck), the assignment is blocked for safety.
- **Cargo-Specific Suitability**: Temperature-controlled consignments require a verified **Reefer / Cold-Chain Container**; standard open trucks are blocked.

To clear a vehicle block, upload the active renewal policy into the Document Vault or select an alternative verified vehicle from your fleet roster.`,
    categoryId: 'vehicle_compliance',
    categoryName: 'Vehicle & Fleet Roadworthiness',
    status: 'published',
    isPopular: true,
    displayOrder: 2,
    contextTriggers: [
      { triggerKey: 'vehicle_expired', contextLabel: 'Vehicle Document Expiry' },
      { triggerKey: 'expired_insurance', contextLabel: 'Motor Insurance Expiry' },
    ],
    keywords: ['vehicle blocked', 'expired insurance', 'payload overload', 'fitness expired', 'assignment restriction'],
    tags: ['vehicle', 'blocking', 'eligibility'],
    relatedFaqIds: ['faq-veh-01', 'faq-trust-02'],
    author: 'Fleet Compliance Engineer',
    lastEditor: 'Fleet Compliance Engineer',
    createdAt: '2026-10-29T10:00:00Z',
    updatedAt: '2026-11-25T16:00:00Z',
    publishedAt: '2026-10-29T11:00:00Z',
    viewCount: 1980,
    helpfulCount: 570,
    notHelpfulCount: 18,
  },

  // G. Trust & Protection
  {
    id: 'faq-trust-01',
    question: 'What is VEXIVON Trust & Protection, and does verification equal an absolute guarantee?',
    summary: 'Trust & Protection enforces strict identity and compliance verification; it establishes verified standards but does not replace cargo insurance.',
    answer: `**Important Clarification**:
VEXIVON Trust & Protection is a systematic framework that verifies the identity, licensing, regulatory roadworthiness, and commercial standing of every carrier, driver, and vehicle **prior** to transport.

**What Verification Means**:
- The carrier is an authenticated corporate entity with validated GSTIN and active carrier liability.
- The driver holds an active commercial driving license verified through the Parivahan Sarathi API with a cleared background check.
- The vehicle is registered on Vahan with active fitness, PUC, and motor insurance.

**What Verification Does NOT Mean**:
- Verification is **not** a guarantee that road accidents, weather delays, or mechanical breakdowns will never occur.
- Verification is **not** cargo insurance. Commercial motor insurance covers vehicular third-party and collision damage, **not** shipper cargo loss.
- To protect against unexpected transit loss, theft, overturn, or damage, shippers must opt into the **VEXIVON All-Risk Cargo Shield** during booking.`,
    categoryId: 'trust_protection',
    categoryName: 'Trust & Protection System',
    status: 'published',
    isPopular: true,
    displayOrder: 1,
    keywords: ['trust & protection', 'verification guarantee', 'what is verified', 'safe delivery', 'cargo shield'],
    tags: ['trust', 'protection', 'policy'],
    relatedFaqIds: ['faq-trust-02', 'faq-trust-03', 'faq-trust-04'],
    author: 'Chief Compliance Officer',
    lastEditor: 'Chief Compliance Officer',
    createdAt: '2026-10-30T09:00:00Z',
    updatedAt: '2026-11-26T10:00:00Z',
    publishedAt: '2026-10-30T10:00:00Z',
    viewCount: 3100,
    helpfulCount: 920,
    notHelpfulCount: 26,
  },
  {
    id: 'faq-trust-02',
    question: 'Why was my freight assignment blocked by the Eligibility Engine?',
    summary: 'The Eligibility Engine evaluates regulatory, driver, vehicle, insurance, and payload rules in real time prior to dispatch.',
    answer: `The **VEXIVON Authoritative Freight Assignment Eligibility Engine** blocks dispatch whenever mandatory compliance requirements are not satisfied.

**Primary Blocking Conditions**:
1. **Carrier Status**: Carrier is \`Suspended\`, \`Pending Verification\`, or \`Rejected\` (e.g. Test Carrier \`CRR-AVR-LOGISTICS\`).
2. **Driver Verification**: Driver driving license expired, unverified identity, or flagged background check (e.g. Test Driver \`DRV-901\`).
3. **Vehicle Fitness / PUC**: Fitness or emissions certificate expired.
4. **Commercial Motor Insurance**: Motor policy expired or unverified (e.g. Test Vehicle \`RJ-14-GA-9912\`).
5. **Overweight Consignment**: Consignment weight exceeds vehicle payload capacity.
6. **Mode Mismatch**: Consignment requires specialized equipment (such as a Reefer for cold-chain pharmaceuticals) not supported by the assigned unit.

*Resolution*: The assignment form displays exact blocking messages in red. Review and update the deficient resource, or select an alternative verified vehicle/driver to clear the block.`,
    categoryId: 'trust_protection',
    categoryName: 'Trust & Protection System',
    status: 'published',
    isPopular: true,
    displayOrder: 2,
    contextTriggers: [
      { triggerKey: 'blocked_dispatch', contextLabel: 'Freight Assignment Blocked' },
    ],
    keywords: ['blocked dispatch', 'eligibility engine', 'cannot assign', 'compliance block', 'dispatch failed'],
    tags: ['eligibility', 'dispatch', 'blocks'],
    relatedFaqIds: ['faq-trust-01', 'faq-veh-02', 'faq-drv-02'],
    author: 'System Architecture Lead',
    lastEditor: 'System Architecture Lead',
    createdAt: '2026-10-31T11:00:00Z',
    updatedAt: '2026-11-25T14:00:00Z',
    publishedAt: '2026-10-31T12:00:00Z',
    viewCount: 2450,
    helpfulCount: 710,
    notHelpfulCount: 20,
  },
  {
    id: 'faq-trust-03',
    question: 'What is the difference between carrier liability, motor insurance, and cargo insurance?',
    summary: 'Carrier liability is limited statutory fault; motor insurance covers vehicle damage; cargo insurance covers the actual goods.',
    answer: `Understanding these three legal distinctions prevents severe misunderstandings during transit claims:

| Coverage Type | What It Covers | Limitations & Scope |
| :--- | :--- | :--- |
| **Carrier Legal Liability (CLL)** | Carrier's contractual fault under the Carriage by Road Act 2007. | Limited to statutory caps (₹10/kg) unless shipper proves willful carrier negligence. Excludes acts of God, overturns, highway robbery. |
| **Commercial Motor Insurance** | Third-party bodily injury and vehicular hull damage. | **Does not cover shipper cargo.** Protects the truck and third parties only. |
| **VEXIVON All-Risk Cargo Shield** | Actual declared invoice value of your goods in transit. | Comprehensive coverage under Marine Open Policies (ICICI Lombard / New India Assurance) covering collision, overturn, theft, pilferage, fire, and water damage. |

*Always declare full invoice value and opt into the All-Risk Cargo Shield for valuable freight.*`,
    categoryId: 'trust_protection',
    categoryName: 'Trust & Protection System',
    status: 'published',
    isPopular: true,
    displayOrder: 3,
    keywords: ['carrier liability', 'motor insurance', 'cargo insurance', 'difference', 'marine open policy'],
    tags: ['insurance', 'liability', 'legal'],
    relatedFaqIds: ['faq-trust-01', 'faq-trust-04', 'faq-ins-01'],
    author: 'Legal & Compliance Counsel',
    lastEditor: 'Legal & Compliance Counsel',
    createdAt: '2026-11-01T08:00:00Z',
    updatedAt: '2026-11-26T15:00:00Z',
    publishedAt: '2026-11-01T09:00:00Z',
    viewCount: 2890,
    helpfulCount: 890,
    notHelpfulCount: 24,
  },
  {
    id: 'faq-trust-04',
    question: 'How do coverage limits, deductibles, and exclusions work under Freight Protection?',
    summary: 'Coverage covers up to ₹25–50 Lakh per consignment with a standard ₹2,500 deductible, excluding inherent vice and improper packaging.',
    answer: `The **VEXIVON Freight Protection Program** provides structured, transparent terms:

1. **Declared Value & Coverage Limits**:
   - Primary coverage applies up to the declared invoice value, with standard policy limits up to ₹25,00,000 per road consignment and ₹50,00,000 for multimodal rail/air.
2. **Standard Deductible**:
   - A standardized deductible of ₹2,500 applies per verified claim to deter minor non-transit adjustments.
3. **Core Exclusions**:
   - Inherent vice, natural deterioration, or evaporation of perishable goods not declared under cold-chain guarantee.
   - Willful misconduct, misdeclaration of hazardous materials, or illegal goods.
   - Insufficient or improper internal packaging executed by the consignor prior to pickup.
4. **Certificate Issuance**:
   - Each protected consignment is assigned a unique certificate number (e.g. \`PRT-2026-8829\`) linked directly to the underwriter's master policy.`,
    categoryId: 'trust_protection',
    categoryName: 'Trust & Protection System',
    status: 'published',
    isPopular: false,
    displayOrder: 4,
    keywords: ['coverage limits', 'deductible', 'exclusions', 'cargo shield terms', 'certificate number'],
    tags: ['protection', 'terms', 'deductible'],
    relatedFaqIds: ['faq-trust-03', 'faq-ins-01', 'faq-ins-02'],
    author: 'Insurance Operations Desk',
    lastEditor: 'Insurance Operations Desk',
    createdAt: '2026-11-02T10:00:00Z',
    updatedAt: '2026-11-24T16:00:00Z',
    publishedAt: '2026-11-02T11:00:00Z',
    viewCount: 1640,
    helpfulCount: 420,
    notHelpfulCount: 16,
  },

  // H. Insurance & Claims
  {
    id: 'faq-ins-01',
    question: 'How do I submit a cargo protection claim, and what documentation is required?',
    summary: 'Submit claims via the Incidents & Claims portal with photographs, original invoice, LR copy, and seal inspection reports.',
    answer: `To file a claim for cargo damage, total loss, shortage, or transit accidents:

1. **Initiate Claim**:
   - Navigate to **Incidents & Claims** (\`/manager/incidents\`) or use the Help Center assistance drawer.
   - Provide your Consignment ID (\`FLX-...\`), incident timestamp, and description.
2. **Required Evidentiary Documents**:
   - Digital photographs showing physical damage to cartons, pallets, or container seals.
   - Original commercial tax invoice and packaging list.
   - Delivery receipt / Bilty with exception notes recorded prior to signing.
   - For suspected theft: Local police First Information Report (FIR) reference.
3. **Review & Adjudication**:
   - The claim enters \`under_review\` by the assigned surveyor.
   - Once substantiated, documentation is forwarded to the underwriting insurer (e.g. ICICI Lombard) for settlement authorization.`,
    categoryId: 'insurance_claims',
    categoryName: 'Insurance & Claims Management',
    status: 'published',
    isPopular: true,
    displayOrder: 1,
    contextTriggers: [
      { triggerKey: 'cargo_damage', contextLabel: 'Cargo Damage Claim' },
      { triggerKey: 'claim_pending', contextLabel: 'Claim Process & Tracking' },
    ],
    keywords: ['submit claim', 'cargo damage', 'file claim', 'claim documentation', 'settlement'],
    tags: ['claims', 'damage', 'surveyor'],
    relatedFaqIds: ['faq-ins-02', 'faq-trust-03'],
    author: 'Claims Resolution Manager',
    lastEditor: 'Claims Resolution Manager',
    createdAt: '2026-11-03T09:00:00Z',
    updatedAt: '2026-11-27T10:00:00Z',
    publishedAt: '2026-11-03T10:00:00Z',
    viewCount: 2650,
    helpfulCount: 780,
    notHelpfulCount: 28,
  },
  {
    id: 'faq-ins-02',
    question: 'Does VEXIVON settle insurance claims directly, and what is the insurer role?',
    summary: 'VEXIVON manages claim reporting and evidence collection, while underwriting insurance partners adjudicate and settle claims.',
    answer: `**Clarification on Legal & Regulatory Roles**:
- **Platform Role (VEXIVON)**: Facilitates freight protection onboarding, issues verified certificate tokens, records in-transit incident logs, and provides evidence dossiers to certified surveyors.
- **Underwriting Insurers (ICICI Lombard, New India Assurance)**: Licensed general insurers who hold the master Marine Open Policies, assess surveyor evaluations, determine claim validity under policy terms, and disburse settlement payments directly to the designated beneficiary account.
- **Survey & Assessment**: Claims exceeding ₹50,000 involve an independent licensed insurance surveyor inspection in accordance with IRDAI statutory guidelines.`,
    categoryId: 'insurance_claims',
    categoryName: 'Insurance & Claims Management',
    status: 'published',
    isPopular: false,
    displayOrder: 2,
    keywords: ['who settles claims', 'irdai', 'surveyor', 'insurance company', 'settlement payout'],
    tags: ['claims', 'underwriter', 'adjudication'],
    relatedFaqIds: ['faq-ins-01', 'faq-trust-03'],
    author: 'Legal & Compliance Counsel',
    lastEditor: 'Legal & Compliance Counsel',
    createdAt: '2026-11-04T11:00:00Z',
    updatedAt: '2026-11-25T11:00:00Z',
    publishedAt: '2026-11-04T12:00:00Z',
    viewCount: 1530,
    helpfulCount: 410,
    notHelpfulCount: 13,
  },

  // I. Account, Privacy & Security
  {
    id: 'faq-sec-01',
    question: 'How is user data and corporate document privacy protected in VEXIVON?',
    summary: 'Documents use tokenized vault storage with AES-256 encryption, masked government IDs, and strict role-based access.',
    answer: `VEXIVON adheres to strict data privacy and transport document protection standards:

1. **Tokenized Vault Storage**: Regulatory certificates, driving licenses, and corporate filings are stored using tokenized internal identifiers (\`vault://docs/...\`) rather than public file URLs.
2. **Masked Government Identifiers**: Aadhaar and PAN numbers are automatically masked in the user interface (\`•••• •••• 9924\`), minimizing PII exposure across staff views.
3. **Role-Based Access Control (RBAC)**: Operational staff can only view documents within their assigned regional hub jurisdiction. Ordinary users and shippers cannot access carrier confidential records.
4. **Audit Logging**: Every document view, verification status update, or suspension action logs the timestamp, reviewer name, role, and action in an immutable audit ledger.`,
    categoryId: 'privacy_security',
    categoryName: 'Account, Privacy & Security',
    status: 'published',
    isPopular: false,
    displayOrder: 1,
    keywords: ['privacy', 'security', 'masked aadhaar', 'document vault', 'rbac', 'data protection'],
    tags: ['security', 'privacy', 'compliance'],
    relatedFaqIds: ['faq-sec-02', 'faq-carr-01'],
    author: 'Chief Information Security Officer',
    lastEditor: 'Chief Information Security Officer',
    createdAt: '2026-11-05T10:00:00Z',
    updatedAt: '2026-11-20T14:00:00Z',
    publishedAt: '2026-11-05T11:00:00Z',
    viewCount: 1040,
    helpfulCount: 290,
    notHelpfulCount: 8,
  },

  // J. Technical & Platform Support
  {
    id: 'faq-tech-01',
    question: 'Why is document upload failing or returning an unsupported format error?',
    summary: 'Ensure files are under 10 MB in PDF, JPG, or PNG formats with clear legibility and without password encryption.',
    answer: `If you experience issues uploading compliance certificates in the Document Vault:

1. **Supported Formats**: Only **PDF, JPEG, and PNG** files are accepted. Word documents or raw text files are rejected.
2. **File Size Limit**: Individual documents must not exceed **10 MB**. Compress large scanned PDFs prior to upload.
3. **Password Protection**: Password-encrypted PDFs cannot be parsed or verified by automated background engines. Remove password restrictions before uploading.
4. **Image Clarity**: Ensure registration plates, DL numbers, and official RTO stamps are clearly legible. Blurry images will be flagged by automated reviewers.`,
    categoryId: 'technical_support',
    categoryName: 'Technical & Platform Support',
    status: 'published',
    isPopular: false,
    displayOrder: 1,
    keywords: ['upload error', 'file size limit', 'pdf upload', 'upload failed', 'supported formats'],
    tags: ['technical', 'upload', 'troubleshooting'],
    relatedFaqIds: ['faq-carr-01', 'faq-veh-01'],
    author: 'Platform Technical Support',
    lastEditor: 'Platform Technical Support',
    createdAt: '2026-11-06T09:00:00Z',
    updatedAt: '2026-11-22T10:00:00Z',
    publishedAt: '2026-11-06T10:00:00Z',
    viewCount: 880,
    helpfulCount: 240,
    notHelpfulCount: 11,
  },
  {
    id: 'faq-tech-02',
    question: 'Why is live tracking telemetry temporarily unavailable for a consignment?',
    summary: 'GPS telemetry may pause in tunnel zones, remote highway corridors, or pending initial line-haul departure scans.',
    answer: `If the live radar tracking card displays \`"Telemetry Syncing"\` or location is static:

- **Pending Line-Haul Dispatch**: The consignment is confirmed at the origin hub and queued for departure on the scheduled long-distance carrier vehicle.
- **Highway Blind Spots**: Certain highway corridors (e.g., Ghat sections or desert corridors) experience intermittent cellular data relay. The on-board GPS device caches coordinates and syncs automatically upon re-entering signal coverage.
- **Intermodal Rail Siding**: For CONCOR rail consignments, location updates correspond to official Indian Railway interchange siding milestones rather than street-level GPS.
- **Terminal Handling**: During cross-docking inside central godowns, parcels show facility location rather than vehicular movement.`,
    categoryId: 'technical_support',
    categoryName: 'Technical & Platform Support',
    status: 'published',
    isPopular: false,
    displayOrder: 2,
    keywords: ['tracking unavailable', 'no gps', 'telemetry offline', 'static location', 'tracking issue'],
    tags: ['technical', 'tracking', 'telemetry'],
    relatedFaqIds: ['faq-track-01', 'faq-gen-03'],
    author: 'Platform Technical Support',
    lastEditor: 'Platform Technical Support',
    createdAt: '2026-11-07T11:00:00Z',
    updatedAt: '2026-11-23T12:00:00Z',
    publishedAt: '2026-11-07T12:00:00Z',
    viewCount: 1410,
    helpfulCount: 380,
    notHelpfulCount: 15,
  },
];

// Initial Support Tickets Seed
export const INITIAL_SUPPORT_TICKETS: SupportTicketDraft[] = [
  {
    id: 'TKT-2026-101',
    ticketNumber: 'VEL-SUP-10829',
    category: 'Shipment Tracking',
    faqReferenceId: 'faq-track-02',
    faqTitle: 'What happens when a shipment is delayed, and how are reasons communicated?',
    shipmentId: 'FLX-8829-JPR',
    subject: 'Consignment FLX-8829-JPR highway delay confirmation',
    description: 'Requested verification of revised delivery slot following highway congestion advisory.',
    contactName: 'Sharma Textiles & Garments',
    contactEmail: 'sharma.textiles@example.com',
    contactPhone: '+91 9811044291',
    priority: 'medium',
    status: 'resolved',
    createdAt: '2026-11-26T14:20:00Z',
  },
  {
    id: 'TKT-2026-102',
    ticketNumber: 'VEL-SUP-10830',
    category: 'Carrier Verification',
    faqReferenceId: 'faq-carr-02',
    faqTitle: 'Why was my carrier verification rejected or suspended, and how do I appeal?',
    carrierId: 'CRR-GATI-KWE',
    subject: 'Carrier Legal Liability policy renewal submission',
    description: 'Uploaded endorsed Marine Open carrier liability policy to transition from conditional approval to full verified status.',
    contactName: 'Anil Deshmukh (Gati-KWE)',
    contactEmail: 'compliance@gatikwe-demo.com',
    contactPhone: '+91 9822019941',
    priority: 'high',
    status: 'under_review',
    createdAt: '2026-11-28T09:15:00Z',
  },
];

// 3. REACTIVE STORAGE METHODS & APIS

// Categories
export const getFaqCategories = (): FAQCategory[] => {
  const cats = getStored<FAQCategory[]>(FAQ_CATEGORIES_KEY, INITIAL_FAQ_CATEGORIES);
  const faqs = getFaqs({ status: 'all' });
  
  // Attach dynamic article counts
  return cats
    .map(c => ({
      ...c,
      articleCount: faqs.filter(f => f.categoryId === c.id && f.status === 'published').length,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
};

export const getFaqCategoryById = (id: string): FAQCategory | undefined => {
  return getFaqCategories().find(c => c.id === id);
};

export const saveFaqCategory = (cat: FAQCategory): { success: boolean; error?: string } => {
  const auth = validateManagerAuth(canManageFaqs);
  if (!auth.success) {
    console.error('saveFaqCategory failed authorization:', auth.error);
    throw new Error(auth.error || 'Unauthorized: Manager authentication required.');
  }

  const cats = getStored<FAQCategory[]>(FAQ_CATEGORIES_KEY, INITIAL_FAQ_CATEGORIES);
  const idx = cats.findIndex(c => c.id === cat.id);
  if (idx >= 0) {
    cats[idx] = cat;
  } else {
    cats.push(cat);
  }
  setStored(FAQ_CATEGORIES_KEY, cats);
  return { success: true };
};

// FAQs
export const getFaqs = (criteria?: FAQFilterCriteria): FAQItem[] => {
  let list = getStored<FAQItem[]>(FAQS_KEY, INITIAL_FAQS);

  if (!criteria) {
    // By default for public users, only published FAQs
    return list.filter(f => f.status === 'published').sort((a, b) => a.displayOrder - b.displayOrder);
  }

  // Filter by status
  if (criteria.status && criteria.status !== 'all') {
    list = list.filter(f => f.status === criteria.status);
  } else if (!criteria.status) {
    list = list.filter(f => f.status === 'published');
  }

  // Filter by category
  if (criteria.categoryId && criteria.categoryId !== 'all') {
    list = list.filter(f => f.categoryId === criteria.categoryId);
  }

  // Filter by popular
  if (criteria.onlyPopular) {
    list = list.filter(f => f.isPopular);
  }

  // Filter by tag
  if (criteria.tag) {
    const t = criteria.tag.toLowerCase();
    list = list.filter(f => f.tags.some(item => item.toLowerCase() === t));
  }

  // Filter by search query
  if (criteria.searchQuery && criteria.searchQuery.trim()) {
    const q = criteria.searchQuery.trim().toLowerCase();
    
    // Log search term for real analytics
    logSearchQuery(criteria.searchQuery.trim());

    list = list
      .map(item => {
        let score = 0;
        const qText = item.question.toLowerCase();
        const aText = item.answer.toLowerCase();
        const sText = (item.summary || '').toLowerCase();

        if (qText === q) score += 100;
        else if (qText.includes(q)) score += 50;

        if (item.keywords.some(k => k.toLowerCase().includes(q) || q.includes(k.toLowerCase()))) score += 30;
        if (item.tags.some(t => t.toLowerCase() === q)) score += 25;
        if (sText.includes(q)) score += 15;
        if (aText.includes(q)) score += 10;

        return { item, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item);
  } else {
    list.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  return list;
};

export const getFaqById = (id: string, recordView = false): FAQItem | undefined => {
  const list = getStored<FAQItem[]>(FAQS_KEY, INITIAL_FAQS);
  const item = list.find(f => f.id === id);
  if (!item) return undefined;

  if (recordView) {
    item.viewCount = (item.viewCount || 0) + 1;
    setStored(FAQS_KEY, list);
  }

  return item;
};

export const getRelatedFaqs = (faqId: string, limit = 3): FAQItem[] => {
  const current = getFaqById(faqId);
  if (!current) return [];

  const allPublished = getFaqs({ status: 'published' }).filter(f => f.id !== faqId);

  // Match by explicit relatedFaqIds first
  const explicit = allPublished.filter(f => current.relatedFaqIds.includes(f.id));
  if (explicit.length >= limit) return explicit.slice(0, limit);

  // Match by category and shared tags
  const sameCategory = allPublished.filter(
    f => f.categoryId === current.categoryId && !explicit.some(e => e.id === f.id)
  );

  return [...explicit, ...sameCategory].slice(0, limit);
};

export const getContextualFaq = (triggerKey: string): FAQItem | undefined => {
  const all = getFaqs({ status: 'published' });
  return all.find(f => f.contextTriggers?.some(t => t.triggerKey === triggerKey));
};

export const saveFaq = (faq: FAQItem): { success: boolean; error?: string } => {
  const auth = validateManagerAuth(canManageFaqs);
  if (!auth.success) {
    console.error('saveFaq failed authorization:', auth.error);
    throw new Error(auth.error || 'Unauthorized: Manager authentication required.');
  }

  const list = getStored<FAQItem[]>(FAQS_KEY, INITIAL_FAQS);
  const now = new Date().toISOString();
  const idx = list.findIndex(f => f.id === faq.id);

  if (idx >= 0) {
    list[idx] = {
      ...faq,
      updatedAt: now,
      lastEditor: auth.session?.email || faq.lastEditor || 'Operations Admin',
      publishedAt: faq.status === 'published' && !faq.publishedAt ? now : faq.publishedAt,
    };
  } else {
    list.push({
      ...faq,
      createdAt: now,
      updatedAt: now,
      author: auth.session?.email || faq.author || 'Operations Admin',
      lastEditor: auth.session?.email || 'Operations Admin',
      publishedAt: faq.status === 'published' ? now : undefined,
      viewCount: 0,
      helpfulCount: 0,
      notHelpfulCount: 0,
    });
  }

  setStored(FAQS_KEY, list);
  return { success: true };
};

export const deleteFaq = (faqId: string): { success: boolean; error?: string } => {
  const auth = validateManagerAuth(canManageFaqs);
  if (!auth.success) {
    console.error('deleteFaq failed authorization:', auth.error);
    throw new Error(auth.error || 'Unauthorized: Manager authentication required.');
  }

  const list = getStored<FAQItem[]>(FAQS_KEY, INITIAL_FAQS);
  const updated = list.filter(f => f.id !== faqId);
  setStored(FAQS_KEY, updated);
  return { success: true };
};

// Feedback System
export const recordFaqFeedback = (
  faqId: string,
  isHelpful: boolean,
  feedbackNote?: string
): { success: boolean; message: string } => {
  const feedbacks = getStored<FAQFeedbackRecord[]>(FAQ_FEEDBACK_KEY, []);
  
  // Deduplicate per browser session / local client
  const sessionId = typeof window !== 'undefined'
    ? (sessionStorage.getItem('vexivon_faq_session') || (() => {
        const sid = 'sess_' + Math.random().toString(36).slice(2, 9);
        sessionStorage.setItem('vexivon_faq_session', sid);
        return sid;
      })())
    : 'server_session';

  const alreadyVoted = feedbacks.some(f => f.faqId === faqId && f.sessionId === sessionId);
  if (alreadyVoted) {
    return { success: false, message: 'You have already submitted feedback for this question in this session.' };
  }

  const newRecord: FAQFeedbackRecord = {
    id: `fb_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`,
    faqId,
    isHelpful,
    feedbackNote,
    sessionId,
    timestamp: new Date().toISOString(),
  };

  feedbacks.push(newRecord);
  setStored(FAQ_FEEDBACK_KEY, feedbacks);

  // Update FAQ aggregate counter
  const faqs = getStored<FAQItem[]>(FAQS_KEY, INITIAL_FAQS);
  const target = faqs.find(f => f.id === faqId);
  if (target) {
    if (isHelpful) {
      target.helpfulCount = (target.helpfulCount || 0) + 1;
    } else {
      target.notHelpfulCount = (target.notHelpfulCount || 0) + 1;
    }
    setStored(FAQS_KEY, faqs);
  }

  return { success: true, message: 'Thank you for your feedback!' };
};

export const hasVotedForFaq = (faqId: string): boolean => {
  if (typeof window === 'undefined') return false;
  const sessionId = sessionStorage.getItem('vexivon_faq_session');
  if (!sessionId) return false;
  const feedbacks = getStored<FAQFeedbackRecord[]>(FAQ_FEEDBACK_KEY, []);
  return feedbacks.some(f => f.faqId === faqId && f.sessionId === sessionId);
};

// Search Logger & Analytics
const logSearchQuery = (term: string): void => {
  if (!term || term.length < 3) return;
  const searches = getStored<{ term: string; count: number; lastSearched: string }[]>(FAQ_SEARCHES_KEY, [
    { term: 'tracking', count: 184, lastSearched: '2026-11-28T12:00:00Z' },
    { term: 'cargo protection', count: 142, lastSearched: '2026-11-27T15:00:00Z' },
    { term: 'bilty', count: 129, lastSearched: '2026-11-28T09:00:00Z' },
    { term: 'delayed shipment', count: 98, lastSearched: '2026-11-26T16:00:00Z' },
    { term: 'carrier verification', count: 85, lastSearched: '2026-11-25T11:00:00Z' },
    { term: 'motor insurance', count: 62, lastSearched: '2026-11-24T10:00:00Z' },
  ]);

  const clean = term.toLowerCase().trim();
  const entry = searches.find(s => s.term.toLowerCase() === clean);
  if (entry) {
    entry.count += 1;
    entry.lastSearched = new Date().toISOString();
  } else {
    searches.push({ term: clean, count: 1, lastSearched: new Date().toISOString() });
  }

  // Keep top 30
  searches.sort((a, b) => b.count - a.count);
  setStored(FAQ_SEARCHES_KEY, searches.slice(0, 30));
};

export const getFaqDashboardAnalytics = (): FAQDashboardAnalytics => {
  const allFaqs = getStored<FAQItem[]>(FAQS_KEY, INITIAL_FAQS);
  const searches = getStored<{ term: string; count: number }[]>(FAQ_SEARCHES_KEY, []);

  const totalViews = allFaqs.reduce((sum, f) => sum + (f.viewCount || 0), 0);
  const totalHelpful = allFaqs.reduce((sum, f) => sum + (f.helpfulCount || 0), 0);
  const totalNotHelpful = allFaqs.reduce((sum, f) => sum + (f.notHelpfulCount || 0), 0);
  const totalVotes = totalHelpful + totalNotHelpful;
  const helpfulRatioPercent = totalVotes > 0 ? Math.round((totalHelpful / totalVotes) * 100) : 100;

  // Identify low satisfaction questions
  const lowSatisfactionFaqs = allFaqs
    .filter(f => (f.helpfulCount + f.notHelpfulCount) >= 5)
    .map(f => {
      const total = f.helpfulCount + f.notHelpfulCount;
      const ratio = total > 0 ? (f.helpfulCount / total) * 100 : 100;
      return {
        id: f.id,
        question: f.question,
        helpfulCount: f.helpfulCount,
        notHelpfulCount: f.notHelpfulCount,
        ratio: Math.round(ratio),
      };
    })
    .filter(item => item.ratio < 80)
    .sort((a, b) => a.ratio - b.ratio)
    .slice(0, 5);

  return {
    totalFaqs: allFaqs.length,
    publishedFaqs: allFaqs.filter(f => f.status === 'published').length,
    draftFaqs: allFaqs.filter(f => f.status === 'draft').length,
    archivedFaqs: allFaqs.filter(f => f.status === 'archived').length,
    totalViews,
    totalHelpful,
    totalNotHelpful,
    helpfulRatioPercent,
    popularSearches: searches.slice(0, 6),
    lowSatisfactionFaqs,
  };
};

// Support Tickets
export const getSupportTickets = (): SupportTicketDraft[] => {
  return getStored<SupportTicketDraft[]>(SUPPORT_TICKETS_KEY, INITIAL_SUPPORT_TICKETS);
};

export const saveSupportTicket = (ticket: SupportTicketDraft): void => {
  const list = getStored<SupportTicketDraft[]>(SUPPORT_TICKETS_KEY, INITIAL_SUPPORT_TICKETS);
  list.unshift(ticket);
  setStored(SUPPORT_TICKETS_KEY, list);
};
