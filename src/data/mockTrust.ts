// VEXIVON TRUST & PROTECTION SYSTEM DATA STORE
// Source of Truth for Carriers, Verified Drivers, Verified Vehicles, Documents, Insurance, Protection, Incidents & Claims
import type {
  Carrier,
  VerifiedDriver,
  VerifiedVehicle,
  ComplianceDocument,
  InsurancePolicy,
  ShipmentProtection,
  TrustIncident,
  ProtectionClaim,
  CarrierVerificationStatus,
  DriverVerificationStatus,
  VehicleVerificationStatus,
  DocumentStatus,
  InsuranceVerificationStatus,
  IncidentStatus,
  ClaimStatus,
  TrustExpiryAlert,
  VerificationAuditEntry,
} from '../types/trust';

// Storage Keys
const CARRIERS_KEY = 'vexivon_trust_carriers_v1';
const DRIVERS_KEY = 'vexivon_trust_drivers_v1';
const VEHICLES_KEY = 'vexivon_trust_vehicles_v1';
const DOCUMENTS_KEY = 'vexivon_trust_documents_v1';
const INSURANCE_KEY = 'vexivon_trust_insurance_v1';
const PROTECTION_KEY = 'vexivon_trust_protection_v1';
const INCIDENTS_KEY = 'vexivon_trust_incidents_v1';
const CLAIMS_KEY = 'vexivon_trust_claims_v1';

// 1. Initial Carriers Roster
export const INITIAL_CARRIERS: Carrier[] = [
  {
    id: 'CRR-VEXIVON-ROAD',
    name: 'VEXIVON Express Road Fleet',
    legalEntityName: 'VEXIVON Express Logistics Private Limited',
    businessType: 'Private Limited',
    registrationNumber: 'U60200DL2019PTC348910',
    gstin: '07AAACV9021F1ZX',
    panNumber: 'AAACV9021F',
    address: 'Plot 44-48, Okhla Industrial Area Phase 1, Near ICD Tughlakabad',
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110020',
    authorizedRepresentative: 'Sunil Kumar Saxena (VP Operations)',
    contactEmail: 'fleet.ops@vexivon.in',
    contactPhone: '+91 98110 44210',
    carrierType: 'in_house',
    serviceModes: ['road'],
    registeredAt: '2019-03-15',
    verificationStatus: 'verified',
    verificationDate: '2024-01-10',
    verifiedBy: 'Aditi Sharma (Chief Compliance Officer)',
    riskScore: 99,
    safetyRating: 4.96,
    totalShipmentsCompleted: 14250,
    onTimeRate: 98.4,
    claimFreeRate: 99.8,
    fleetSize: 18,
    driverCount: 22,
    assignedBranches: ['DEL-CENTRAL', 'JPR-MAIN', 'MH-MUMBAI', 'GJ-SURAT', 'KA-BLR', 'WB-KOL', 'HYD', 'MAA', 'AMD'],
    auditLog: [
      {
        id: 'AUD-001',
        timestamp: '2024-01-10T10:00:00Z',
        performedBy: 'Aditi Sharma',
        role: 'Chief Compliance Officer',
        action: 'Carrier Full Verification Approved',
        previousStatus: 'under_review',
        newStatus: 'verified',
        evidenceRef: 'MCA-COI-2019 / GSTIN-PORTAL-VALIDATED',
        notes: 'In-house commercial carrier division validated against Ministry of Corporate Affairs records.',
      },
    ],
  },
  {
    id: 'CRR-CONCOR-RAIL',
    name: 'CONCOR / Indian Railways Freight',
    legalEntityName: 'Container Corporation of India Limited (A Navratna CPSE)',
    businessType: 'Public Limited',
    registrationNumber: 'L63011DL1988GOI030915',
    gstin: '07AAACC2049G1Z8',
    panNumber: 'AAACC2049G',
    address: 'CONCOR Bhawan, C-3, Mathura Road, Opposite Apollo Hospital',
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110076',
    authorizedRepresentative: 'Rajeev Singhal (Executive Director Rail Logistics)',
    contactEmail: 'intermodal@concorindia.com',
    contactPhone: '+91 11 4167 3000',
    carrierType: 'third_party',
    serviceModes: ['rail'],
    registeredAt: '2020-02-01',
    verificationStatus: 'verified',
    verificationDate: '2024-02-15',
    verifiedBy: 'Aditi Sharma',
    riskScore: 98,
    safetyRating: 4.9,
    totalShipmentsCompleted: 8640,
    onTimeRate: 95.2,
    claimFreeRate: 99.9,
    fleetSize: 120,
    driverCount: 80,
    assignedBranches: ['DEL-CENTRAL', 'WB-KOL', 'MH-MUMBAI', 'KA-BLR', 'HYD', 'AMD'],
    auditLog: [
      {
        id: 'AUD-002',
        timestamp: '2024-02-15T11:30:00Z',
        performedBy: 'Aditi Sharma',
        role: 'Chief Compliance Officer',
        action: 'Intermodal Rail Partner Verified',
        newStatus: 'verified',
        notes: 'National Rail Carrier master agreement and statutory safety certification verified.',
      },
    ],
  },
  {
    id: 'CRR-INDIGO-AIR',
    name: 'IndiGo CarGo Express',
    legalEntityName: 'InterGlobe Aviation Limited',
    businessType: 'Public Limited',
    registrationNumber: 'L62100DL2004PLC129768',
    gstin: '06AABCI3829L1Z5',
    panNumber: 'AABCI3829L',
    address: 'Upper Ground Floor, Thapar House, Gate No. 2, Western Express',
    city: 'Gurugram',
    state: 'Haryana',
    postalCode: '122002',
    authorizedRepresentative: 'Vikram Chawla (Commercial Cargo Lead)',
    contactEmail: 'cargo.support@goindigo.in',
    contactPhone: '+91 124 435 2500',
    carrierType: 'third_party',
    serviceModes: ['air'],
    registeredAt: '2021-06-10',
    verificationStatus: 'verified',
    verificationDate: '2024-03-01',
    verifiedBy: 'Sanjay Ghosh',
    riskScore: 99,
    safetyRating: 4.98,
    totalShipmentsCompleted: 5210,
    onTimeRate: 99.1,
    claimFreeRate: 99.95,
    fleetSize: 45,
    driverCount: 30,
    assignedBranches: ['DEL-CENTRAL', 'MH-MUMBAI', 'KA-BLR', 'HYD', 'MAA', 'WB-KOL'],
    auditLog: [
      {
        id: 'AUD-003',
        timestamp: '2024-03-01T09:00:00Z',
        performedBy: 'Sanjay Ghosh',
        role: 'Operations Desk',
        action: 'Air Cargo Partner Verification',
        newStatus: 'verified',
        notes: 'DGCA operating licence and IATA air cargo membership verified.',
      },
    ],
  },
  {
    id: 'CRR-MAERSK-SEA',
    name: 'Maersk Coastal Shipping',
    legalEntityName: 'Maersk India Private Limited',
    businessType: 'Private Limited',
    registrationNumber: 'U63090MH1990PTC057211',
    gstin: '27AAACM4912K1ZW',
    panNumber: 'AAACM4912K',
    address: 'Prabhat House, S. V. Road, Khar West',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400052',
    authorizedRepresentative: 'Rohan Merchant (Head of Domestic Feeder lines)',
    contactEmail: 'in.coastal@maersk.com',
    contactPhone: '+91 22 6695 0000',
    carrierType: 'third_party',
    serviceModes: ['sea'],
    registeredAt: '2021-08-20',
    verificationStatus: 'verified',
    verificationDate: '2024-03-10',
    verifiedBy: 'Aditi Sharma',
    riskScore: 97,
    safetyRating: 4.88,
    totalShipmentsCompleted: 3410,
    onTimeRate: 94.6,
    claimFreeRate: 99.7,
    fleetSize: 18,
    driverCount: 15,
    assignedBranches: ['MH-MUMBAI', 'GJ-SURAT', 'MAA', 'WB-KOL'],
    auditLog: [
      {
        id: 'AUD-004',
        timestamp: '2024-03-10T14:00:00Z',
        performedBy: 'Aditi Sharma',
        role: 'Chief Compliance Officer',
        action: 'Coastal Shipping Line Verified',
        newStatus: 'verified',
        notes: 'Directorate General of Shipping multimodal carrier licence validated.',
      },
    ],
  },
  {
    id: 'CRR-TCI-FREIGHT',
    name: 'TCI Freight Logistics (3PL)',
    legalEntityName: 'Transport Corporation of India Limited',
    businessType: 'Public Limited',
    registrationNumber: 'L70109TG1995PLC019116',
    gstin: '36AAACT1190N1Z2',
    panNumber: 'AAACT1190N',
    address: 'TCI House, 69 Institutional Area, Sector 32',
    city: 'Gurugram',
    state: 'Haryana',
    postalCode: '122001',
    authorizedRepresentative: 'Naveen Agarwal (Regional Commercial Head)',
    contactEmail: 'enterprise@tcifreight.in',
    contactPhone: '+91 124 238 1603',
    carrierType: 'third_party',
    serviceModes: ['road'],
    registeredAt: '2022-01-15',
    verificationStatus: 'verified',
    verificationDate: '2024-04-05',
    verifiedBy: 'Aditi Sharma',
    riskScore: 92,
    safetyRating: 4.65,
    totalShipmentsCompleted: 9400,
    onTimeRate: 92.5,
    claimFreeRate: 98.9,
    fleetSize: 64,
    driverCount: 72,
    assignedBranches: ['DEL-CENTRAL', 'JPR-MAIN', 'MH-MUMBAI', 'GJ-SURAT', 'KA-BLR', 'HYD', 'MAA', 'AMD'],
    auditLog: [
      {
        id: 'AUD-005',
        timestamp: '2024-04-05T12:00:00Z',
        performedBy: 'Aditi Sharma',
        role: 'Chief Compliance Officer',
        action: '3PL Road Carrier Verified',
        newStatus: 'verified',
        notes: 'National Goods Carriage certification, comprehensive motor policy, and GST verified.',
      },
    ],
  },
  {
    id: 'CRR-DELHIVERY-B2B',
    name: 'Delhivery Freight Supply Chain Ltd',
    legalEntityName: 'Delhivery Limited',
    businessType: 'Public Limited',
    registrationNumber: 'L63090DL2011PLC221234',
    gstin: '07AABCD8821M1ZT',
    panNumber: 'AABCD8821M',
    address: 'Plot 5, Sector 44, Near Huda City Centre',
    city: 'Gurugram',
    state: 'Haryana',
    postalCode: '122003',
    authorizedRepresentative: 'Aman Deep (B2B Surface Head)',
    contactEmail: 'b2b.partner@delhivery.com',
    contactPhone: '+91 124 671 9500',
    carrierType: 'third_party',
    serviceModes: ['road'],
    registeredAt: '2022-09-01',
    verificationStatus: 'verified',
    verificationDate: '2024-04-20',
    verifiedBy: 'Aditi Sharma',
    riskScore: 94,
    safetyRating: 4.78,
    totalShipmentsCompleted: 7800,
    onTimeRate: 94.8,
    claimFreeRate: 99.4,
    fleetSize: 52,
    driverCount: 58,
    assignedBranches: ['DEL-CENTRAL', 'KA-BLR', 'MH-MUMBAI', 'HYD'],
    auditLog: [
      {
        id: 'AUD-006',
        timestamp: '2024-04-20T16:00:00Z',
        performedBy: 'Aditi Sharma',
        role: 'Chief Compliance Officer',
        action: 'B2B Express Carrier Verified',
        newStatus: 'verified',
        notes: 'Surface freight audit completed with ISO-9001 compliance proof.',
      },
    ],
  },
  {
    id: 'CRR-GATI-KWE',
    name: 'Gati-KWE Express Fleet',
    legalEntityName: 'Gati-Kintetsu Express Private Limited',
    businessType: 'Private Limited',
    registrationNumber: 'U63090TG2008PTC061298',
    gstin: '36AAACG4419P1Z9',
    panNumber: 'AAACG4419P',
    address: 'Plot 20, Western Hills, Kukatpally',
    city: 'Hyderabad',
    state: 'Telangana',
    postalCode: '500072',
    authorizedRepresentative: 'Venkatesh Murthy (Operations Lead)',
    contactEmail: 'express@gatikwe.com',
    contactPhone: '+91 40 2784 4400',
    carrierType: 'third_party',
    serviceModes: ['road'],
    registeredAt: '2023-04-12',
    verificationStatus: 'conditional_approval',
    verificationDate: '2026-10-15',
    verifiedBy: 'Rameshwar Dayal',
    conditionalNotes: 'Approved for South and West Corridors only. Awaiting updated Gujarat branch GST registration.',
    riskScore: 78,
    safetyRating: 4.4,
    totalShipmentsCompleted: 2150,
    onTimeRate: 89.2,
    claimFreeRate: 97.6,
    fleetSize: 24,
    driverCount: 26,
    assignedBranches: ['HYD', 'KA-BLR', 'MAA'],
    auditLog: [
      {
        id: 'AUD-007',
        timestamp: '2026-10-15T11:00:00Z',
        performedBy: 'Rameshwar Dayal',
        role: 'Operations Desk',
        action: 'Conditional Approval Granted',
        previousStatus: 'under_review',
        newStatus: 'conditional_approval',
        notes: 'Conditional approval granted for Southern corridors pending Gujarat GST Annexure.',
      },
    ],
  },
  {
    id: 'CRR-MARWAR-CARGO',
    name: 'Marwar Heavy Haul Lines',
    legalEntityName: 'Marwar Heavy Haul Logistics Partnership',
    businessType: 'Partnership',
    registrationNumber: 'PR-RJ-2024-99120',
    gstin: '08AABFM7712C1Z4',
    panNumber: 'AABFM7712C',
    address: 'Road 14, VKI Industrial Area, Sikar Road',
    city: 'Jaipur',
    state: 'Rajasthan',
    postalCode: '302013',
    authorizedRepresentative: 'Kishan Singh Rathore',
    contactEmail: 'contact@marwarhaul.in',
    contactPhone: '+91 94140 88219',
    carrierType: 'third_party',
    serviceModes: ['road'],
    registeredAt: '2026-11-10',
    verificationStatus: 'pending',
    riskScore: 62,
    safetyRating: 4.1,
    totalShipmentsCompleted: 45,
    onTimeRate: 84.0,
    claimFreeRate: 96.0,
    fleetSize: 6,
    driverCount: 6,
    assignedBranches: ['JPR-MAIN', 'DEL-CENTRAL'],
    auditLog: [
      {
        id: 'AUD-008',
        timestamp: '2026-11-10T14:30:00Z',
        performedBy: 'Self Registered',
        role: 'Carrier Applicant',
        action: 'Onboarding Application Submitted',
        newStatus: 'pending',
        notes: 'Registration submitted online. Awaiting document verification from Trust & Safety Desk.',
      },
    ],
  },
  {
    id: 'CRR-AVR-LOGISTICS',
    name: 'AVR Fast Express Freightways',
    legalEntityName: 'AVR Multi-Transit Logistics LLP',
    businessType: 'LLP',
    registrationNumber: 'AAY-9041-DEL',
    gstin: '07AAFFA9910H1ZY',
    panNumber: 'AAFFA9910H',
    address: 'Shop 12, Transport Nagar, GT Karnal Road, Sanjay Gandhi Transport Nagar',
    city: 'Delhi',
    state: 'Delhi',
    postalCode: '110042',
    authorizedRepresentative: 'Anil Verma',
    contactEmail: 'ops@avrlogistics.in',
    contactPhone: '+91 98110 33490',
    carrierType: 'third_party',
    serviceModes: ['road'],
    registeredAt: '2023-01-20',
    verificationStatus: 'suspended',
    suspendedAt: '2026-11-02',
    suspensionReason: 'Commercial vehicle motor insurance expired and unresolved critical cargo damage incident on NH-48.',
    riskScore: 34,
    safetyRating: 3.2,
    totalShipmentsCompleted: 890,
    onTimeRate: 72.4,
    claimFreeRate: 91.0,
    fleetSize: 8,
    driverCount: 8,
    assignedBranches: ['DEL-CENTRAL'],
    auditLog: [
      {
        id: 'AUD-009',
        timestamp: '2026-11-02T16:45:00Z',
        performedBy: 'Aditi Sharma',
        role: 'Chief Compliance Officer',
        action: 'Carrier Suspended Due to Non-Compliance',
        previousStatus: 'verified',
        newStatus: 'suspended',
        reason: 'Expired motor insurance policy on fleet VEH-109 and outstanding cargo claim CLM-2026-003.',
        notes: 'Automatic assignment blocked by Trust & Safety policy until compliance restored.',
      },
    ],
  },
];

