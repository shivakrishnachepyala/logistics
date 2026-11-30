// VEXIVON FLEET, DRIVER, VEHICLE, INSURANCE & COMPLIANCE DATA STORE
// Authoritative reactive state store for Fleet & Driver Management

import type {
  FleetVehicle,
  FleetDriverFull,
  FleetInsurancePolicy,
  FleetDocument,
  FleetNotificationItem,
  FleetDashboardOverviewStats,
  VehicleVerificationStatus,
  VehicleAvailability,
  DriverVerificationStatus,
  DriverAvailability,
  InsuranceVerificationStatus,
  DocumentVerificationStatus,
} from '../types/fleet';
import type { VerificationAuditEntry } from '../types/trust';

// Storage Keys
const FLEET_VEHICLES_KEY = 'vexivon_fleet_vehicles_v2';
const FLEET_DRIVERS_KEY = 'vexivon_fleet_drivers_v2';
const FLEET_INSURANCE_KEY = 'vexivon_fleet_insurance_v2';
const FLEET_DOCUMENTS_KEY = 'vexivon_fleet_documents_v2';
const FLEET_NOTIFICATIONS_KEY = 'vexivon_fleet_notifications_v2';

function getStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('vexivon_fleet_storage_update'));
    window.dispatchEvent(new Event('freightline_storage_update'));
    window.dispatchEvent(new Event('storage'));
  } catch (e) {
    console.error(`Failed to persist ${key}:`, e);
  }
}