// 2. Initial Verified Drivers
export const INITIAL_VERIFIED_DRIVERS: VerifiedDriver[] = [
  {
    id: 'DRV-104',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Mukesh Yadav',
    phone: '+91 98110 99420',
    email: 'mukesh.yadav@vexivon.in',
    identityNumberMasked: '•••• •••• 9924',
    identityStatus: 'verified',
    drivingLicenseNumber: 'DL-04201889201',
    licenseCategory: 'HMV Commercial Heavy Transport',
    licenseValidity: '2029-08-14',
    licenseVerificationSource: 'Parivahan Sarathi NSDL API Verified',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2024-01-15',
    backgroundCheckProvider: 'AuthBridge Identity Verification Services',
    verificationStatus: 'verified',
    verifiedAt: '2024-01-16',
    verifiedBy: 'Aditi Sharma',
    assignedVehiclePlate: 'RJ-14-GA-8820',
    experienceYears: 12,
    safetyRating: 4.95,
    incidentCount: 0,
    auditLog: [
      {
        id: 'DAUD-001',
        timestamp: '2024-01-16T10:00:00Z',
        performedBy: 'Aditi Sharma',
        role: 'Compliance Officer',
        action: 'Driver Verification Cleared',
        newStatus: 'verified',
        notes: 'Parivahan Sarathi DL verified, zero criminal record check verified.',
      },
    ],
  },
  {
    id: 'DRV-208',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Balwinder Singh',
    phone: '+91 98140 22109',
    email: 'balwinder.singh@vexivon.in',
    identityNumberMasked: '•••• •••• 4410',
    identityStatus: 'verified',
    drivingLicenseNumber: 'PB-10201648210',
    licenseCategory: 'HMV Commercial Goods',
    licenseValidity: '2028-05-22',
    licenseVerificationSource: 'Parivahan Sarathi NSDL API Verified',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2024-02-10',
    backgroundCheckProvider: 'AuthBridge Identity Verification Services',
    verificationStatus: 'verified',
    verifiedAt: '2024-02-11',
    verifiedBy: 'Aditi Sharma',
    assignedVehiclePlate: 'DL-01-AB-2041',
    experienceYears: 14,
    safetyRating: 4.92,
    incidentCount: 0,
    auditLog: [],
  },
  {
    id: 'DRV-312',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Suresh Patil',
    phone: '+91 98200 44921',
    email: 'suresh.patil@vexivon.in',
    identityNumberMasked: '•••• •••• 6128',
    identityStatus: 'verified',
    drivingLicenseNumber: 'MH-04201779214',
    licenseCategory: 'LMV Commercial Heavy Van',
    licenseValidity: '2028-11-30',
    licenseVerificationSource: 'Parivahan Sarathi NSDL API Verified',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2024-02-18',
    verificationStatus: 'verified',
    verifiedAt: '2024-02-20',
    verifiedBy: 'Aditi Sharma',
    assignedVehiclePlate: 'MH-04-AZ-4109',
    experienceYears: 9,
    safetyRating: 4.88,
    incidentCount: 0,
    auditLog: [],
  },
  {
    id: 'DRV-602',
    carrierId: 'CRR-TCI-FREIGHT',
    carrierName: 'TCI Freight Logistics (3PL)',
    fullName: 'Arjun Meena',
    phone: '+91 94140 33890',
    email: 'arjun.meena@tcifreight.in',
    identityNumberMasked: '•••• •••• 8820',
    identityStatus: 'verified',
    drivingLicenseNumber: 'RJ-14201533219',
    licenseCategory: 'Multi-Axle Trailer & Articulated Goods (TRANS)',
    licenseValidity: '2029-01-14',
    licenseVerificationSource: 'Parivahan Sarathi NSDL API Verified',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2024-04-01',
    verificationStatus: 'verified',
    verifiedAt: '2024-04-02',
    verifiedBy: 'Aditi Sharma',
    assignedVehiclePlate: 'RJ-14-TR-5510',
    experienceYears: 15,
    safetyRating: 4.96,
    incidentCount: 0,
    auditLog: [],
  },
  {
    id: 'DRV-710',
    carrierId: 'CRR-TCI-FREIGHT',
    carrierName: 'TCI Freight Logistics (3PL)',
    fullName: 'Vikram Deshmukh',
    phone: '+91 98250 88419',
    email: 'vikram.deshmukh@tcifreight.in',
    identityNumberMasked: '•••• •••• 1120',
    identityStatus: 'verified',
    drivingLicenseNumber: 'GJ-05201994120',
    licenseCategory: 'Reefer Cold-Chain Commercial Transport',
    licenseValidity: '2028-09-18',
    licenseVerificationSource: 'Parivahan Sarathi NSDL API Verified',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2024-04-05',
    verificationStatus: 'verified',
    verifiedAt: '2024-04-06',
    verifiedBy: 'Aditi Sharma',
    assignedVehiclePlate: 'GJ-05-RF-7721',
    experienceYears: 11,
    safetyRating: 4.9,
    incidentCount: 0,
    auditLog: [],
  },
  {
    id: 'DRV-814',
    carrierId: 'CRR-TCI-FREIGHT',
    carrierName: 'TCI Freight Logistics (3PL)',
    fullName: 'Santosh Jadhav',
    phone: '+91 98220 55109',
    email: 'santosh.jadhav@tcifreight.in',
    identityNumberMasked: '•••• •••• 3349',
    identityStatus: 'verified',
    drivingLicenseNumber: 'MH-12201884129',
    licenseCategory: 'Hazardous Chemical & Petroleum Tanker Special Endorsement',
    licenseValidity: '2027-11-20',
    licenseVerificationSource: 'Parivahan Sarathi NSDL API Verified',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2024-04-08',
    verificationStatus: 'verified',
    verifiedAt: '2024-04-09',
    verifiedBy: 'Aditi Sharma',
    assignedVehiclePlate: 'MH-12-TK-9081',
    experienceYears: 13,
    safetyRating: 4.94,
    incidentCount: 0,
    auditLog: [],
  },
  {
    id: 'DRV-901',
    carrierId: 'CRR-AVR-LOGISTICS',
    carrierName: 'AVR Fast Express Freightways',
    fullName: 'Rakesh Verma',
    phone: '+91 98110 77412',
    email: 'rakesh.verma@avrlogistics.in',
    identityNumberMasked: '•••• •••• 7710',
    identityStatus: 'verified',
    drivingLicenseNumber: 'DL-04201088491',
    licenseCategory: 'HMV Commercial Heavy Transport',
    licenseValidity: '2026-10-31', // EXPIRED!
    licenseVerificationSource: 'Parivahan Sarathi API (EXPIRED NOTIFICATION)',
    backgroundCheckStatus: 'flagged',
    verificationStatus: 'expired',
    rejectionReason: 'Driving license expired on 2026-10-31. Mandatory renewal required before freight assignment.',
    assignedVehiclePlate: 'HR-26-CV-8802',
    experienceYears: 16,
    safetyRating: 3.5,
    incidentCount: 1,
    auditLog: [
      {
        id: 'DAUD-002',
        timestamp: '2026-11-01T00:00:00Z',
        performedBy: 'Automated Compliance Engine',
        role: 'System',
        action: 'License Expiry Detected',
        previousStatus: 'verified',
        newStatus: 'expired',
        notes: 'Commercial driving license validity lapsed. Driver barred from dispatch.',
      },
    ],
  },
  {
    id: 'DRV-902',
    carrierId: 'CRR-MARWAR-CARGO',
    carrierName: 'Marwar Heavy Haul Lines',
    fullName: 'Kuldeep Bishnoi',
    phone: '+91 94140 11928',
    identityNumberMasked: '•••• •••• 5591',
    identityStatus: 'verified',
    drivingLicenseNumber: 'RJ-14202100412',
    licenseCategory: 'HMV Commercial',
    licenseValidity: '2030-04-15',
    licenseVerificationSource: 'Manual Submission',
    backgroundCheckStatus: 'pending',
    verificationStatus: 'pending',
    assignedVehiclePlate: 'RJ-14-GH-1190',
    experienceYears: 7,
    safetyRating: 4.2,
    incidentCount: 0,
    auditLog: [],
  },
];