// -------------------------------------------------------------
// SEED DATA: VEHICLES
// -------------------------------------------------------------
export const INITIAL_FLEET_VEHICLES: FleetVehicle[] = [
  {
    id: 'VEH-101',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'RJ-14-GA-8820',
    category: 'Medium Commercial Vehicle (MCV)',
    type: 'Heavy Trucks',
    make: 'Eicher Motors',
    model: 'Pro 2049 E-Star HD',
    manufacturingYear: 2023,
    capacityKg: 10000,
    capacityCbm: 32,
    dimensions: { lengthMeters: 5.8, widthMeters: 2.2, heightMeters: 2.4 },
    axleCount: 2,
    fuelType: 'Diesel',
    ownershipType: 'owned',
    ownerDetails: {
      name: 'VEXIVON Express Logistics Pvt Ltd',
      contactPhone: '+91 1800-266-8829',
      panNumber: 'AAACV9021F',
      address: 'Plot 44-48, Okhla Industrial Area Phase 1, New Delhi 110020',
    },
    chassisNumberMasked: '••••••••••4812',
    engineNumberMasked: '••••••••••9021',
    rcNumber: 'RC-RJ14-2023-8820',
    rcIssueDate: '2023-04-12',
    rcExpiry: '2038-04-11',
    fitnessCertNumber: 'FIT-RJ14-2025-901',
    fitnessExpiry: '2027-04-11',
    permitNumber: 'NP-ALL-INDIA-2024-8890',
    permitType: 'National Permit (All India)',
    permitExpiry: '2028-06-30',
    pucCertNumber: 'PUC-DEL-2026-90412',
    pucExpiry: '2027-02-28',
    motorInsurancePolicyNumber: 'NIA-MOT-PKG-882019',
    motorInsuranceProvider: 'The New India Assurance Company Ltd.',
    motorInsuranceExpiry: '2027-05-30',
    verificationStatus: 'verified',
    availability: 'available',
    currentLocation: 'Delhi Central Hub (DEL)',
    odometerKm: 42180,
    fuelLevelPercent: 88,
    lastServiceDate: '2026-10-15',
    nextServiceDue: '2026-12-31',
    assignedDriverId: 'DRV-101',
    assignedDriverName: 'Mukesh Yadav',
    verifiedAt: '2026-04-14T10:00:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    notes: 'Dual telematics tracker installed, Fastag enabled, speed governor calibrated at 80 km/h.',
    assignmentHistory: [
      {
        id: 'ASN-2026-01',
        shipmentId: 'FLX-8829-JPR',
        consignor: 'Sharma Textiles',
        consignee: 'Rajasthan Retail Emporium',
        origin: 'Delhi Central Hub (DEL)',
        destination: 'Jaipur Distribution Hub (JPR)',
        assignedAt: '2026-10-19 14:00',
        completedAt: '2026-10-20 18:30',
        cargoWeightKg: 8500,
        assignedDriverName: 'Mukesh Yadav',
        status: 'completed',
      },
    ],
    incidentHistory: [],
    auditLog: [
      {
        id: 'AUD-VEH-01',
        timestamp: '2026-04-14T10:00:00Z',
        performedBy: 'Operations Auditor',
        role: 'Compliance Reviewer',
        action: 'VERIFIED',
        newStatus: 'verified',
        notes: 'Statutory documents verified via Parivahan Vahan API.',
      },
    ],
  },
  {
    id: 'VEH-102',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'MH-04-KF-7712',
    category: 'Heavy Commercial Vehicle (HCV)',
    type: 'Container Trucks',
    make: 'Tata Motors',
    model: 'Signa 4825.TK Multi-Axle',
    manufacturingYear: 2022,
    capacityKg: 35000,
    capacityCbm: 75,
    dimensions: { lengthMeters: 12.2, widthMeters: 2.5, heightMeters: 3.2 },
    axleCount: 5,
    fuelType: 'Diesel',
    ownershipType: 'owned',
    ownerDetails: {
      name: 'VEXIVON Express Logistics Pvt Ltd',
      contactPhone: '+91 1800-266-8829',
      panNumber: 'AAACV9021F',
      address: 'Plot 44-48, Okhla Industrial Area Phase 1, New Delhi 110020',
    },
    chassisNumberMasked: '••••••••••6619',
    engineNumberMasked: '••••••••••1142',
    rcNumber: 'RC-MH04-2022-7712',
    rcIssueDate: '2022-08-20',
    rcExpiry: '2037-08-19',
    fitnessCertNumber: 'FIT-MH04-2025-442',
    fitnessExpiry: '2027-08-15',
    permitNumber: 'NP-ALL-INDIA-2024-1102',
    permitType: 'National Permit (All India)',
    permitExpiry: '2028-09-30',
    pucCertNumber: 'PUC-MH04-2026-551',
    pucExpiry: '2027-03-31',
    motorInsurancePolicyNumber: 'ICICI-MOT-COMM-9941',
    motorInsuranceProvider: 'ICICI Lombard General Insurance Co.',
    motorInsuranceExpiry: '2027-08-30',
    verificationStatus: 'verified',
    availability: 'in_transit',
    currentLocation: 'En-route Surat (NH-48 Corridor)',
    odometerKm: 89420,
    fuelLevelPercent: 62,
    lastServiceDate: '2026-09-20',
    nextServiceDue: '2026-12-15',
    assignedDriverId: 'DRV-102',
    assignedDriverName: 'Balwinder Singh',
    currentShipmentId: 'FLX-2041-BOM',
    verifiedAt: '2026-05-10T11:00:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    notes: 'Heavy multi-axle freight unit dedicated to Delhi-Mumbai Golden Quadrilateral express corridor.',
    assignmentHistory: [
      {
        id: 'ASN-2026-02',
        shipmentId: 'FLX-2041-BOM',
        consignor: 'Apex Heavy Machinery',
        consignee: 'Nhava Sheva Freight Depots',
        origin: 'Delhi Central Hub (DEL)',
        destination: 'Mumbai Coastal Super Hub (BOM)',
        assignedAt: '2026-10-21 08:00',
        cargoWeightKg: 28000,
        assignedDriverName: 'Balwinder Singh',
        status: 'active',
      },
    ],
    incidentHistory: [],
    auditLog: [
      {
        id: 'AUD-VEH-02',
        timestamp: '2026-05-10T11:00:00Z',
        performedBy: 'Compliance Desk',
        role: 'Verifier',
        action: 'VERIFIED',
        newStatus: 'verified',
      },
    ],
  },
  {
    id: 'VEH-103',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'GJ-06-AX-4419',
    category: 'Heavy Commercial Vehicle (HCV)',
    type: 'Heavy Trucks',
    make: 'Ashok Leyland',
    model: '4220 HG Heavy Haulage',
    manufacturingYear: 2023,
    capacityKg: 28000,
    capacityCbm: 58,
    dimensions: { lengthMeters: 10.5, widthMeters: 2.4, heightMeters: 2.8 },
    axleCount: 4,
    fuelType: 'Diesel',
    ownershipType: 'owned',
    ownerDetails: {
      name: 'VEXIVON Express Logistics Pvt Ltd',
      contactPhone: '+91 1800-266-8829',
    },
    chassisNumberMasked: '••••••••••8831',
    engineNumberMasked: '••••••••••4420',
    rcNumber: 'RC-GJ06-2023-4419',
    rcIssueDate: '2023-01-15',
    rcExpiry: '2038-01-14',
    fitnessCertNumber: 'FIT-GJ06-2025-110',
    fitnessExpiry: '2027-01-14',
    permitNumber: 'NP-ALL-INDIA-2024-3321',
    permitType: 'National Permit (All India)',
    permitExpiry: '2028-11-30',
    pucCertNumber: 'PUC-GJ06-2026-881',
    pucExpiry: '2027-04-15',
    motorInsurancePolicyNumber: 'HDFC-MOT-COMM-2201',
    motorInsuranceProvider: 'HDFC ERGO General Insurance Co.',
    motorInsuranceExpiry: '2027-07-20',
    verificationStatus: 'verified',
    availability: 'available',
    currentLocation: 'Surat Express Hub (ST)',
    odometerKm: 51200,
    fuelLevelPercent: 92,
    lastServiceDate: '2026-10-01',
    nextServiceDue: '2027-01-10',
    assignedDriverId: 'DRV-103',
    assignedDriverName: 'Suresh Patil',
    verifiedAt: '2026-06-01T09:30:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    notes: 'Equipped with reinforced side-wall panels for textile roll and industrial metal carriage.',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [],
  },
  {
    id: 'VEH-104',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'DL-1M-AA-9041',
    category: 'Refrigerated Container',
    type: 'Refrigerated Trucks',
    make: 'BharatBenz',
    model: '2823C Reefer Express',
    manufacturingYear: 2021,
    capacityKg: 16000,
    capacityCbm: 42,
    dimensions: { lengthMeters: 8.5, widthMeters: 2.3, heightMeters: 2.6 },
    axleCount: 3,
    fuelType: 'Diesel',
    ownershipType: 'leased',
    ownerDetails: {
      name: 'TransCold Logistics Leasing Ltd',
      contactPhone: '+91 98110 44299',
    },
    chassisNumberMasked: '••••••••••9041',
    engineNumberMasked: '••••••••••2823',
    rcNumber: 'RC-DL1M-2021-9041',
    rcIssueDate: '2021-11-10',
    rcExpiry: '2036-11-09',
    fitnessCertNumber: 'FIT-DL1M-2025-904',
    fitnessExpiry: '2027-03-20',
    permitNumber: 'NP-ALL-INDIA-2023-9041',
    permitType: 'National Permit (All India)',
    permitExpiry: '2026-12-05', // Expiring in 5 days! Demo warning
    pucCertNumber: 'PUC-DL1M-2026-101',
    pucExpiry: '2027-01-10',
    motorInsurancePolicyNumber: 'NIA-MOT-REEF-9041',
    motorInsuranceProvider: 'The New India Assurance Company Ltd.',
    motorInsuranceExpiry: '2026-12-14', // Expiring in 14 days!
    verificationStatus: 'conditional',
    availability: 'available',
    currentLocation: 'Delhi Central Hub (DEL)',
    odometerKm: 98400,
    fuelLevelPercent: 74,
    lastServiceDate: '2026-09-12',
    nextServiceDue: '2026-12-01',
    assignedDriverId: 'DRV-104',
    assignedDriverName: 'Ranganathan P',
    conditionalNotes: 'National permit and insurance renewal in progress; authorized for NCR regional lanes only.',
    verifiedAt: '2026-06-15T14:00:00Z',
    verifiedBy: 'Senior Safety Inspector',
    notes: 'Carrier Transicold refrigeration unit (-25°C to +15°C) with continuous IoT telemetry probe.',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [
      {
        id: 'AUD-VEH-04',
        timestamp: '2026-11-15T10:00:00Z',
        performedBy: 'Fleet Inspector',
        role: 'Supervisor',
        action: 'CONDITIONAL_APPROVAL',
        newStatus: 'conditional',
        notes: 'Conditional operation granted pending permit renewal receipt.',
      },
    ],
  },
  {
    id: 'VEH-105',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'KA-01-MJ-5520',
    category: 'Multi-Axle Trailer',
    type: 'Trailers',
    make: 'Tata Motors',
    model: 'Prima 5530.S Articulated Tractor',
    manufacturingYear: 2023,
    capacityKg: 40000,
    capacityCbm: 85,
    dimensions: { lengthMeters: 14.5, widthMeters: 2.6, heightMeters: 3.5 },
    axleCount: 6,
    fuelType: 'Diesel',
    ownershipType: 'owned',
    ownerDetails: {
      name: 'VEXIVON Express Logistics Pvt Ltd',
      contactPhone: '+91 1800-266-8829',
    },
    chassisNumberMasked: '••••••••••5520',
    engineNumberMasked: '••••••••••5530',
    rcNumber: 'RC-KA01-2023-5520',
    rcIssueDate: '2023-05-18',
    rcExpiry: '2038-05-17',
    fitnessCertNumber: 'FIT-KA01-2025-552',
    fitnessExpiry: '2027-05-17',
    permitNumber: 'NP-ALL-INDIA-2024-5520',
    permitType: 'National Permit (All India)',
    permitExpiry: '2028-10-31',
    pucCertNumber: 'PUC-KA01-2026-302',
    pucExpiry: '2027-06-30',
    motorInsurancePolicyNumber: 'TATA-MOT-PRIMA-5520',
    motorInsuranceProvider: 'Tata AIG General Insurance Co.',
    motorInsuranceExpiry: '2027-09-15',
    verificationStatus: 'verified',
    availability: 'available',
    currentLocation: 'Bengaluru Tech Corridor Hub (BLR)',
    odometerKm: 34500,
    fuelLevelPercent: 90,
    lastServiceDate: '2026-10-10',
    nextServiceDue: '2027-01-15',
    assignedDriverId: 'DRV-105',
    assignedDriverName: 'Gurmeet Sandhu',
    verifiedAt: '2026-07-01T12:00:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    notes: 'Heavy industrial 40ft container chassis suited for machinery, steel coils, and electronics export freight.',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [],
  },
  {
    id: 'VEH-106',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'HR-55-AN-1290',
    category: 'Heavy Commercial Vehicle (HCV)',
    type: 'Heavy Trucks',
    make: 'Mahindra & Mahindra',
    model: 'Blazo X 28 Heavy Mover',
    manufacturingYear: 2022,
    capacityKg: 20000,
    capacityCbm: 45,
    dimensions: { lengthMeters: 9.2, widthMeters: 2.4, heightMeters: 2.7 },
    axleCount: 3,
    fuelType: 'Diesel',
    ownershipType: 'owned',
    ownerDetails: {
      name: 'VEXIVON Express Logistics Pvt Ltd',
      contactPhone: '+91 1800-266-8829',
    },
    chassisNumberMasked: '••••••••••1290',
    engineNumberMasked: '••••••••••0028',
    rcNumber: 'RC-HR55-2022-1290',
    rcIssueDate: '2022-03-10',
    rcExpiry: '2037-03-09',
    fitnessCertNumber: 'FIT-HR55-2025-129',
    fitnessExpiry: '2027-03-09',
    permitNumber: 'NP-ALL-INDIA-2024-1290',
    permitType: 'National Permit (All India)',
    permitExpiry: '2028-05-30',
    pucCertNumber: 'PUC-HR55-2026-129',
    pucExpiry: '2027-04-30',
    motorInsurancePolicyNumber: 'SBI-MOT-COMM-1290',
    motorInsuranceProvider: 'SBI General Insurance Co.',
    motorInsuranceExpiry: '2027-06-25',
    verificationStatus: 'verified',
    availability: 'maintenance',
    currentLocation: 'Gurugram Authorized Fleet Depot',
    odometerKm: 76800,
    fuelLevelPercent: 35,
    lastServiceDate: '2026-11-25',
    nextServiceDue: '2026-12-05',
    verifiedAt: '2026-04-20T10:00:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    notes: 'Scheduled preventive brake rotor replacement and transmission oil overhaul.',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [],
  },
  {
    id: 'VEH-107',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'TS-07-UB-3341',
    category: 'Medium Commercial Vehicle (MCV)',
    type: 'Heavy Trucks',
    make: 'Eicher Motors',
    model: 'Pro 6028 Six Wheeler',
    manufacturingYear: 2024,
    capacityKg: 18000,
    capacityCbm: 38,
    dimensions: { lengthMeters: 7.8, widthMeters: 2.3, heightMeters: 2.5 },
    axleCount: 3,
    fuelType: 'Diesel',
    ownershipType: 'authorized_attached',
    ownerDetails: {
      name: 'Rao Roadways Logistics Partner',
      contactPhone: '+91 98490 22100',
    },
    chassisNumberMasked: '••••••••••3341',
    engineNumberMasked: '••••••••••6028',
    rcNumber: 'RC-TS07-2024-3341',
    rcIssueDate: '2024-02-14',
    rcExpiry: '2039-02-13',
    fitnessCertNumber: 'FIT-TS07-2025-334',
    fitnessExpiry: '2027-02-13',
    permitNumber: 'NP-ALL-INDIA-2024-3341',
    permitType: 'National Permit (All India)',
    permitExpiry: '2029-02-28',
    pucCertNumber: 'PUC-TS07-2026-334',
    pucExpiry: '2027-02-14',
    motorInsurancePolicyNumber: 'CHOLA-MOT-COMM-3341',
    motorInsuranceProvider: 'Cholamandalam MS General Insurance',
    motorInsuranceExpiry: '2027-02-28',
    verificationStatus: 'pending',
    availability: 'unavailable',
    currentLocation: 'Hyderabad Hub (HYD)',
    odometerKm: 18900,
    fuelLevelPercent: 80,
    lastServiceDate: '2026-10-25',
    nextServiceDue: '2027-02-25',
    notes: 'Newly attached partner vehicle awaiting physical terminal inspection and compliance seal.',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [
      {
        id: 'AUD-VEH-07',
        timestamp: '2026-11-28T09:00:00Z',
        performedBy: 'Terminal Manager',
        role: 'Supervisor',
        action: 'SUBMITTED',
        newStatus: 'pending',
        notes: 'Submitted for verification review by Hyderabad operations desk.',
      },
    ],
  },
  {
    id: 'VEH-108',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    plateNumber: 'TN-09-CQ-8812',
    category: 'Light Commercial Vehicle (LCV)',
    type: 'Light Commercial Vehicles',
    make: 'Ashok Leyland',
    model: 'Ecomet 1215 Delivery Van',
    manufacturingYear: 2020,
    capacityKg: 8000,
    capacityCbm: 24,
    dimensions: { lengthMeters: 6.1, widthMeters: 2.1, heightMeters: 2.2 },
    axleCount: 2,
    fuelType: 'CNG',
    ownershipType: 'leased',
    ownerDetails: {
      name: 'Southern Commercial Fleet Ltd',
      contactPhone: '+91 94440 11902',
    },
    chassisNumberMasked: '••••••••••8812',
    engineNumberMasked: '••••••••••1215',
    rcNumber: 'RC-TN09-2020-8812',
    rcIssueDate: '2020-06-15',
    rcExpiry: '2035-06-14',
    fitnessCertNumber: 'FIT-TN09-2024-881',
    fitnessExpiry: '2026-10-15', // EXPIRED! Demo enforcement
    permitNumber: 'STATE-PERMIT-TN-8812',
    permitType: 'State Goods Carriage Permit',
    permitExpiry: '2027-08-30',
    pucCertNumber: 'PUC-TN09-2026-881',
    pucExpiry: '2027-01-30',
    motorInsurancePolicyNumber: 'UNITED-MOT-8812',
    motorInsuranceProvider: 'United India Insurance Co.',
    motorInsuranceExpiry: '2027-05-15',
    verificationStatus: 'suspended',
    availability: 'suspended',
    currentLocation: 'Chennai International Hub (MAA)',
    odometerKm: 112000,
    fuelLevelPercent: 50,
    lastServiceDate: '2026-08-10',
    nextServiceDue: '2026-10-15',
    suspensionReason: 'Statutory Fitness Certificate expired on 15/10/2026. Road dispatch locked.',
    notes: 'Fitness inspection booked at RTO Chennai South; vehicle locked from all freight dispatch.',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [
      {
        id: 'AUD-VEH-08',
        timestamp: '2026-10-16T08:00:00Z',
        performedBy: 'Compliance Automation Engine',
        role: 'System',
        action: 'SUSPENDED',
        newStatus: 'suspended',
        reason: 'Statutory Fitness Certificate lapsed.',
      },
    ],
  },
];