// 3. Initial Verified Vehicles
export const INITIAL_VERIFIED_VEHICLES: VerifiedVehicle[] = [
  {
    id: 'VEH-101',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'RJ-14-GA-8820',
    makeModel: 'Eicher Pro 2049 (14 Ft Closed Container)',
    type: 'Container Trucks',
    capacityKg: 6500,
    capacityCbm: 24.5,
    chassisNumberMasked: '••••••••••4812',
    engineNumberMasked: '••••••••••9941',
    ownershipType: 'owned',
    rcStatus: 'verified',
    fitnessExpiry: '2027-09-12',
    pucExpiry: '2027-02-14',
    nationalPermitExpiry: '2028-06-30',
    motorInsuranceExpiry: '2027-05-18',
    verificationStatus: 'verified',
    verifiedAt: '2024-01-12',
    verifiedBy: 'Aditi Sharma',
    assignedDriverId: 'DRV-104',
    assignedDriverName: 'Mukesh Yadav',
    auditLog: [],
  },
  {
    id: 'VEH-102',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'DL-01-AB-2041',
    makeModel: 'Tata 407 Gold LCV (6-Wheeler)',
    type: 'Light Commercial Vehicles',
    capacityKg: 4500,
    capacityCbm: 16.0,
    chassisNumberMasked: '••••••••••1194',
    engineNumberMasked: '••••••••••3320',
    ownershipType: 'owned',
    rcStatus: 'verified',
    fitnessExpiry: '2027-08-25',
    pucExpiry: '2027-01-20',
    nationalPermitExpiry: '2028-04-15',
    motorInsuranceExpiry: '2027-04-10',
    verificationStatus: 'verified',
    verifiedAt: '2024-01-14',
    verifiedBy: 'Aditi Sharma',
    assignedDriverId: 'DRV-208',
    assignedDriverName: 'Balwinder Singh',
    auditLog: [],
  },
  {
    id: 'VEH-103',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'MH-04-AZ-4109',
    makeModel: 'Ashok Leyland Dost Plus (Pick-up Van)',
    type: 'Light Commercial Vehicles',
    capacityKg: 2200,
    capacityCbm: 8.5,
    chassisNumberMasked: '••••••••••7721',
    engineNumberMasked: '••••••••••8840',
    ownershipType: 'owned',
    rcStatus: 'verified',
    fitnessExpiry: '2027-07-15',
    pucExpiry: '2027-03-10',
    nationalPermitExpiry: '2028-02-28',
    motorInsuranceExpiry: '2027-06-12',
    verificationStatus: 'verified',
    verifiedAt: '2024-02-01',
    verifiedBy: 'Aditi Sharma',
    assignedDriverId: 'DRV-312',
    assignedDriverName: 'Suresh Patil',
    auditLog: [],
  },
  {
    id: 'VEH-106',
    carrierId: 'CRR-TCI-FREIGHT',
    carrierName: 'TCI Freight Logistics (3PL)',
    plateNumber: 'RJ-14-TR-5510',
    makeModel: 'BharatBenz 5528TT 40Ft Multi-Axle Trailer',
    type: 'Trailers',
    capacityKg: 38000,
    capacityCbm: 85.0,
    chassisNumberMasked: '••••••••••9021',
    engineNumberMasked: '••••••••••1149',
    ownershipType: 'owned',
    rcStatus: 'verified',
    fitnessExpiry: '2027-08-15',
    pucExpiry: '2027-04-12',
    nationalPermitExpiry: '2028-09-30',
    motorInsuranceExpiry: '2027-07-19',
    verificationStatus: 'verified',
    verifiedAt: '2024-04-05',
    verifiedBy: 'Aditi Sharma',
    assignedDriverId: 'DRV-602',
    assignedDriverName: 'Arjun Meena',
    auditLog: [],
  },
  {
    id: 'VEH-107',
    carrierId: 'CRR-TCI-FREIGHT',
    carrierName: 'TCI Freight Logistics (3PL)',
    plateNumber: 'GJ-05-RF-7721',
    makeModel: 'Mahindra Furio 14 Reefer (-20°C to +15°C)',
    type: 'Refrigerated Trucks',
    capacityKg: 8200,
    capacityCbm: 30.0,
    chassisNumberMasked: '••••••••••6618',
    engineNumberMasked: '••••••••••5520',
    ownershipType: 'owned',
    rcStatus: 'verified',
    fitnessExpiry: '2027-09-28',
    pucExpiry: '2027-05-10',
    nationalPermitExpiry: '2028-11-15',
    motorInsuranceExpiry: '2027-08-04',
    verificationStatus: 'verified',
    verifiedAt: '2024-04-08',
    verifiedBy: 'Aditi Sharma',
    assignedDriverId: 'DRV-710',
    assignedDriverName: 'Vikram Deshmukh',
    auditLog: [],
  },
  {
    id: 'VEH-108',
    carrierId: 'CRR-TCI-FREIGHT',
    carrierName: 'TCI Freight Logistics (3PL)',
    plateNumber: 'MH-12-TK-9081',
    makeModel: 'BharatBenz 2823R Liquid Cargo Tanker (18KL)',
    type: 'Tankers',
    capacityKg: 18000,
    capacityCbm: 18.0,
    chassisNumberMasked: '••••••••••3391',
    engineNumberMasked: '••••••••••2240',
    ownershipType: 'owned',
    rcStatus: 'verified',
    fitnessExpiry: '2027-08-10',
    pucExpiry: '2026-12-15', // Expiring in 15 days!
    nationalPermitExpiry: '2028-05-31',
    motorInsuranceExpiry: '2027-02-28',
    verificationStatus: 'verified',
    verifiedAt: '2024-04-10',
    verifiedBy: 'Aditi Sharma',
    assignedDriverId: 'DRV-814',
    assignedDriverName: 'Santosh Jadhav',
    auditLog: [],
  },
  {
    id: 'VEH-109',
    carrierId: 'CRR-AVR-LOGISTICS',
    carrierName: 'AVR Fast Express Freightways',
    plateNumber: 'HR-26-CV-8802',
    makeModel: 'Tata 1109 LPT Closed Container',
    type: 'Container Trucks',
    capacityKg: 7200,
    capacityCbm: 26.0,
    chassisNumberMasked: '••••••••••7741',
    engineNumberMasked: '••••••••••9041',
    ownershipType: 'owned',
    rcStatus: 'verified',
    fitnessExpiry: '2026-12-10',
    pucExpiry: '2026-11-20', // EXPIRED!
    nationalPermitExpiry: '2027-04-30',
    motorInsuranceExpiry: '2026-10-25', // EXPIRED!
    verificationStatus: 'expired',
    rejectionReason: 'Vehicle Commercial Motor Insurance policy expired on 2026-10-25. PUC expired. Blocked from assignment.',
    assignedDriverId: 'DRV-901',
    assignedDriverName: 'Rakesh Verma',
    auditLog: [
      {
        id: 'VAUD-001',
        timestamp: '2026-10-26T00:00:00Z',
        performedBy: 'Automated Compliance Monitor',
        role: 'System',
        action: 'Insurance Expiry Detected',
        previousStatus: 'verified',
        newStatus: 'expired',
        notes: 'Commercial motor insurance lapsed. Mandatory policy renewal required.',
      },
    ],
  },
  {
    id: 'VEH-110',
    carrierId: 'CRR-MARWAR-CARGO',
    carrierName: 'Marwar Heavy Haul Lines',
    plateNumber: 'RJ-14-GH-1190',
    makeModel: 'Ashok Leyland 1616 Heavy Truck',
    type: 'Heavy Trucks',
    capacityKg: 16200,
    capacityCbm: 42.0,
    chassisNumberMasked: '••••••••••1148',
    engineNumberMasked: '••••••••••6620',
    ownershipType: 'owned',
    rcStatus: 'pending',
    fitnessExpiry: '2027-04-10',
    pucExpiry: '2027-03-15',
    nationalPermitExpiry: '2028-03-31',
    motorInsuranceExpiry: '2027-06-20',
    verificationStatus: 'pending',
    assignedDriverId: 'DRV-902',
    assignedDriverName: 'Kuldeep Bishnoi',
    auditLog: [],
  },
];