// -------------------------------------------------------------
// SEED DATA: DRIVERS
// -------------------------------------------------------------
export const INITIAL_FLEET_DRIVERS: FleetDriverFull[] = [
  {
    id: 'DRV-101',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Mukesh Yadav',
    avatarUrl: '',
    phone: '+91 98110 99420',
    email: 'mukesh.yadav@vexivon.in',
    dateOfBirth: '1988-06-14',
    age: 38,
    identityType: 'Aadhaar Card',
    identityNumberMasked: '•••• •••• 9924',
    identityStatus: 'verified',
    drivingLicenseNumber: 'DL-04201889201',
    licenseClass: 'HMV Commercial Heavy Transport',
    licenseIssuingAuthority: 'RTO Delhi Central (DL-01)',
    licenseIssueDate: '2018-05-10',
    licenseExpiry: '2030-05-09',
    experienceYears: 14,
    emergencyContact: {
      name: 'Sunita Yadav',
      relationship: 'Spouse',
      phone: '+91 98110 99421',
    },
    medicalFitnessExpiry: '2027-06-30',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2026-04-10',
    backgroundCheckProvider: 'AuthBridge Identity Verification Services',
    verificationStatus: 'verified',
    availability: 'available',
    assignedVehiclePlate: 'RJ-14-GA-8820',
    currentLocation: 'Delhi Central Hub (DEL)',
    safetyRating: 4.9,
    incidentCount: 0,
    shiftHoursLogged: 42,
    verifiedAt: '2026-04-12T10:00:00Z',
    verifiedBy: 'Senior Driver Safety Officer',
    assignmentHistory: [
      {
        id: 'DASN-01',
        shipmentId: 'FLX-8829-JPR',
        assignedVehiclePlate: 'RJ-14-GA-8820',
        origin: 'Delhi Central Hub (DEL)',
        destination: 'Jaipur Distribution Hub (JPR)',
        assignedAt: '2026-10-19 14:00',
        completedAt: '2026-10-20 18:30',
        status: 'completed',
      },
    ],
    incidentHistory: [],
    auditLog: [
      {
        id: 'AUD-DRV-01',
        timestamp: '2026-04-12T10:00:00Z',
        performedBy: 'Driver Safety Desk',
        role: 'Verifier',
        action: 'VERIFIED',
        newStatus: 'verified',
        notes: 'Sarathi DL verified; Clean traffic challan and background record.',
      },
    ],
  },
  {
    id: 'DRV-102',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Balwinder Singh',
    avatarUrl: '',
    phone: '+91 98720 11409',
    email: 'balwinder.singh@vexivon.in',
    dateOfBirth: '1982-11-20',
    age: 44,
    identityType: 'Aadhaar Card',
    identityNumberMasked: '•••• •••• 4410',
    identityStatus: 'verified',
    drivingLicenseNumber: 'PB-10201248190',
    licenseClass: 'Multi-Axle Heavy Articulated',
    licenseIssuingAuthority: 'RTO Ludhiana North (PB-10)',
    licenseIssueDate: '2012-08-15',
    licenseExpiry: '2028-08-14',
    experienceYears: 18,
    emergencyContact: {
      name: 'Harpreet Kaur',
      relationship: 'Spouse',
      phone: '+91 98720 11410',
    },
    medicalFitnessExpiry: '2027-08-15',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2026-05-01',
    backgroundCheckProvider: 'AuthBridge Identity Verification Services',
    verificationStatus: 'verified',
    availability: 'on_duty',
    assignedVehiclePlate: 'MH-04-KF-7712',
    currentShipmentId: 'FLX-2041-BOM',
    currentLocation: 'En-route Surat (NH-48 Corridor)',
    safetyRating: 4.8,
    incidentCount: 0,
    shiftHoursLogged: 36,
    verifiedAt: '2026-05-05T11:00:00Z',
    verifiedBy: 'Fleet Safety Manager',
    assignmentHistory: [
      {
        id: 'DASN-02',
        shipmentId: 'FLX-2041-BOM',
        assignedVehiclePlate: 'MH-04-KF-7712',
        origin: 'Delhi Central Hub (DEL)',
        destination: 'Mumbai Coastal Super Hub (BOM)',
        assignedAt: '2026-10-21 08:00',
        status: 'active',
      },
    ],
    incidentHistory: [],
    auditLog: [],
  },
  {
    id: 'DRV-103',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Suresh Patil',
    avatarUrl: '',
    phone: '+91 98220 33419',
    email: 'suresh.patil@vexivon.in',
    dateOfBirth: '1991-03-25',
    age: 35,
    identityType: 'Aadhaar Card',
    identityNumberMasked: '•••• •••• 1109',
    identityStatus: 'verified',
    drivingLicenseNumber: 'MH-02201994102',
    licenseClass: 'HMV Commercial Heavy Transport',
    licenseIssuingAuthority: 'RTO Mumbai West (MH-02)',
    licenseIssueDate: '2019-02-18',
    licenseExpiry: '2031-02-17',
    experienceYears: 11,
    emergencyContact: {
      name: 'Pooja Patil',
      relationship: 'Spouse',
      phone: '+91 98220 33420',
    },
    medicalFitnessExpiry: '2027-02-18',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2026-05-20',
    backgroundCheckProvider: 'AuthBridge Identity Verification Services',
    verificationStatus: 'verified',
    availability: 'available',
    assignedVehiclePlate: 'GJ-06-AX-4419',
    currentLocation: 'Surat Express Hub (ST)',
    safetyRating: 4.7,
    incidentCount: 0,
    shiftHoursLogged: 28,
    verifiedAt: '2026-05-22T10:00:00Z',
    verifiedBy: 'Driver Safety Officer',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [],
  },
  {
    id: 'DRV-104',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Ranganathan P',
    avatarUrl: '',
    phone: '+91 94440 88201',
    email: 'ranganathan.p@vexivon.in',
    dateOfBirth: '1985-09-12',
    age: 41,
    identityType: 'Aadhaar Card',
    identityNumberMasked: '•••• •••• 7731',
    identityStatus: 'verified',
    drivingLicenseNumber: 'TN-01201588120',
    licenseClass: 'Hazardous Goods Transport Endorsement',
    licenseIssuingAuthority: 'RTO Chennai Central (TN-01)',
    licenseIssueDate: '2015-07-22',
    licenseExpiry: '2029-07-21',
    experienceYears: 16,
    emergencyContact: {
      name: 'Meenakshi R',
      relationship: 'Spouse',
      phone: '+91 94440 88202',
    },
    medicalFitnessExpiry: '2027-07-22',
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2026-06-10',
    backgroundCheckProvider: 'AuthBridge Identity Verification Services',
    verificationStatus: 'verified',
    availability: 'available',
    assignedVehiclePlate: 'DL-1M-AA-9041',
    currentLocation: 'Delhi Central Hub (DEL)',
    safetyRating: 5.0,
    incidentCount: 0,
    shiftHoursLogged: 45,
    verifiedAt: '2026-06-12T11:00:00Z',
    verifiedBy: 'Senior Compliance Auditor',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [],
  },
  {
    id: 'DRV-105',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Gurmeet Sandhu',
    avatarUrl: '',
    phone: '+91 98150 44102',
    email: 'gurmeet.sandhu@vexivon.in',
    dateOfBirth: '1989-12-05',
    age: 37,
    identityType: 'Aadhaar Card',
    identityNumberMasked: '•••• •••• 5590',
    identityStatus: 'verified',
    drivingLicenseNumber: 'HR-08202049102',
    licenseClass: 'HMV Commercial Heavy Transport',
    licenseIssuingAuthority: 'RTO Karnal (HR-08)',
    licenseIssueDate: '2020-04-10',
    licenseExpiry: '2032-04-09',
    experienceYears: 9,
    emergencyContact: {
      name: 'Amarjit Sandhu',
      relationship: 'Brother',
      phone: '+91 98150 44103',
    },
    medicalFitnessExpiry: '2026-12-10', // Expiring in 10 days!
    backgroundCheckStatus: 'cleared',
    backgroundCheckDate: '2026-06-25',
    backgroundCheckProvider: 'AuthBridge Identity Verification Services',
    verificationStatus: 'conditional',
    availability: 'available',
    assignedVehiclePlate: 'KA-01-MJ-5520',
    currentLocation: 'Bengaluru Tech Corridor Hub (BLR)',
    safetyRating: 4.6,
    incidentCount: 0,
    shiftHoursLogged: 22,
    reviewerNotes: 'Annual medical fitness test renewal due on 10/12/2026.',
    verifiedAt: '2026-07-05T09:00:00Z',
    verifiedBy: 'Fleet Safety Manager',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [],
  },
  {
    id: 'DRV-106',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Arjun Meena',
    avatarUrl: '',
    phone: '+91 94140 77190',
    email: 'arjun.meena@vexivon.in',
    dateOfBirth: '1996-04-18',
    age: 30,
    identityType: 'Aadhaar Card',
    identityNumberMasked: '•••• •••• 3318',
    identityStatus: 'pending',
    drivingLicenseNumber: 'RJ-14202100482',
    licenseClass: 'LMV Commercial Transport',
    licenseIssuingAuthority: 'RTO Jaipur North (RJ-14)',
    licenseIssueDate: '2021-08-12',
    licenseExpiry: '2033-08-11',
    experienceYears: 5,
    emergencyContact: {
      name: 'Ramkishan Meena',
      relationship: 'Father',
      phone: '+91 94140 77191',
    },
    medicalFitnessExpiry: '2027-08-12',
    backgroundCheckStatus: 'under_review',
    verificationStatus: 'pending',
    availability: 'unavailable',
    currentLocation: 'Jaipur Distribution Hub (JPR)',
    safetyRating: 4.5,
    incidentCount: 0,
    shiftHoursLogged: 0,
    reviewerNotes: 'Awaiting background check clearance from local police authority.',
    assignmentHistory: [],
    incidentHistory: [],
    auditLog: [
      {
        id: 'AUD-DRV-06',
        timestamp: '2026-11-26T14:00:00Z',
        performedBy: 'HR Onboarding Officer',
        role: 'Staff',
        action: 'SUBMITTED',
        newStatus: 'pending',
      },
    ],
  },
  {
    id: 'DRV-107',
    carrierId: 'CRR-VEXIVON-ROAD',
    carrierName: 'VEXIVON Express Road Fleet',
    fullName: 'Vikram Deshmukh',
    avatarUrl: '',
    phone: '+91 98230 55190',
    email: 'vikram.d@vexivon.in',
    dateOfBirth: '1987-01-30',
    age: 39,
    identityType: 'Aadhaar Card',
    identityNumberMasked: '•••• •••• 9081',
    identityStatus: 'verified',
    drivingLicenseNumber: 'MH-12201738190',
    licenseClass: 'HMV Commercial Heavy Transport',
    licenseIssuingAuthority: 'RTO Pune Central (MH-12)',
    licenseIssueDate: '2017-03-15',
    licenseExpiry: '2029-03-14',
    experienceYears: 12,
    emergencyContact: {
      name: 'Kavita Deshmukh',
      relationship: 'Spouse',
      phone: '+91 98230 55191',
    },
    medicalFitnessExpiry: '2027-03-15',
    backgroundCheckStatus: 'cleared',
    verificationStatus: 'suspended',
    availability: 'suspended',
    currentLocation: 'Mumbai Coastal Super Hub (BOM)',
    safetyRating: 3.8,
    incidentCount: 1,
    shiftHoursLogged: 15,
    suspensionReason: 'Safety incident under review: Minor route speed threshold violation on Ghat sector.',
    verifiedAt: '2026-05-15T10:00:00Z',
    verifiedBy: 'Fleet Safety Manager',
    assignmentHistory: [],
    incidentHistory: ['INC-2026-09'],
    auditLog: [
      {
        id: 'AUD-DRV-07',
        timestamp: '2026-11-20T16:00:00Z',
        performedBy: 'Fleet Safety Supervisor',
        role: 'Supervisor',
        action: 'SUSPENDED',
        newStatus: 'suspended',
        reason: 'Temporary suspension pending speed governor compliance review.',
      },
    ],
  },
];