// 4. Initial Compliance Documents (Compliance Vault)
export const INITIAL_COMPLIANCE_DOCS: ComplianceDocument[] = [
  {
    id: 'DOC-2026-001',
    category: 'business_registration',
    title: 'Certificate of Incorporation (CIN)',
    entityType: 'carrier',
    entityId: 'CRR-VEXIVON-ROAD',
    entityName: 'VEXIVON Express Road Fleet',
    documentNumber: 'U60200DL2019PTC348910',
    issueDate: '2019-03-15',
    uploadedAt: '2024-01-08T10:00:00Z',
    uploadedBy: 'Sunil Kumar Saxena',
    fileSize: '1.4 MB',
    fileType: 'application/pdf',
    secureFileRef: 'sec_vault_mca_coi_vexivon_2019.enc',
    status: 'verified',
    verifiedAt: '2024-01-10T10:00:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationMethod: 'gov_portal_api',
    version: 1,
    isMandatory: true,
  },
  {
    id: 'DOC-2026-002',
    category: 'business_registration',
    title: 'GSTIN Registration Certificate (Form REG-06)',
    entityType: 'carrier',
    entityId: 'CRR-VEXIVON-ROAD',
    entityName: 'VEXIVON Express Road Fleet',
    documentNumber: '07AAACV9021F1ZX',
    issueDate: '2019-04-01',
    uploadedAt: '2024-01-08T10:15:00Z',
    uploadedBy: 'Sunil Kumar Saxena',
    fileSize: '890 KB',
    fileType: 'application/pdf',
    secureFileRef: 'sec_vault_gst_reg06_vexivon.enc',
    status: 'verified',
    verifiedAt: '2024-01-10T10:30:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationMethod: 'gov_portal_api',
    version: 1,
    isMandatory: true,
  },
  {
    id: 'DOC-2026-003',
    category: 'motor_insurance',
    title: 'Commercial Motor Package Policy (RJ-14-GA-8820)',
    entityType: 'vehicle',
    entityId: 'VEH-101',
    entityName: 'RJ-14-GA-8820 (Eicher Pro 2049)',
    documentNumber: 'POL-ICICI-MOT-992410',
    issueDate: '2026-05-19',
    expiryDate: '2027-05-18',
    uploadedAt: '2026-05-20T09:00:00Z',
    uploadedBy: 'Operations Desk',
    fileSize: '2.1 MB',
    fileType: 'application/pdf',
    secureFileRef: 'sec_vault_ins_veh101_2027.enc',
    status: 'verified',
    verifiedAt: '2026-05-21T11:00:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationMethod: 'insurer_api',
    version: 1,
    isMandatory: true,
  },
  {
    id: 'DOC-2026-004',
    category: 'driving_license',
    title: 'Commercial Heavy Transport Driving License (Mukesh Yadav)',
    entityType: 'driver',
    entityId: 'DRV-104',
    entityName: 'Mukesh Yadav',
    documentNumber: 'DL-04201889201',
    issueDate: '2018-08-15',
    expiryDate: '2029-08-14',
    uploadedAt: '2024-01-12T14:00:00Z',
    uploadedBy: 'Mukesh Yadav',
    fileSize: '1.1 MB',
    fileType: 'image/jpeg',
    secureFileRef: 'sec_vault_dl_mukesh_yadav.enc',
    status: 'verified',
    verifiedAt: '2024-01-15T16:00:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationMethod: 'gov_portal_api',
    version: 1,
    isMandatory: true,
  },
  {
    id: 'DOC-2026-005',
    category: 'fitness_certificate',
    title: 'Vehicle Fitness Certificate Form 38 (RJ-14-GA-8820)',
    entityType: 'vehicle',
    entityId: 'VEH-101',
    entityName: 'RJ-14-GA-8820',
    documentNumber: 'FC-RJ14-2025-9921',
    issueDate: '2025-09-13',
    expiryDate: '2027-09-12',
    uploadedAt: '2025-09-15T11:00:00Z',
    uploadedBy: 'Fleet Desk',
    fileSize: '1.3 MB',
    fileType: 'application/pdf',
    secureFileRef: 'sec_vault_fc_veh101.enc',
    status: 'verified',
    verifiedAt: '2025-09-16T12:00:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationMethod: 'gov_portal_api',
    version: 1,
    isMandatory: true,
  },
  {
    id: 'DOC-2026-006',
    category: 'puc_certificate',
    title: 'Pollution Under Control Certificate (MH-12-TK-9081 Tanker)',
    entityType: 'vehicle',
    entityId: 'VEH-108',
    entityName: 'MH-12-TK-9081 (Tanker)',
    documentNumber: 'PUC-MH12-2026-4401',
    issueDate: '2026-06-16',
    expiryDate: '2026-12-15', // Expiring in 15 days!
    uploadedAt: '2026-06-17T10:00:00Z',
    uploadedBy: 'TCI Fleet Desk',
    fileSize: '650 KB',
    fileType: 'application/pdf',
    secureFileRef: 'sec_vault_puc_veh108.enc',
    status: 'expiring_soon',
    verifiedAt: '2026-06-18T10:00:00Z',
    verifiedBy: 'Rameshwar Dayal',
    verificationMethod: 'manual_review',
    version: 1,
    isMandatory: true,
    notes: 'Automated alert triggered: PUC expires within 15 days. Re-testing required.',
  },
  {
    id: 'DOC-2026-007',
    category: 'motor_insurance',
    title: 'Commercial Motor Package Policy (HR-26-CV-8802)',
    entityType: 'vehicle',
    entityId: 'VEH-109',
    entityName: 'HR-26-CV-8802 (AVR Logistics)',
    documentNumber: 'POL-TATA-MOT-119420',
    issueDate: '2025-10-26',
    expiryDate: '2026-10-25', // EXPIRED!
    uploadedAt: '2025-10-27T09:00:00Z',
    uploadedBy: 'Anil Verma',
    fileSize: '1.8 MB',
    fileType: 'application/pdf',
    secureFileRef: 'sec_vault_ins_veh109_expired.enc',
    status: 'expired',
    verifiedAt: '2025-10-28T10:00:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationMethod: 'insurer_api',
    version: 1,
    isMandatory: true,
    rejectionReason: 'Policy expired on 2026-10-25. Mandatory renewal certificate not submitted.',
  },
  {
    id: 'DOC-2026-008',
    category: 'business_registration',
    title: 'Partnership Deed & GST Registration (Marwar Heavy Haul)',
    entityType: 'carrier',
    entityId: 'CRR-MARWAR-CARGO',
    entityName: 'Marwar Heavy Haul Lines',
    documentNumber: '08AABFM7712C1Z4',
    issueDate: '2024-03-01',
    uploadedAt: '2026-11-10T14:35:00Z',
    uploadedBy: 'Kishan Singh Rathore',
    fileSize: '3.4 MB',
    fileType: 'application/pdf',
    secureFileRef: 'sec_vault_marwar_deed.enc',
    status: 'pending_verification',
    verificationMethod: 'manual_review',
    version: 1,
    isMandatory: true,
    notes: 'Submitted for onboarding review queue.',
  },
  {
    id: 'DOC-2026-009',
    category: 'carrier_liability',
    title: 'Carrier Legal Liability Insurance (CLL Policy ₹2.5 Cr)',
    entityType: 'carrier',
    entityId: 'CRR-VEXIVON-ROAD',
    entityName: 'VEXIVON Express Road Fleet',
    documentNumber: 'CLL-NIA-2026-88014',
    issueDate: '2026-04-01',
    expiryDate: '2027-03-31',
    uploadedAt: '2026-04-02T11:00:00Z',
    uploadedBy: 'Sunil Kumar Saxena',
    fileSize: '2.8 MB',
    fileType: 'application/pdf',
    secureFileRef: 'sec_vault_cll_vexivon_2027.enc',
    status: 'verified',
    verifiedAt: '2026-04-03T15:00:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationMethod: 'insurer_api',
    version: 1,
    isMandatory: true,
  },
];

// 5. Initial Insurance Policies
export const INITIAL_INSURANCE_POLICIES: InsurancePolicy[] = [
  {
    id: 'INS-2026-101',
    category: 'motor_third_party_comprehensive',
    insurerName: 'ICICI Lombard General Insurance Co. Ltd.',
    policyNumber: 'POL-ICICI-MOT-992410',
    entityType: 'vehicle',
    entityId: 'VEH-101',
    entityName: 'RJ-14-GA-8820 (Eicher Pro 2049)',
    coverageLimitInr: 2500000,
    deductibleInr: 5000,
    startDate: '2026-05-19',
    expiryDate: '2027-05-18',
    coverageScope: 'Comprehensive commercial vehicle motor insurance covering third-party liability and own damage.',
    exclusions: ['Overloading beyond RTO limits', 'Driver under influence', 'Unregistered drivers'],
    verificationStatus: 'verified',
    verificationSource: 'insurer_api_direct',
    verifiedAt: '2026-05-21T11:00:00Z',
    verifiedBy: 'Aditi Sharma',
    documentId: 'DOC-2026-003',
  },
  {
    id: 'INS-2026-102',
    category: 'cargo_goods_in_transit',
    insurerName: 'The New India Assurance Company Limited',
    policyNumber: 'NIA-GIT-OPEN-904128',
    entityType: 'carrier',
    entityId: 'CRR-VEXIVON-ROAD',
    entityName: 'VEXIVON Express Logistics Pvt Ltd',
    coverageLimitInr: 50000000, // ₹5 Crore Annual Open Policy
    deductibleInr: 10000,
    startDate: '2026-04-01',
    expiryDate: '2027-03-31',
    coverageScope: 'All-Risk Marine Open Cargo policy covering inter-state freight transit against fire, collision, overturn, theft and water damage.',
    exclusions: ['Inherent vice of goods', 'Improper packaging by consignor', 'Nuclear hazards'],
    verificationStatus: 'verified',
    verificationSource: 'insurer_api_direct',
    verifiedAt: '2026-04-03T14:30:00Z',
    verifiedBy: 'Aditi Sharma',
    documentId: 'DOC-2026-009',
  },
  {
    id: 'INS-2026-103',
    category: 'carrier_legal_liability',
    insurerName: 'Bajaj Allianz General Insurance Co. Ltd.',
    policyNumber: 'BAJAJ-CLL-2026-7721',
    entityType: 'carrier',
    entityId: 'CRR-TCI-FREIGHT',
    entityName: 'TCI Freight Logistics (3PL)',
    coverageLimitInr: 25000000, // ₹2.5 Crore
    deductibleInr: 15000,
    startDate: '2026-01-01',
    expiryDate: '2026-12-31', // Expiring in ~31 days
    coverageScope: 'Carrier statutory liability under Carriage by Road Act 2007 for third-party consignments.',
    exclusions: ['Unendorsed hazardous waste', 'Gross negligence'],
    verificationStatus: 'expiring_soon',
    verificationSource: 'authorized_broker',
    verifiedAt: '2026-01-05T10:00:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationNotes: 'Policy due for renewal in 31 days. Reminder dispatched to TCI corporate desk.',
  },
  {
    id: 'INS-2026-104',
    category: 'motor_third_party_comprehensive',
    insurerName: 'Tata AIG General Insurance Co. Ltd.',
    policyNumber: 'POL-TATA-MOT-119420',
    entityType: 'vehicle',
    entityId: 'VEH-109',
    entityName: 'HR-26-CV-8802 (AVR Logistics)',
    coverageLimitInr: 1500000,
    deductibleInr: 5000,
    startDate: '2025-10-26',
    expiryDate: '2026-10-25', // EXPIRED!
    coverageScope: 'Commercial vehicle policy (EXPIRED).',
    exclusions: ['Any transit operation past expiry'],
    verificationStatus: 'expired',
    verificationSource: 'insurer_api_direct',
    verifiedAt: '2025-10-28T10:00:00Z',
    verifiedBy: 'Aditi Sharma',
    verificationNotes: 'Policy expired on 2026-10-25. Verification status REVOKED.',
  },
];