// -------------------------------------------------------------
// SEED DATA: INSURANCE POLICIES
// (Motor vs Cargo vs Carrier Liability)
// -------------------------------------------------------------
export const INITIAL_FLEET_POLICIES: FleetInsurancePolicy[] = [
  // 1. Motor Insurance (Vehicle Specific)
  {
    id: 'POL-MOT-2026-01',
    category: 'motor',
    policyTypeTitle: 'Commercial Vehicle Comprehensive & Third-Party Package',
    insurerName: 'The New India Assurance Company Ltd.',
    policyNumber: 'NIA-MOT-PKG-882019',
    entityType: 'vehicle',
    entityId: 'RJ-14-GA-8820',
    entityName: 'Eicher Pro 2049 (RJ-14-GA-8820)',
    policyholder: 'VEXIVON Express Logistics Pvt Ltd',
    coverageLimitInr: 1500000,
    deductibleInr: 5000,
    startDate: '2026-05-31',
    expiryDate: '2027-05-30',
    coverageScope: 'Own damage, third-party bodily injury, property damage, flood, storm, overturning.',
    exclusions: ['Wear and tear', 'Consequential loss', 'Unlicensed driver'],
    policyDocumentRef: 'sec_vault_ins_mot_8820.pdf',
    verificationStatus: 'verified',
    verificationSource: 'insurer_api_direct',
    verifiedAt: '2026-06-01T10:00:00Z',
    verifiedBy: 'Underwriting Verification Desk',
    verificationNotes: 'Policy active and premium receipt validated via NIA portal.',
  },
  {
    id: 'POL-MOT-2026-02',
    category: 'motor',
    policyTypeTitle: 'Heavy Commercial Goods Vehicle Comprehensive Policy',
    insurerName: 'ICICI Lombard General Insurance Co.',
    policyNumber: 'ICICI-MOT-COMM-9941',
    entityType: 'vehicle',
    entityId: 'MH-04-KF-7712',
    entityName: 'Tata Signa 4825.TK (MH-04-KF-7712)',
    policyholder: 'VEXIVON Express Logistics Pvt Ltd',
    coverageLimitInr: 3500000,
    deductibleInr: 10000,
    startDate: '2026-08-31',
    expiryDate: '2027-08-30',
    coverageScope: 'Total loss, constructive total loss, chassis collision, third-party liability.',
    exclusions: ['Overloading beyond RC capacity', 'Drunk driving', 'War & nuclear risks'],
    policyDocumentRef: 'sec_vault_ins_mot_7712.pdf',
    verificationStatus: 'verified',
    verificationSource: 'insurer_api_direct',
    verifiedAt: '2026-09-01T12:00:00Z',
    verifiedBy: 'Underwriting Verification Desk',
  },
  {
    id: 'POL-MOT-2026-03',
    category: 'motor',
    policyTypeTitle: 'Reefer Container Vehicle Motor Insurance',
    insurerName: 'The New India Assurance Company Ltd.',
    policyNumber: 'NIA-MOT-REEF-9041',
    entityType: 'vehicle',
    entityId: 'DL-1M-AA-9041',
    entityName: 'BharatBenz 2823C (DL-1M-AA-9041)',
    policyholder: 'TransCold Logistics Leasing Ltd',
    coverageLimitInr: 2500000,
    deductibleInr: 8000,
    startDate: '2025-12-15',
    expiryDate: '2026-12-14', // Expiring in 14 days!
    coverageScope: 'Commercial motor package including mounted compressor unit.',
    exclusions: ['Refrigerant leakage due to wear', 'Unattended vehicle theft'],
    policyDocumentRef: 'sec_vault_ins_mot_9041.pdf',
    verificationStatus: 'verified',
    verificationSource: 'irda_portal',
    verifiedAt: '2025-12-20T10:00:00Z',
    verifiedBy: 'Fleet Inspector',
    verificationNotes: 'Expiring soon; renewal quotation requested from New India Assurance.',
  },

  // 2. Cargo / Transit Insurance (Freight Protection)
  {
    id: 'POL-CRG-2026-01',
    category: 'cargo',
    policyTypeTitle: 'National Transit Open Cargo Marine Policy (Goods In Transit)',
    insurerName: 'The New India Assurance Company Ltd.',
    policyNumber: 'NIA-GIT-OPEN-904128',
    entityType: 'carrier',
    entityId: 'CRR-VEXIVON-ROAD',
    entityName: 'VEXIVON Express Road Fleet',
    policyholder: 'VEXIVON Express Logistics Pvt Ltd',
    coverageLimitInr: 50000000, // ₹5 Crore open policy
    deductibleInr: 2500,
    startDate: '2026-01-01',
    expiryDate: '2026-12-31',
    coverageScope: 'All-risk cargo loss, in-transit collision, overturning, fire, theft, rainwater seepage.',
    exclusions: ['Inherent vice', 'Insufficient packaging by shipper', 'Nuclear contamination'],
    policyDocumentRef: 'sec_vault_cargo_open_policy_2026.pdf',
    verificationStatus: 'verified',
    verificationSource: 'insurer_api_direct',
    verifiedAt: '2026-01-02T10:00:00Z',
    verifiedBy: 'Chief Risk Officer',
    verificationNotes: 'National open cover active across all 9 VEXIVON multimodal corridors.',
  },
  {
    id: 'POL-CRG-2026-02',
    category: 'cargo',
    policyTypeTitle: 'VEXIVON All-Risk Cargo Shield Special Cover',
    insurerName: 'ICICI Lombard General Insurance Co.',
    policyNumber: 'VCS-SHIELD-2026-SPEC',
    entityType: 'carrier',
    entityId: 'CRR-VEXIVON-ROAD',
    entityName: 'VEXIVON Express Road Fleet',
    policyholder: 'VEXIVON Express Logistics Pvt Ltd',
    coverageLimitInr: 15000000,
    deductibleInr: 2000,
    startDate: '2026-04-01',
    expiryDate: '2027-03-31',
    coverageScope: 'Enhanced cargo protection for high-value apparel, electronics, and cold-chain perishables.',
    exclusions: ['Unsealed package shortage', 'Delay without physical damage'],
    policyDocumentRef: 'sec_vault_cargo_shield_spec.pdf',
    verificationStatus: 'verified',
    verificationSource: 'authorized_broker',
    verifiedAt: '2026-04-05T14:00:00Z',
    verifiedBy: 'Trust Desk Underwriter',
  },

  // 3. Carrier Liability Insurance (Carriage by Road Act 2007)
  {
    id: 'POL-CLL-2026-01',
    category: 'carrier_liability',
    policyTypeTitle: 'Carrier Legal Liability Insurance (CLL Policy)',
    insurerName: 'United India Insurance Co. Ltd.',
    policyNumber: 'UII-CLL-2026-88019',
    entityType: 'carrier',
    entityId: 'CRR-VEXIVON-ROAD',
    entityName: 'VEXIVON Express Road Fleet',
    policyholder: 'VEXIVON Express Logistics Pvt Ltd',
    coverageLimitInr: 20000000,
    deductibleInr: 10000,
    startDate: '2026-03-01',
    expiryDate: '2027-02-28',
    coverageScope: 'Statutory legal liability of common carriers under Carriage by Road Act 2007.',
    exclusions: ['Willful misconduct of carrier senior management', 'Acts of war'],
    policyDocumentRef: 'sec_vault_carrier_liability_uii.pdf',
    verificationStatus: 'verified',
    verificationSource: 'insurer_api_direct',
    verifiedAt: '2026-03-05T11:00:00Z',
    verifiedBy: 'Senior Legal & Claims Officer',
    verificationNotes: 'Statutory compliance confirmed for interstate transport of goods.',
  },

  // 4. Pending Review Policy (Demonstration of review desk)
  {
    id: 'POL-MOT-2026-04',
    category: 'motor',
    policyTypeTitle: 'Commercial Vehicle Comprehensive Policy (Partner Attachment)',
    insurerName: 'Cholamandalam MS General Insurance',
    policyNumber: 'CHOLA-MOT-COMM-3341',
    entityType: 'vehicle',
    entityId: 'TS-07-UB-3341',
    entityName: 'Eicher Pro 6028 (TS-07-UB-3341)',
    policyholder: 'Rao Roadways Logistics Partner',
    coverageLimitInr: 1800000,
    deductibleInr: 5000,
    startDate: '2026-03-01',
    expiryDate: '2027-02-28',
    coverageScope: 'Commercial motor package for attached fleet.',
    exclusions: ['Commercial hire to unverified third parties'],
    policyDocumentRef: 'sec_vault_chola_3341.pdf',
    verificationStatus: 'pending',
    verificationSource: 'manual_underwriter_review',
    verificationNotes: 'Submitted by partner for onboarding verification.',
  },
];