// 6. Initial Shipment Protections
export const INITIAL_SHIPMENT_PROTECTIONS: ShipmentProtection[] = [
  {
    id: 'PROT-2026-8829',
    shipmentId: 'FLX-8829-JPR',
    declaredValueInr: 250000,
    cargoCategory: 'Apparel & Readymade Garments',
    tier: 'vexivon_all_risk_cargo_shield',
    tierName: 'VEXIVON All-Risk Cargo Shield (100% Invoice Value)',
    coverageAmountInr: 250000,
    protectionFeeInr: 375, // 0.15% fee
    provider: 'VEXIVON Cargo Shield in partnership with New India Assurance',
    certificateNumber: 'VCS-2026-08829-JPR',
    status: 'confirmed',
    startDate: '2026-11-12T10:00:00Z',
    endDate: '2026-11-20T23:59:59Z',
    deductibleInr: 2000,
  },
  {
    id: 'PROT-2026-4012',
    shipmentId: 'FLX-4012-MUM',
    declaredValueInr: 450000,
    cargoCategory: 'Surat Jacquard & Synthetic Textiles',
    tier: 'vexivon_all_risk_cargo_shield',
    tierName: 'VEXIVON All-Risk Cargo Shield',
    coverageAmountInr: 450000,
    protectionFeeInr: 675,
    provider: 'VEXIVON Cargo Shield in partnership with New India Assurance',
    certificateNumber: 'VCS-2026-04012-MUM',
    status: 'confirmed',
    startDate: '2026-11-15T14:00:00Z',
    endDate: '2026-11-22T23:59:59Z',
    deductibleInr: 2500,
  },
  {
    id: 'PROT-2026-3109',
    shipmentId: 'FLX-3109-BLR',
    declaredValueInr: 850000,
    cargoCategory: 'Precision Automotive Gear Assemblies',
    tier: 'high_value_express_secure',
    tierName: 'High-Value Express Secure (Escort & Tamper Seal)',
    coverageAmountInr: 850000,
    protectionFeeInr: 1700,
    provider: 'VEXIVON High-Value Protection Desk',
    certificateNumber: 'VCS-2026-03109-BLR',
    status: 'confirmed',
    startDate: '2026-11-16T08:00:00Z',
    endDate: '2026-11-23T23:59:59Z',
    deductibleInr: 5000,
  },
  {
    id: 'PROT-2026-6218',
    shipmentId: 'FLX-6218-DEL',
    declaredValueInr: 320000,
    cargoCategory: 'Consumer Electronics & Smart Displays',
    tier: 'vexivon_all_risk_cargo_shield',
    tierName: 'VEXIVON All-Risk Cargo Shield',
    coverageAmountInr: 320000,
    protectionFeeInr: 480,
    provider: 'VEXIVON Cargo Shield',
    certificateNumber: 'VCS-2026-06218-DEL',
    status: 'claim_initiated',
    startDate: '2026-11-10T10:00:00Z',
    endDate: '2026-11-25T23:59:59Z',
    deductibleInr: 2000,
    claimId: 'CLM-2026-001',
  },
];

// 7. Initial Trust Incidents
export const INITIAL_INCIDENTS: TrustIncident[] = [
  {
    id: 'INC-2026-001',
    shipmentId: 'FLX-6218-DEL',
    carrierId: 'CRR-TCI-FREIGHT',
    carrierName: 'TCI Freight Logistics (3PL)',
    vehiclePlate: 'RJ-14-TR-5510',
    driverName: 'Arjun Meena',
    type: 'cargo_damage',
    severity: 'medium',
    title: 'Rainwater seepage damage reported during highway monsoon hold',
    description: 'Consignment FLX-6218-DEL encountered heavy cloudburst near Kotputli bypass. Outer master cartons of consumer electronics experienced dampness. 2 display units flagged for inspection.',
    location: 'Kotputli Bypass, NH-48 Km 132',
    occurredAt: '2026-11-14T17:30:00Z',
    reportedBy: 'Arjun Meena (Driver) via Operations Desk',
    reportedAt: '2026-11-14T18:15:00Z',
    status: 'under_review',
    assignedInvestigator: 'Rameshwar Dayal (Trust & Safety Auditor)',
    evidenceFiles: [
      { name: 'outer_carton_damp_photo1.jpg', size: '2.4 MB', ref: 'sec_inc_001_photo1.enc' },
      { name: 'waybill_incident_report.pdf', size: '420 KB', ref: 'sec_inc_001_rep.enc' },
    ],
    investigationNotes: [
      '2026-11-14: Consignment placed in dry bay at Jaipur hub for technical survey.',
      '2026-11-15: Authorized surveyor appointed by New India Assurance to assess box dampness.',
    ],
    claimId: 'CLM-2026-001',
    timeline: [
      {
        timestamp: '2026-11-14T18:15:00Z',
        actor: 'Arjun Meena',
        action: 'Incident Reported',
        note: 'Driver initiated incident log immediately upon detecting tarp seepage.',
      },
      {
        timestamp: '2026-11-15T09:30:00Z',
        actor: 'Rameshwar Dayal',
        action: 'Assigned to Investigation',
        note: 'Surveyor inspection scheduled at Jaipur facility.',
      },
    ],
  },
  {
    id: 'INC-2026-002',
    shipmentId: 'FLX-7741-KOL',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    vehiclePlate: 'DL-01-EA-9912',
    driverName: 'Harpreet Singh',
    type: 'vehicle_breakdown',
    severity: 'low',
    title: 'Alternator belt failure on Eastern corridor, safely repaired in 2.5 hours',
    description: 'Vehicle experienced electrical alternator warning on GT Road near Kanpur. Quick response mobile van dispatched. Belt replaced without any impact on cargo integrity.',
    location: 'GT Road Km 410, Near Kanpur Siding',
    occurredAt: '2026-11-16T12:00:00Z',
    reportedBy: 'Harpreet Singh',
    reportedAt: '2026-11-16T12:10:00Z',
    status: 'resolved',
    assignedInvestigator: 'Operations Desk',
    evidenceFiles: [
      { name: 'service_invoice_kanpur.pdf', size: '310 KB', ref: 'sec_inc_002_inv.enc' },
    ],
    investigationNotes: [
      '2026-11-16: Replacement completed, odometer and seal verified intact.',
    ],
    resolutionSummary: 'Vehicle back on transit route within SLA tolerance. Seal intact, cargo unaffected.',
    timeline: [
      {
        timestamp: '2026-11-16T12:10:00Z',
        actor: 'Harpreet Singh',
        action: 'Breakdown Logged',
        note: 'Driver contacted emergency maintenance desk.',
      },
      {
        timestamp: '2026-11-16T14:40:00Z',
        actor: 'Fleet Ops',
        action: 'Incident Resolved',
        note: 'Repairs validated, vehicle resumed onward journey to Dankuni terminal.',
      },
    ],
  },
];

// 8. Initial Protection Claims
export const INITIAL_CLAIMS: ProtectionClaim[] = [
  {
    id: 'CLM-2026-001',
    claimReference: 'CLM-VCS-2026-001',
    shipmentId: 'FLX-6218-DEL',
    incidentId: 'INC-2026-001',
    claimantName: 'Modern Home Appliances Ltd',
    claimantEmail: 'logistics@modernhome.in',
    claimantPhone: '+91 98101 22840',
    carrierId: 'CRR-TCI-FREIGHT',
    carrierName: 'TCI Freight Logistics (3PL)',
    insurerName: 'The New India Assurance Company Limited',
    policyReference: 'NIA-GIT-OPEN-904128 / VCS-2026-06218-DEL',
    claimType: 'transit_damage',
    claimedAmountInr: 45000,
    approvedAmountInr: 43000,
    deductibleInr: 2000,
    submittedAt: '2026-11-15T11:00:00Z',
    status: 'under_review',
    assignedReviewer: 'Aditi Sharma (Chief Compliance Officer)',
    evidenceDocuments: [
      { title: 'Consignor Invoice & Packing Slip', docNumber: 'INV-MHA-99120', fileRef: 'sec_clm_001_inv.enc' },
      { title: 'Independent Surveyor Damage Survey', docNumber: 'SURV-JPR-2026-44', fileRef: 'sec_clm_001_surv.enc' },
      { title: 'Damage Photos & Box Inspection Sheet', docNumber: 'INSP-2026-11', fileRef: 'sec_clm_001_photos.enc' },
    ],
    timeline: [
      {
        timestamp: '2026-11-15T11:00:00Z',
        actor: 'Modern Home Appliances',
        action: 'Claim Submitted Online',
        note: 'Customer filed transit damage claim through VEXIVON Shipper Portal.',
      },
      {
        timestamp: '2026-11-15T14:00:00Z',
        actor: 'Aditi Sharma',
        action: 'Reviewer Assigned & Dossier Forwarded to Insurer',
        note: 'Surveyor report submitted to New India Assurance under open transit policy.',
      },
    ],
  },
];

// Helper to safely get localStorage data
function getStored<T>(key: string, initialData: T): T {
  if (typeof window === 'undefined') return initialData;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(initialData));
      return initialData;
    }
    return JSON.parse(raw) as T;
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return initialData;
  }
}

function saveStored<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('freightline_storage_update'));
    window.dispatchEvent(new Event('storage'));
  } catch (e) {
    console.error(`Error writing ${key} to storage:`, e);
  }
}

// CARRIERS API
export const getCarriers = (): Carrier[] => getStored<Carrier[]>(CARRIERS_KEY, INITIAL_CARRIERS);

export const getCarrierById = (id: string): Carrier | undefined => {
  return getCarriers().find((c) => c.id === id || c.name.toLowerCase() === id.toLowerCase());
};

export const saveCarrier = (carrier: Carrier): void => {
  const current = getCarriers();
  const index = current.findIndex((c) => c.id === carrier.id);
  if (index >= 0) {
    current[index] = carrier;
  } else {
    current.unshift(carrier);
  }
  saveStored(CARRIERS_KEY, current);
};