// -------------------------------------------------------------
// SEED DATA: COMPLIANCE DOCUMENTS
// -------------------------------------------------------------
export const INITIAL_FLEET_DOCS: FleetDocument[] = [
  // Vehicle RC & Fitness
  {
    id: 'DOC-VEH-RC-01',
    category: 'vehicle_rc',
    title: 'Registration Certificate (Form 23)',
    entityType: 'vehicle',
    entityId: 'RJ-14-GA-8820',
    entityName: 'Eicher Pro 2049 (RJ-14-GA-8820)',
    documentNumber: 'RC-RJ14-2023-8820',
    issuingAuthority: 'Transport Dept. Government of Rajasthan',
    issueDate: '2023-04-12',
    expiryDate: '2038-04-11',
    uploadedAt: '2026-04-12T10:00:00Z',
    uploadedBy: 'Fleet Admin',
    fileSize: '1.8 MB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_rc_rj14_8820.enc',
    status: 'verified',
    verifiedAt: '2026-04-14T10:00:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    verificationMethod: 'gov_portal_api',
    isMandatory: true,
  },
  {
    id: 'DOC-VEH-FIT-01',
    category: 'fitness_certificate',
    title: 'Certificate of Fitness (Form 38)',
    entityType: 'vehicle',
    entityId: 'RJ-14-GA-8820',
    entityName: 'Eicher Pro 2049 (RJ-14-GA-8820)',
    documentNumber: 'FIT-RJ14-2025-901',
    issuingAuthority: 'Automated Vehicle Testing Station, Jaipur',
    issueDate: '2025-04-12',
    expiryDate: '2027-04-11',
    uploadedAt: '2026-04-12T10:00:00Z',
    uploadedBy: 'Fleet Admin',
    fileSize: '1.2 MB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_fit_rj14_8820.enc',
    status: 'verified',
    verifiedAt: '2026-04-14T10:00:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    verificationMethod: 'gov_portal_api',
    isMandatory: true,
  },
  {
    id: 'DOC-VEH-PRM-01',
    category: 'transport_permit',
    title: 'National Goods Carriage Permit (Form 47)',
    entityType: 'vehicle',
    entityId: 'RJ-14-GA-8820',
    entityName: 'Eicher Pro 2049 (RJ-14-GA-8820)',
    documentNumber: 'NP-ALL-INDIA-2024-8890',
    issuingAuthority: 'State Transport Authority, Rajasthan',
    issueDate: '2024-07-01',
    expiryDate: '2028-06-30',
    uploadedAt: '2026-04-12T10:00:00Z',
    uploadedBy: 'Fleet Admin',
    fileSize: '1.4 MB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_permit_rj14_8820.enc',
    status: 'verified',
    verifiedAt: '2026-04-14T10:00:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    verificationMethod: 'gov_portal_api',
    isMandatory: true,
  },
  {
    id: 'DOC-VEH-PUC-01',
    category: 'puc_certificate',
    title: 'Pollution Under Control (PUC) Certificate',
    entityType: 'vehicle',
    entityId: 'RJ-14-GA-8820',
    entityName: 'Eicher Pro 2049 (RJ-14-GA-8820)',
    documentNumber: 'PUC-DEL-2026-90412',
    issuingAuthority: 'Authorized PUC Testing Station, Okhla',
    issueDate: '2026-03-01',
    expiryDate: '2027-02-28',
    uploadedAt: '2026-04-12T10:00:00Z',
    uploadedBy: 'Fleet Admin',
    fileSize: '650 KB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_puc_rj14_8820.enc',
    status: 'verified',
    verifiedAt: '2026-04-14T10:00:00Z',
    verifiedBy: 'Fleet Compliance Desk',
    verificationMethod: 'gov_portal_api',
    isMandatory: true,
  },

  // Vehicle 104 Expiring Permit (Demo alert)
  {
    id: 'DOC-VEH-PRM-04',
    category: 'transport_permit',
    title: 'National Goods Carriage Permit',
    entityType: 'vehicle',
    entityId: 'DL-1M-AA-9041',
    entityName: 'BharatBenz 2823C (DL-1M-AA-9041)',
    documentNumber: 'NP-ALL-INDIA-2023-9041',
    issuingAuthority: 'State Transport Authority, Delhi',
    issueDate: '2023-12-06',
    expiryDate: '2026-12-05', // 5 days left!
    uploadedAt: '2026-01-10T10:00:00Z',
    uploadedBy: 'Leasing Partner',
    fileSize: '1.5 MB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_permit_dl1m_9041.enc',
    status: 'verified',
    verifiedAt: '2026-01-15T10:00:00Z',
    verifiedBy: 'Safety Inspector',
    verificationMethod: 'manual_review',
    isMandatory: true,
  },

  // Vehicle 108 Expired Fitness (Demo critical suspension)
  {
    id: 'DOC-VEH-FIT-08',
    category: 'fitness_certificate',
    title: 'Certificate of Fitness (Lapsed)',
    entityType: 'vehicle',
    entityId: 'TN-09-CQ-8812',
    entityName: 'Ashok Leyland Ecomet (TN-09-CQ-8812)',
    documentNumber: 'FIT-TN09-2024-881',
    issuingAuthority: 'RTO Chennai South',
    issueDate: '2024-10-16',
    expiryDate: '2026-10-15', // Lapsed!
    uploadedAt: '2025-10-20T10:00:00Z',
    uploadedBy: 'Partner Depot',
    fileSize: '980 KB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_fit_tn09_8812.enc',
    status: 'expired',
    verificationMethod: 'manual_review',
    isMandatory: true,
    rejectionReason: 'Fitness certificate expired on 15-10-2026. Renewal testing mandatory before road dispatch.',
  },

  // Driver 101 Documents
  {
    id: 'DOC-DRV-DL-01',
    category: 'driving_license',
    title: 'Commercial Driving Licence (Form 7)',
    entityType: 'driver',
    entityId: 'DRV-101',
    entityName: 'Mukesh Yadav',
    documentNumber: 'DL-04201889201',
    issuingAuthority: 'Transport Dept. GNCT of Delhi',
    issueDate: '2018-05-10',
    expiryDate: '2030-05-09',
    uploadedAt: '2026-04-10T10:00:00Z',
    uploadedBy: 'Mukesh Yadav',
    fileSize: '1.1 MB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_dl_mukesh_2018.enc',
    status: 'verified',
    verifiedAt: '2026-04-12T10:00:00Z',
    verifiedBy: 'Driver Safety Officer',
    verificationMethod: 'gov_portal_api',
    isMandatory: true,
  },
  {
    id: 'DOC-DRV-MED-01',
    category: 'medical_fitness',
    title: 'Commercial Driver Medical Fitness Certificate (Form 1A)',
    entityType: 'driver',
    entityId: 'DRV-101',
    entityName: 'Mukesh Yadav',
    documentNumber: 'MED-DEL-2026-904',
    issuingAuthority: 'Civil Hospital, New Delhi (Reg. Physician)',
    issueDate: '2026-04-01',
    expiryDate: '2027-03-31',
    uploadedAt: '2026-04-10T10:00:00Z',
    uploadedBy: 'Mukesh Yadav',
    fileSize: '820 KB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_med_mukesh_2026.enc',
    status: 'verified',
    verifiedAt: '2026-04-12T10:00:00Z',
    verifiedBy: 'Driver Safety Officer',
    verificationMethod: 'manual_review',
    isMandatory: true,
  },

  // Pending Driver 106 Document (Demonstration of review desk)
  {
    id: 'DOC-DRV-DL-06',
    category: 'driving_license',
    title: 'Commercial Driving Licence (New Submission)',
    entityType: 'driver',
    entityId: 'DRV-106',
    entityName: 'Arjun Meena',
    documentNumber: 'RJ-14202100482',
    issuingAuthority: 'RTO Jaipur North (RJ-14)',
    issueDate: '2021-08-12',
    expiryDate: '2033-08-11',
    uploadedAt: '2026-11-26T14:00:00Z',
    uploadedBy: 'Arjun Meena',
    fileSize: '1.3 MB',
    fileType: 'PDF Document',
    secureFileRef: 'sec_vault_dl_arjun_2021.enc',
    status: 'pending',
    verificationMethod: 'manual_review',
    isMandatory: true,
    notes: 'Submitted for verification review.',
  },
];

// -------------------------------------------------------------
// SEED DATA: NOTIFICATIONS
// -------------------------------------------------------------
export const INITIAL_FLEET_NOTIFICATIONS: FleetNotificationItem[] = [
  {
    id: 'NOTIF-01',
    timestamp: '2026-11-30T10:30:00Z',
    type: 'document_expiring',
    title: 'Permit Expiring Soon: DL-1M-AA-9041',
    message: 'National Permit for Reefer Truck DL-1M-AA-9041 expires in 5 days (05/12/2026). Initiate renewal immediately.',
    severity: 'warning',
    entityType: 'document',
    entityId: 'DOC-VEH-PRM-04',
    isRead: false,
    actionTab: 'compliance',
  },
  {
    id: 'NOTIF-02',
    timestamp: '2026-11-30T09:15:00Z',
    type: 'policy_expiring',
    title: 'Reefer Insurance Policy Renewal Due',
    message: 'Motor Policy NIA-MOT-REEF-9041 for DL-1M-AA-9041 expires in 14 days (14/12/2026).',
    severity: 'warning',
    entityType: 'insurance',
    entityId: 'POL-MOT-2026-03',
    isRead: false,
    actionTab: 'insurance',
  },
  {
    id: 'NOTIF-03',
    timestamp: '2026-11-29T16:00:00Z',
    type: 'compliance_alert',
    title: 'Vehicle Suspended: TN-09-CQ-8812',
    message: 'Fitness certificate expired on 15/10/2026. Vehicle has been locked from all freight assignment dispatches.',
    severity: 'critical',
    entityType: 'vehicle',
    entityId: 'VEH-108',
    isRead: false,
    actionTab: 'vehicles',
  },
  {
    id: 'NOTIF-04',
    timestamp: '2026-11-28T11:00:00Z',
    type: 'driver_verified',
    title: 'Driver Onboarding Pending Review',
    message: 'Arjun Meena (DRV-106) submitted driving licence and medical records for verification review.',
    severity: 'info',
    entityType: 'driver',
    entityId: 'DRV-106',
    isRead: false,
    actionTab: 'verification',
  },
];