export const updateCarrierStatus = (
  carrierId: string,
  status: CarrierVerificationStatus,
  reason?: string,
  reviewer: string = 'Aditi Sharma'
): Carrier | undefined => {
  const current = getCarriers();
  const carrier = current.find((c) => c.id === carrierId);
  if (!carrier) return undefined;

  const previousStatus = carrier.verificationStatus;
  carrier.verificationStatus = status;
  carrier.statusReason = reason;
  if (status === 'verified') {
    carrier.verificationDate = new Date().toISOString().split('T')[0];
    carrier.verifiedBy = reviewer;
    carrier.suspensionReason = undefined;
    carrier.suspendedAt = undefined;
  } else if (status === 'suspended') {
    carrier.suspendedAt = new Date().toISOString();
    carrier.suspensionReason = reason;
  } else if (status === 'rejected') {
    carrier.rejectionReason = reason;
  }

  const auditEntry: VerificationAuditEntry = {
    id: `AUD-${Date.now()}`,
    timestamp: new Date().toISOString(),
    performedBy: reviewer,
    role: 'Trust & Safety Administrator',
    action: `Carrier status changed from ${previousStatus} to ${status}`,
    previousStatus,
    newStatus: status,
    reason,
  };
  carrier.auditLog = [auditEntry, ...(carrier.auditLog || [])];

  saveStored(CARRIERS_KEY, current);
  return carrier;
};

// DRIVERS API
export const getVerifiedDrivers = (): VerifiedDriver[] => getStored<VerifiedDriver[]>(DRIVERS_KEY, INITIAL_VERIFIED_DRIVERS);

export const getVerifiedDriverById = (id: string): VerifiedDriver | undefined => {
  return getVerifiedDrivers().find((d) => d.id === id || d.drivingLicenseNumber === id);
};

export const saveVerifiedDriver = (driver: VerifiedDriver): void => {
  const current = getVerifiedDrivers();
  const index = current.findIndex((d) => d.id === driver.id);
  if (index >= 0) {
    current[index] = driver;
  } else {
    current.unshift(driver);
  }
  saveStored(DRIVERS_KEY, current);
};

export const updateDriverStatus = (
  driverId: string,
  status: DriverVerificationStatus,
  reason?: string,
  reviewer: string = 'Aditi Sharma'
): VerifiedDriver | undefined => {
  const current = getVerifiedDrivers();
  const driver = current.find((d) => d.id === driverId);
  if (!driver) return undefined;

  const previousStatus = driver.verificationStatus;
  driver.verificationStatus = status;
  if (status === 'verified') {
    driver.verifiedAt = new Date().toISOString().split('T')[0];
    driver.verifiedBy = reviewer;
    driver.suspensionReason = undefined;
  } else if (status === 'suspended') {
    driver.suspensionReason = reason;
  } else if (status === 'rejected') {
    driver.rejectionReason = reason;
  }

  const auditEntry: VerificationAuditEntry = {
    id: `DAUD-${Date.now()}`,
    timestamp: new Date().toISOString(),
    performedBy: reviewer,
    role: 'Trust & Safety Administrator',
    action: `Driver status changed from ${previousStatus} to ${status}`,
    previousStatus,
    newStatus: status,
    reason,
  };
  driver.auditLog = [auditEntry, ...(driver.auditLog || [])];

  saveStored(DRIVERS_KEY, current);
  return driver;
};

// VEHICLES API
export const getVerifiedVehicles = (): VerifiedVehicle[] => getStored<VerifiedVehicle[]>(VEHICLES_KEY, INITIAL_VERIFIED_VEHICLES);

export const getVerifiedVehicleByPlate = (plate: string): VerifiedVehicle | undefined => {
  const normalized = plate.toUpperCase().replace(/\s+/g, '');
  return getVerifiedVehicles().find(
    (v) => v.plateNumber.toUpperCase().replace(/\s+/g, '') === normalized || v.id === plate
  );
};

export const saveVerifiedVehicle = (vehicle: VerifiedVehicle): void => {
  const current = getVerifiedVehicles();
  const index = current.findIndex((v) => v.id === vehicle.id || v.plateNumber === vehicle.plateNumber);
  if (index >= 0) {
    current[index] = vehicle;
  } else {
    current.unshift(vehicle);
  }
  saveStored(VEHICLES_KEY, current);
};

export const updateVehicleStatus = (
  vehicleIdOrPlate: string,
  status: VehicleVerificationStatus,
  reason?: string,
  reviewer: string = 'Aditi Sharma'
): VerifiedVehicle | undefined => {
  const current = getVerifiedVehicles();
  const vehicle = current.find((v) => v.id === vehicleIdOrPlate || v.plateNumber === vehicleIdOrPlate);
  if (!vehicle) return undefined;

  const previousStatus = vehicle.verificationStatus;
  vehicle.verificationStatus = status;
  if (status === 'verified') {
    vehicle.verifiedAt = new Date().toISOString().split('T')[0];
    vehicle.verifiedBy = reviewer;
  } else if (status === 'rejected') {
    vehicle.rejectionReason = reason;
  }

  const auditEntry: VerificationAuditEntry = {
    id: `VAUD-${Date.now()}`,
    timestamp: new Date().toISOString(),
    performedBy: reviewer,
    role: 'Trust & Safety Administrator',
    action: `Vehicle status changed from ${previousStatus} to ${status}`,
    previousStatus,
    newStatus: status,
    reason,
  };
  vehicle.auditLog = [auditEntry, ...(vehicle.auditLog || [])];

  saveStored(VEHICLES_KEY, current);
  return vehicle;
};

// COMPLIANCE DOCUMENTS API (VAULT)
export const getComplianceDocuments = (): ComplianceDocument[] => getStored<ComplianceDocument[]>(DOCUMENTS_KEY, INITIAL_COMPLIANCE_DOCS);

export const getComplianceDocumentsForEntity = (entityId: string): ComplianceDocument[] => {
  return getComplianceDocuments().filter((d) => d.entityId === entityId);
};

export const saveComplianceDocument = (doc: ComplianceDocument): void => {
  const current = getComplianceDocuments();
  const index = current.findIndex((d) => d.id === doc.id);
  if (index >= 0) {
    current[index] = doc;
  } else {
    current.unshift(doc);
  }
  saveStored(DOCUMENTS_KEY, current);
};

export const updateDocumentStatus = (
  docId: string,
  status: DocumentStatus,
  rejectionReason?: string,
  reviewer: string = 'Aditi Sharma'
): ComplianceDocument | undefined => {
  const current = getComplianceDocuments();
  const doc = current.find((d) => d.id === docId);
  if (!doc) return undefined;

  doc.status = status;
  if (status === 'verified') {
    doc.verifiedAt = new Date().toISOString();
    doc.verifiedBy = reviewer;
    doc.rejectionReason = undefined;
  } else if (status === 'rejected') {
    doc.rejectionReason = rejectionReason;
  }
  saveStored(DOCUMENTS_KEY, current);
  return doc;
};

// INSURANCE POLICIES API
export const getInsurancePolicies = (): InsurancePolicy[] => getStored<InsurancePolicy[]>(INSURANCE_KEY, INITIAL_INSURANCE_POLICIES);

export const getInsurancePoliciesForEntity = (entityId: string): InsurancePolicy[] => {
  return getInsurancePolicies().filter((p) => p.entityId === entityId);
};

export const saveInsurancePolicy = (policy: InsurancePolicy): void => {
  const current = getInsurancePolicies();
  const index = current.findIndex((p) => p.id === policy.id);
  if (index >= 0) {
    current[index] = policy;
  } else {
    current.unshift(policy);
  }
  saveStored(INSURANCE_KEY, current);
};

export const updateInsuranceStatus = (
  policyId: string,
  status: InsuranceVerificationStatus,
  notes?: string,
  reviewer: string = 'Aditi Sharma'
): InsurancePolicy | undefined => {
  const current = getInsurancePolicies();
  const policy = current.find((p) => p.id === policyId);
  if (!policy) return undefined;

  policy.verificationStatus = status;
  if (status === 'verified') {
    policy.verifiedAt = new Date().toISOString();
    policy.verifiedBy = reviewer;
  }
  if (notes) policy.verificationNotes = notes;
  saveStored(INSURANCE_KEY, current);
  return policy;
};

// SHIPMENT PROTECTION API
export const getShipmentProtections = (): ShipmentProtection[] => getStored<ShipmentProtection[]>(PROTECTION_KEY, INITIAL_SHIPMENT_PROTECTIONS);

export const getProtectionForShipment = (shipmentId: string): ShipmentProtection | undefined => {
  return getShipmentProtections().find((p) => p.shipmentId.toUpperCase() === shipmentId.toUpperCase());
};

export const saveShipmentProtection = (protection: ShipmentProtection): void => {
  const current = getShipmentProtections();
  const index = current.findIndex((p) => p.id === protection.id || p.shipmentId === protection.shipmentId);
  if (index >= 0) {
    current[index] = protection;
  } else {
    current.unshift(protection);
  }
  saveStored(PROTECTION_KEY, current);
};

// INCIDENTS API
export const getTrustIncidents = (): TrustIncident[] => getStored<TrustIncident[]>(INCIDENTS_KEY, INITIAL_INCIDENTS);

export const getIncidentsForCarrier = (carrierId: string): TrustIncident[] => {
  return getTrustIncidents().filter((i) => i.carrierId === carrierId);
};

export const saveTrustIncident = (incident: TrustIncident): void => {
  const current = getTrustIncidents();
  const index = current.findIndex((i) => i.id === incident.id);
  if (index >= 0) {
    current[index] = incident;
  } else {
    current.unshift(incident);
  }
  saveStored(INCIDENTS_KEY, current);
};