// -------------------------------------------------------------
// ACCESSOR & MUTATOR FUNCTIONS
// -------------------------------------------------------------

export function getFleetVehicles(): FleetVehicle[] {
  return getStored<FleetVehicle[]>(FLEET_VEHICLES_KEY, INITIAL_FLEET_VEHICLES);
}

export function getFleetVehicleById(id: string): FleetVehicle | undefined {
  return getFleetVehicles().find(v => v.id === id);
}

export function getFleetVehicleByPlate(plateNumber: string): FleetVehicle | undefined {
  const clean = plateNumber.toUpperCase().replace(/\s+/g, '');
  return getFleetVehicles().find(v => v.plateNumber.toUpperCase().replace(/\s+/g, '') === clean);
}

export function saveFleetVehicle(vehicle: FleetVehicle): void {
  const current = getFleetVehicles();
  const idx = current.findIndex(v => v.id === vehicle.id || v.plateNumber === vehicle.plateNumber);
  let updated: FleetVehicle[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = vehicle;
  } else {
    updated = [vehicle, ...current];
  }
  setStored(FLEET_VEHICLES_KEY, updated);
}

export function deleteFleetVehicle(id: string): void {
  const current = getFleetVehicles();
  const updated = current.filter(v => v.id !== id);
  setStored(FLEET_VEHICLES_KEY, updated);
}

export function updateFleetVehicleStatus(
  id: string,
  newStatus: VehicleVerificationStatus,
  reviewerName: string,
  reason?: string,
  conditionalNotes?: string
): void {
  const vehicles = getFleetVehicles();
  const target = vehicles.find(v => v.id === id);
  if (!target) return;

  const auditEntry: VerificationAuditEntry = {
    id: `AUD-VEH-${Date.now().toString().slice(-4)}`,
    timestamp: new Date().toISOString(),
    performedBy: reviewerName,
    role: 'Compliance Supervisor',
    action: newStatus.toUpperCase(),
    previousStatus: target.verificationStatus,
    newStatus,
    reason,
    notes: conditionalNotes,
  };

  const updated: FleetVehicle = {
    ...target,
    verificationStatus: newStatus,
    verifiedAt: newStatus === 'verified' ? new Date().toISOString() : target.verifiedAt,
    verifiedBy: newStatus === 'verified' ? reviewerName : target.verifiedBy,
    rejectionReason: newStatus === 'rejected' ? reason : undefined,
    suspensionReason: newStatus === 'suspended' ? reason : undefined,
    conditionalNotes: newStatus === 'conditional' ? conditionalNotes : undefined,
    availability: newStatus === 'suspended' ? 'suspended' : target.availability === 'suspended' ? 'available' : target.availability,
    auditLog: [auditEntry, ...(target.auditLog || [])],
  };

  saveFleetVehicle(updated);

  // Add system notification
  addFleetNotification({
    id: `NOTIF-${Date.now()}`,
    timestamp: new Date().toISOString(),
    type: newStatus === 'verified' ? 'vehicle_verified' : newStatus === 'rejected' ? 'vehicle_rejected' : 'compliance_alert',
    title: `Vehicle ${target.plateNumber} ${newStatus.toUpperCase()}`,
    message: reason ? `Status changed to ${newStatus}: ${reason}` : `Vehicle ${target.plateNumber} status is now ${newStatus}.`,
    severity: newStatus === 'verified' ? 'success' : newStatus === 'suspended' ? 'critical' : 'warning',
    entityType: 'vehicle',
    entityId: target.id,
    isRead: false,
    actionTab: 'vehicles',
  });
}

export function updateFleetVehicleAvailability(id: string, newAvailability: VehicleAvailability): { success: boolean; message?: string } {
  const vehicles = getFleetVehicles();
  const target = vehicles.find(v => v.id === id);
  if (!target) return { success: false, message: 'Vehicle not found' };

  // Rule: Cannot manually mark 'available' if currently assigned to an active non-delivered shipment!
  if (newAvailability === 'available' && target.currentShipmentId) {
    return {
      success: false,
      message: `Cannot set vehicle to available: Currently assigned to active shipment ${target.currentShipmentId}. Complete or reassign shipment first.`,
    };
  }

  // Rule: Suspended vehicles cannot be marked available
  if (newAvailability === 'available' && target.verificationStatus === 'suspended') {
    return {
      success: false,
      message: 'Cannot set vehicle to available: Vehicle is administratively SUSPENDED due to compliance lapse.',
    };
  }

  const updated: FleetVehicle = {
    ...target,
    availability: newAvailability,
  };

  saveFleetVehicle(updated);
  return { success: true };
}

// -------------------------------------------------------------
// DRIVER ACCESSORS & MUTATORS
// -------------------------------------------------------------

export function getFleetDrivers(): FleetDriverFull[] {
  return getStored<FleetDriverFull[]>(FLEET_DRIVERS_KEY, INITIAL_FLEET_DRIVERS);
}

export function getFleetDriverById(id: string): FleetDriverFull | undefined {
  return getFleetDrivers().find(d => d.id === id);
}

export function saveFleetDriver(driver: FleetDriverFull): void {
  const current = getFleetDrivers();
  const idx = current.findIndex(d => d.id === driver.id || d.drivingLicenseNumber === driver.drivingLicenseNumber);
  let updated: FleetDriverFull[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = driver;
  } else {
    updated = [driver, ...current];
  }
  setStored(FLEET_DRIVERS_KEY, updated);
}

export function deleteFleetDriver(id: string): void {
  const current = getFleetDrivers();
  const updated = current.filter(d => d.id !== id);
  setStored(FLEET_DRIVERS_KEY, updated);
}

export function updateFleetDriverStatus(
  id: string,
  newStatus: DriverVerificationStatus,
  reviewerName: string,
  reason?: string
): void {
  const drivers = getFleetDrivers();
  const target = drivers.find(d => d.id === id);
  if (!target) return;

  const auditEntry: VerificationAuditEntry = {
    id: `AUD-DRV-${Date.now().toString().slice(-4)}`,
    timestamp: new Date().toISOString(),
    performedBy: reviewerName,
    role: 'Driver Safety Officer',
    action: newStatus.toUpperCase(),
    previousStatus: target.verificationStatus,
    newStatus,
    reason,
  };

  const updated: FleetDriverFull = {
    ...target,
    verificationStatus: newStatus,
    verifiedAt: newStatus === 'verified' ? new Date().toISOString() : target.verifiedAt,
    verifiedBy: newStatus === 'verified' ? reviewerName : target.verifiedBy,
    rejectionReason: newStatus === 'rejected' ? reason : undefined,
    suspensionReason: newStatus === 'suspended' ? reason : undefined,
    availability: newStatus === 'suspended' ? 'suspended' : target.availability === 'suspended' ? 'available' : target.availability,
    auditLog: [auditEntry, ...(target.auditLog || [])],
  };

  saveFleetDriver(updated);

  addFleetNotification({
    id: `NOTIF-${Date.now()}`,
    timestamp: new Date().toISOString(),
    type: newStatus === 'verified' ? 'driver_verified' : newStatus === 'rejected' ? 'driver_rejected' : 'compliance_alert',
    title: `Driver ${target.fullName} ${newStatus.toUpperCase()}`,
    message: reason ? `Status changed to ${newStatus}: ${reason}` : `Driver ${target.fullName} verification is now ${newStatus}.`,
    severity: newStatus === 'verified' ? 'success' : newStatus === 'suspended' ? 'critical' : 'warning',
    entityType: 'driver',
    entityId: target.id,
    isRead: false,
    actionTab: 'drivers',
  });
}

export function updateFleetDriverAvailability(id: string, newAvailability: DriverAvailability): { success: boolean; message?: string } {
  const drivers = getFleetDrivers();
  const target = drivers.find(d => d.id === id);
  if (!target) return { success: false, message: 'Driver not found' };

  if (newAvailability === 'available' && target.currentShipmentId) {
    return {
      success: false,
      message: `Cannot set driver to available: Currently on active duty for shipment ${target.currentShipmentId}. Complete or reassign shipment first.`,
    };
  }

  if (newAvailability === 'available' && target.verificationStatus === 'suspended') {
    return {
      success: false,
      message: 'Cannot set driver to available: Driver is administratively SUSPENDED.',
    };
  }

  const updated: FleetDriverFull = {
    ...target,
    availability: newAvailability,
  };

  saveFleetDriver(updated);
  return { success: true };
}