export const updateIncidentStatus = (
  incidentId: string,
  status: IncidentStatus,
  resolutionSummary?: string,
  reviewer: string = 'Aditi Sharma'
): TrustIncident | undefined => {
  const current = getTrustIncidents();
  const incident = current.find((i) => i.id === incidentId);
  if (!incident) return undefined;

  incident.status = status;
  if (resolutionSummary) incident.resolutionSummary = resolutionSummary;
  incident.timeline = [
    {
      timestamp: new Date().toISOString(),
      actor: reviewer,
      action: `Status changed to ${status}`,
      note: resolutionSummary || `Status marked as ${status}`,
    },
    ...(incident.timeline || []),
  ];

  saveStored(INCIDENTS_KEY, current);
  return incident;
};

// CLAIMS API
export const getProtectionClaims = (): ProtectionClaim[] => getStored<ProtectionClaim[]>(CLAIMS_KEY, INITIAL_CLAIMS);

export const getClaimsForShipment = (shipmentId: string): ProtectionClaim[] => {
  return getProtectionClaims().filter((c) => c.shipmentId.toUpperCase() === shipmentId.toUpperCase());
};

export const saveProtectionClaim = (claim: ProtectionClaim): void => {
  const current = getProtectionClaims();
  const index = current.findIndex((c) => c.id === claim.id);
  if (index >= 0) {
    current[index] = claim;
  } else {
    current.unshift(claim);
  }
  saveStored(CLAIMS_KEY, current);
};

export const updateClaimStatus = (
  claimId: string,
  status: ClaimStatus,
  approvedAmount?: number,
  settlementRef?: string,
  reviewer: string = 'Aditi Sharma'
): ProtectionClaim | undefined => {
  const current = getProtectionClaims();
  const claim = current.find((c) => c.id === claimId);
  if (!claim) return undefined;

  claim.status = status;
  if (approvedAmount !== undefined) claim.approvedAmountInr = approvedAmount;
  if (settlementRef) {
    claim.settlementReference = settlementRef;
    claim.resolutionDate = new Date().toISOString().split('T')[0];
  }

  claim.timeline = [
    {
      timestamp: new Date().toISOString(),
      actor: reviewer,
      action: `Claim status updated to ${status}`,
      note: settlementRef ? `Settled via reference: ${settlementRef}` : `Status updated to ${status}`,
    },
    ...(claim.timeline || []),
  ];

  saveStored(CLAIMS_KEY, current);
  return claim;
};

// COMPLIANCE EXPIRY & AUTOMATED MONITORING
export const getComplianceExpiryAlerts = (): TrustExpiryAlert[] => {
  const alerts: TrustExpiryAlert[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check Documents
  const docs = getComplianceDocuments();
  for (const doc of docs) {
    if (!doc.expiryDate) continue;
    const expDate = new Date(doc.expiryDate);
    const diffTime = expDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 30) {
      let alertLevel: TrustExpiryAlert['alertLevel'] = '30_days';
      if (daysRemaining <= 0) alertLevel = 'expired';
      else if (daysRemaining <= 3) alertLevel = '3_days';
      else if (daysRemaining <= 7) alertLevel = '7_days';
      else if (daysRemaining <= 15) alertLevel = '15_days';

      alerts.push({
        id: `ALT-DOC-${doc.id}`,
        entityType: 'document',
        entityId: doc.entityId,
        entityName: doc.entityName,
        documentTitle: doc.title,
        expiryDate: doc.expiryDate,
        daysRemaining,
        alertLevel,
        isAcknowledged: false,
        blocksAssignment: daysRemaining <= 0 && doc.isMandatory,
      });
    }
  }

  // Check Insurance Policies
  const policies = getInsurancePolicies();
  for (const pol of policies) {
    const expDate = new Date(pol.expiryDate);
    const diffTime = expDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 30) {
      let alertLevel: TrustExpiryAlert['alertLevel'] = '30_days';
      if (daysRemaining <= 0) alertLevel = 'expired';
      else if (daysRemaining <= 3) alertLevel = '3_days';
      else if (daysRemaining <= 7) alertLevel = '7_days';
      else if (daysRemaining <= 15) alertLevel = '15_days';

      alerts.push({
        id: `ALT-INS-${pol.id}`,
        entityType: 'insurance',
        entityId: pol.entityId,
        entityName: pol.entityName,
        documentTitle: `${pol.insurerName} Policy (${pol.policyNumber})`,
        expiryDate: pol.expiryDate,
        daysRemaining,
        alertLevel,
        isAcknowledged: false,
        blocksAssignment: daysRemaining <= 0,
      });
    }
  }

  // Check Drivers Licenses
  const drivers = getVerifiedDrivers();
  for (const d of drivers) {
    const expDate = new Date(d.licenseValidity);
    const diffTime = expDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 30) {
      let alertLevel: TrustExpiryAlert['alertLevel'] = '30_days';
      if (daysRemaining <= 0) alertLevel = 'expired';
      else if (daysRemaining <= 3) alertLevel = '3_days';
      else if (daysRemaining <= 7) alertLevel = '7_days';
      else if (daysRemaining <= 15) alertLevel = '15_days';

      alerts.push({
        id: `ALT-DRV-${d.id}`,
        entityType: 'driver',
        entityId: d.id,
        entityName: d.fullName,
        documentTitle: `Commercial Driving License (${d.drivingLicenseNumber})`,
        expiryDate: d.licenseValidity,
        daysRemaining,
        alertLevel,
        isAcknowledged: false,
        blocksAssignment: daysRemaining <= 0,
      });
    }
  }

  return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
};

// DASHBOARD STATISTICS
export interface TrustDashboardStats {
  totalCarriers: number;
  verifiedCarriers: number;
  pendingCarriers: number;
  conditionalCarriers: number;
  suspendedCarriers: number;
  rejectedCarriers: number;
  totalVehicles: number;
  verifiedVehicles: number;
  unverifiedVehicles: number;
  totalDrivers: number;
  verifiedDrivers: number;
  pendingDrivers: number;
  documentsExpiringSoon: number;
  documentsExpired: number;
  insuranceExpiringSoon: number;
  insuranceExpired: number;
  pendingInsuranceVerification: number;
  freightBlockedDueToCompliance: number;
  activeIncidents: number;
  activeClaims: number;
  protectionEnrollmentRate: number; // percentage
}

export const getTrustDashboardStats = (): TrustDashboardStats => {
  const carriers = getCarriers();
  const drivers = getVerifiedDrivers();
  const vehicles = getVerifiedVehicles();
  const docs = getComplianceDocuments();
  const policies = getInsurancePolicies();
  const incidents = getTrustIncidents();
  const claims = getProtectionClaims();
  const alerts = getComplianceExpiryAlerts();

  const totalCarriers = carriers.length;
  const verifiedCarriers = carriers.filter((c) => c.verificationStatus === 'verified').length;
  const pendingCarriers = carriers.filter((c) => c.verificationStatus === 'pending').length;
  const conditionalCarriers = carriers.filter((c) => c.verificationStatus === 'conditional_approval').length;
  const suspendedCarriers = carriers.filter((c) => c.verificationStatus === 'suspended').length;
  const rejectedCarriers = carriers.filter((c) => c.verificationStatus === 'rejected').length;

  const totalVehicles = vehicles.length;
  const verifiedVehicles = vehicles.filter((v) => v.verificationStatus === 'verified').length;
  const unverifiedVehicles = vehicles.filter((v) => v.verificationStatus !== 'verified').length;

  const totalDrivers = drivers.length;
  const verifiedDrivers = drivers.filter((d) => d.verificationStatus === 'verified').length;
  const pendingDrivers = drivers.filter((d) => d.verificationStatus === 'pending' || d.verificationStatus === 'additional_review').length;

  const documentsExpiringSoon = docs.filter((d) => d.status === 'expiring_soon').length;
  const documentsExpired = docs.filter((d) => d.status === 'expired').length;

  const insuranceExpiringSoon = policies.filter((p) => p.verificationStatus === 'expiring_soon').length;
  const insuranceExpired = policies.filter((p) => p.verificationStatus === 'expired').length;
  const pendingInsuranceVerification = policies.filter((p) => p.verificationStatus === 'pending' || p.verificationStatus === 'under_review').length;

  // Carriers/vehicles currently blocked
  const freightBlockedDueToCompliance = suspendedCarriers + unverifiedVehicles + (alerts.filter(a => a.blocksAssignment).length > 0 ? 1 : 0);

  const activeIncidents = incidents.filter((i) => i.status !== 'resolved' && i.status !== 'closed').length;
  const activeClaims = claims.filter((c) => c.status !== 'settled' && c.status !== 'closed' && c.status !== 'rejected').length;

  return {
    totalCarriers,
    verifiedCarriers,
    pendingCarriers,
    conditionalCarriers,
    suspendedCarriers,
    rejectedCarriers,
    totalVehicles,
    verifiedVehicles,
    unverifiedVehicles,
    totalDrivers,
    verifiedDrivers,
    pendingDrivers,
    documentsExpiringSoon,
    documentsExpired,
    insuranceExpiringSoon,
    insuranceExpired,
    pendingInsuranceVerification,
    freightBlockedDueToCompliance,
    activeIncidents,
    activeClaims,
    protectionEnrollmentRate: 88, // 88% of eligible high-value shipments covered
  };
};