// -------------------------------------------------------------
// INSURANCE ACCESSORS & MUTATORS
// -------------------------------------------------------------

export function getFleetInsurancePolicies(): FleetInsurancePolicy[] {
  return getStored<FleetInsurancePolicy[]>(FLEET_INSURANCE_KEY, INITIAL_FLEET_POLICIES);
}

export function getFleetInsurancePolicyById(id: string): FleetInsurancePolicy | undefined {
  return getFleetInsurancePolicies().find(p => p.id === id);
}

export function saveFleetInsurancePolicy(policy: FleetInsurancePolicy): void {
  const current = getFleetInsurancePolicies();
  const idx = current.findIndex(p => p.id === policy.id);
  let updated: FleetInsurancePolicy[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = policy;
  } else {
    updated = [policy, ...current];
  }
  setStored(FLEET_INSURANCE_KEY, updated);
}

export function updateFleetInsuranceStatus(
  id: string,
  newStatus: InsuranceVerificationStatus,
  reviewerName: string,
  notes?: string
): void {
  const policies = getFleetInsurancePolicies();
  const target = policies.find(p => p.id === id);
  if (!target) return;

  const updated: FleetInsurancePolicy = {
    ...target,
    verificationStatus: newStatus,
    verifiedAt: newStatus === 'verified' ? new Date().toISOString() : target.verifiedAt,
    verifiedBy: newStatus === 'verified' ? reviewerName : target.verifiedBy,
    verificationNotes: notes || target.verificationNotes,
    rejectionReason: newStatus === 'rejected' ? notes : undefined,
  };

  saveFleetInsurancePolicy(updated);
}

// -------------------------------------------------------------
// COMPLIANCE DOCUMENTS ACCESSORS & MUTATORS
// -------------------------------------------------------------

export function getFleetDocuments(): FleetDocument[] {
  return getStored<FleetDocument[]>(FLEET_DOCUMENTS_KEY, INITIAL_FLEET_DOCS);
}

export function getFleetDocumentsForEntity(entityId: string): FleetDocument[] {
  const clean = entityId.toUpperCase().replace(/\s+/g, '');
  return getFleetDocuments().filter(d => d.entityId.toUpperCase().replace(/\s+/g, '') === clean);
}

export function saveFleetDocument(doc: FleetDocument): void {
  const current = getFleetDocuments();
  const idx = current.findIndex(d => d.id === doc.id);
  let updated: FleetDocument[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = doc;
  } else {
    updated = [doc, ...current];
  }
  setStored(FLEET_DOCUMENTS_KEY, updated);
}

export function updateFleetDocumentStatus(
  id: string,
  newStatus: DocumentVerificationStatus,
  reviewerName: string,
  notes?: string
): void {
  const docs = getFleetDocuments();
  const target = docs.find(d => d.id === id);
  if (!target) return;

  const updated: FleetDocument = {
    ...target,
    status: newStatus,
    verifiedAt: newStatus === 'verified' ? new Date().toISOString() : target.verifiedAt,
    verifiedBy: newStatus === 'verified' ? reviewerName : target.verifiedBy,
    rejectionReason: newStatus === 'rejected' ? notes : undefined,
    notes: notes || target.notes,
  };

  saveFleetDocument(updated);

  addFleetNotification({
    id: `NOTIF-${Date.now()}`,
    timestamp: new Date().toISOString(),
    type: newStatus === 'verified' ? 'document_expiring' : 'compliance_alert',
    title: `Document ${target.title}: ${newStatus.toUpperCase()}`,
    message: notes ? `${target.title} (${target.entityName}) status updated to ${newStatus}: ${notes}` : `${target.title} is now ${newStatus}.`,
    severity: newStatus === 'verified' ? 'success' : newStatus === 'rejected' ? 'critical' : 'warning',
    entityType: 'document',
    entityId: target.id,
    isRead: false,
    actionTab: 'compliance',
  });
}

// -------------------------------------------------------------
// NOTIFICATIONS ACCESSORS & MUTATORS
// -------------------------------------------------------------

export function getFleetNotifications(): FleetNotificationItem[] {
  return getStored<FleetNotificationItem[]>(FLEET_NOTIFICATIONS_KEY, INITIAL_FLEET_NOTIFICATIONS);
}

export function markFleetNotificationRead(id: string): void {
  const current = getFleetNotifications();
  const updated = current.map(n => (n.id === id ? { ...n, isRead: true } : n));
  setStored(FLEET_NOTIFICATIONS_KEY, updated);
}

export function addFleetNotification(notification: FleetNotificationItem): void {
  const current = getFleetNotifications();
  const updated = [notification, ...current.slice(0, 49)];
  setStored(FLEET_NOTIFICATIONS_KEY, updated);
}

// -------------------------------------------------------------
// FLEET OVERVIEW DASHBOARD STATS CALCULATION
// (Calculated in real-time from active state)
// -------------------------------------------------------------

export function getFleetDashboardStats(): FleetDashboardOverviewStats {
  const vehicles = getFleetVehicles();
  const drivers = getFleetDrivers();
  const documents = getFleetDocuments();
  const policies = getFleetInsurancePolicies();

  const now = new Date();
  const thirtyDaysAhead = new Date(Date.now() + 30 * 86400000);

  // Document Expiries
  let expiringDocuments30Days = 0;
  let expiredDocuments = 0;
  documents.forEach(doc => {
    if (!doc.expiryDate) return;
    const exp = new Date(doc.expiryDate);
    if (exp < now) {
      expiredDocuments++;
    } else if (exp <= thirtyDaysAhead) {
      expiringDocuments30Days++;
    }
  });

  // Insurance Expiries
  let expiringInsurance30Days = 0;
  let expiredInsurance = 0;
  policies.forEach(pol => {
    if (!pol.expiryDate) return;
    const exp = new Date(pol.expiryDate);
    if (exp < now) {
      expiredInsurance++;
    } else if (exp <= thirtyDaysAhead) {
      expiringInsurance30Days++;
    }
  });

  // Vehicles metrics
  const totalVehicles = vehicles.length;
  const verifiedVehicles = vehicles.filter(v => v.verificationStatus === 'verified').length;
  const pendingVehicles = vehicles.filter(v => v.verificationStatus === 'pending').length;
  const availableVehicles = vehicles.filter(v => v.availability === 'available').length;
  const assignedVehicles = vehicles.filter(v => v.availability === 'assigned').length;
  const inTransitVehicles = vehicles.filter(v => v.availability === 'in_transit').length;
  const maintenanceVehicles = vehicles.filter(v => v.availability === 'maintenance').length;
  const suspendedVehicles = vehicles.filter(v => v.verificationStatus === 'suspended' || v.availability === 'suspended').length;

  // Drivers metrics
  const totalDrivers = drivers.length;
  const verifiedDrivers = drivers.filter(d => d.verificationStatus === 'verified').length;
  const pendingDrivers = drivers.filter(d => d.verificationStatus === 'pending').length;
  const availableDrivers = drivers.filter(d => d.availability === 'available').length;
  const assignedDrivers = drivers.filter(d => d.availability === 'assigned').length;
  const onDutyDrivers = drivers.filter(d => d.availability === 'on_duty').length;
  const suspendedDrivers = drivers.filter(d => d.verificationStatus === 'suspended' || d.availability === 'suspended').length;

  // Active assignments
  const activeAssignmentsCount = inTransitVehicles + assignedVehicles;

  // Compliance Rate (%)
  // Calculated as percentage of verified, non-expired vehicles and drivers with valid insurance
  const compliantVehicles = vehicles.filter(
    v => (v.verificationStatus === 'verified' || v.verificationStatus === 'conditional') &&
         new Date(v.fitnessExpiry) > now &&
         new Date(v.motorInsuranceExpiry) > now
  ).length;

  const compliantDrivers = drivers.filter(
    d => (d.verificationStatus === 'verified' || d.verificationStatus === 'conditional') &&
         new Date(d.licenseExpiry) > now
  ).length;

  const totalEntities = totalVehicles + totalDrivers;
  const compliantEntities = compliantVehicles + compliantDrivers;
  const complianceRatePercent = totalEntities > 0 ? Math.round((compliantEntities / totalEntities) * 100) : 100;

  return {
    totalVehicles,
    verifiedVehicles,
    pendingVehicles,
    availableVehicles,
    assignedVehicles,
    inTransitVehicles,
    maintenanceVehicles,
    suspendedVehicles,
    totalDrivers,
    verifiedDrivers,
    pendingDrivers,
    availableDrivers,
    assignedDrivers,
    onDutyDrivers,
    suspendedDrivers,
    expiringDocuments30Days,
    expiredDocuments,
    expiringInsurance30Days,
    expiredInsurance,
    complianceRatePercent,
    activeAssignmentsCount,
  };
}
