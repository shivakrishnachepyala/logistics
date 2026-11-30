// VEXIVON FLEET, DRIVER, VEHICLE, INSURANCE & COMPLIANCE MANAGEMENT TYPES
// "TRUST BEFORE TRANSPORT" Architecture

import type { VerificationAuditEntry } from './trust';

export type VehicleCategory =
  | 'Heavy Commercial Vehicle (HCV)'
  | 'Medium Commercial Vehicle (MCV)'
  | 'Light Commercial Vehicle (LCV)'
  | 'Multi-Axle Trailer'
  | 'Refrigerated Container'
  | 'Specialized Tanker';

export type FleetVehicleType =
  | 'Heavy Trucks'
  | 'Light Commercial Vehicles'
  | 'Trailers'
  | 'Container Trucks'
  | 'Refrigerated Trucks'
  | 'Tankers';

export type VehicleVerificationStatus =
  | 'pending'
  | 'verified'
  | 'conditional'
  | 'rejected'
  | 'suspended'
  | 'expired'
  | 'inactive';

export type VehicleAvailability =
  | 'available'
  | 'assigned'
  | 'in_transit'
  | 'maintenance'
  | 'unavailable'
  | 'suspended';

export type DriverVerificationStatus =
  | 'pending'
  | 'verified'
  | 'conditional'
  | 'rejected'
  | 'suspended'
  | 'expired'
  | 'inactive';

export type DriverAvailability =
  | 'available'
  | 'assigned'
  | 'on_duty'
  | 'unavailable'
  | 'suspended';

export type InsuranceType = 'motor' | 'cargo' | 'carrier_liability';

export type InsuranceVerificationStatus =
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'expired'
  | 'requires_review';

export type DocumentVerificationStatus =
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'expired'
  | 'requires_review';

export type ComplianceOutcome =
  | 'COMPLIANT'
  | 'COMPLIANT_WITH_CONDITIONS'
  | 'NON_COMPLIANT'
  | 'PENDING_REVIEW';

export type AssignmentEligibilityOutcome =
  | 'ELIGIBLE'
  | 'ELIGIBLE_WITH_CONDITIONS'
  | 'BLOCKED'
  | 'REVIEW_REQUIRED';

export interface VehicleDimensions {
  lengthMeters: number;
  widthMeters: number;
  heightMeters: number;
}

export interface VehicleOwnerDetails {
  name: string;
  contactPhone: string;
  panNumber?: string;
  address?: string;
}

export interface VehicleAssignmentRecord {
  id: string;
  shipmentId: string;
  consignor: string;
  consignee: string;
  origin: string;
  destination: string;
  assignedAt: string;
  completedAt?: string;
  cargoWeightKg: number;
  assignedDriverName: string;
  status: 'active' | 'completed' | 'cancelled' | 'delayed';
}

export interface DriverAssignmentRecord {
  id: string;
  shipmentId: string;
  assignedVehiclePlate: string;
  origin: string;
  destination: string;
  assignedAt: string;
  completedAt?: string;
  status: 'active' | 'completed' | 'cancelled' | 'delayed';
}

export interface FleetVehicle {
  id: string; // e.g. VEH-101
  carrierId: string;
  carrierName: string;
  plateNumber: string; // e.g. RJ-14-GA-8820
  category: VehicleCategory;
  type: FleetVehicleType;
  make: string; // e.g. Tata Motors, Eicher, Ashok Leyland
  model: string; // e.g. Signa 4825.TK, Pro 2049
  manufacturingYear: number;
  capacityKg: number;
  capacityCbm: number;
  dimensions: VehicleDimensions;
  axleCount: number; // 2, 3, 4, 6
  fuelType: 'Diesel' | 'CNG' | 'Electric' | 'LNG';
  ownershipType: 'owned' | 'leased' | 'authorized_attached';
  ownerDetails: VehicleOwnerDetails;
  chassisNumberMasked: string; // e.g. "••••••••••4812"
  engineNumberMasked: string;
  
  // Official Statutory Credentials
  rcNumber: string;
  rcIssueDate: string;
  rcExpiry: string;
  fitnessCertNumber: string;
  fitnessExpiry: string;
  permitNumber: string;
  permitType: 'National Permit (All India)' | 'State Goods Carriage Permit' | 'Interstate Green Corridor Permit';
  permitExpiry: string;
  pucCertNumber: string;
  pucExpiry: string;
  motorInsurancePolicyNumber: string;
  motorInsuranceProvider: string;
  motorInsuranceExpiry: string;

  // Status & Telematics
  verificationStatus: VehicleVerificationStatus;
  availability: VehicleAvailability;
  currentLocation: string;
  odometerKm: number;
  fuelLevelPercent: number;
  lastServiceDate: string;
  nextServiceDue: string;
  assignedDriverId?: string;
  assignedDriverName?: string;
  currentShipmentId?: string;

  // Verification & Audit Metadata
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
  suspensionReason?: string;
  conditionalNotes?: string;
  notes?: string;

  // History & Linkage
  assignmentHistory: VehicleAssignmentRecord[];
  incidentHistory: string[]; // Incident IDs
  auditLog: VerificationAuditEntry[];
}

export interface DriverEmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface FleetDriverFull {
  id: string; // e.g. DRV-104
  carrierId: string;
  carrierName: string;
  fullName: string;
  avatarUrl?: string;
  phone: string;
  email?: string;
  dateOfBirth: string;
  age: number;
  identityType: 'Aadhaar Card' | 'Voter ID' | 'Passport';
  identityNumberMasked: string; // e.g. "•••• •••• 9924"
  identityStatus: 'pending' | 'verified' | 'rejected';

  // Driving Credentials
  drivingLicenseNumber: string; // e.g. DL-04201889201
  licenseClass: 'HMV Commercial Heavy Transport' | 'LMV Commercial Transport' | 'Hazardous Goods Transport Endorsement' | 'Multi-Axle Heavy Articulated';
  licenseIssuingAuthority: string; // e.g. RTO Delhi Central (DL-01)
  licenseIssueDate: string;
  licenseExpiry: string;
  experienceYears: number;
  emergencyContact: DriverEmergencyContact;
  medicalFitnessExpiry: string;

  // Background Verification
  backgroundCheckStatus: 'pending' | 'cleared' | 'flagged' | 'under_review';
  backgroundCheckDate?: string;
  backgroundCheckProvider?: string;

  // Status & Assignment
  verificationStatus: DriverVerificationStatus;
  availability: DriverAvailability;
  assignedVehiclePlate?: string;
  currentShipmentId?: string;
  currentLocation: string;
  safetyRating: number; // 1.0 - 5.0
  incidentCount: number;
  shiftHoursLogged: number;

  // Audit & Verification
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
  suspensionReason?: string;
  reviewerNotes?: string;

  // History & Logs
  assignmentHistory: DriverAssignmentRecord[];
  incidentHistory: string[];
  auditLog: VerificationAuditEntry[];
}

export interface FleetInsurancePolicy {
  id: string; // e.g. POL-MOT-2026-01
  category: InsuranceType;
  policyTypeTitle: string; // e.g. "Commercial Vehicle Comprehensive & Third Party Package"
  insurerName: string; // e.g. "The New India Assurance Company Ltd."
  policyNumber: string; // e.g. "NIA-MOT-PKG-882019"
  entityType: 'vehicle' | 'carrier' | 'shipment';
  entityId: string; // vehicle plate, carrier ID, or shipment ID
  entityName: string;
  policyholder: string;
  coverageLimitInr: number;
  deductibleInr: number;
  startDate: string;
  expiryDate: string;
  coverageScope: string;
  exclusions: string[];
  policyDocumentRef: string;
  verificationStatus: InsuranceVerificationStatus;
  verificationSource: 'insurer_api_direct' | 'irda_portal' | 'authorized_broker' | 'manual_underwriter_review';
  verifiedAt?: string;
  verifiedBy?: string;
  verificationNotes?: string;
  rejectionReason?: string;
}

export interface FleetDocument {
  id: string; // e.g. DOC-VEH-RC-01
  category: 'vehicle_rc' | 'fitness_certificate' | 'transport_permit' | 'puc_certificate' | 'motor_insurance' | 'driving_license' | 'identity_proof' | 'medical_fitness' | 'carrier_incorporation' | 'gst_reg' | 'carrier_liability';
  title: string;
  entityType: 'vehicle' | 'driver' | 'carrier';
  entityId: string;
  entityName: string;
  documentNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate?: string;
  uploadedAt: string;
  uploadedBy: string;
  fileSize: string;
  fileType: string;
  secureFileRef: string;
  status: DocumentVerificationStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  verificationMethod: 'manual_review' | 'gov_portal_api' | 'insurer_api' | 'third_party_verifier';
  rejectionReason?: string;
  notes?: string;
  isMandatory: boolean;
}

export interface ComplianceCheckItem {
  id: string;
  name: string;
  category: 'statutory' | 'insurance' | 'safety' | 'availability' | 'capacity';
  passed: boolean;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  expiryDate?: string;
  correctiveAction?: string;
}

export interface EntityComplianceReport {
  entityType: 'vehicle' | 'driver' | 'carrier';
  entityId: string;
  entityName: string;
  status: ComplianceOutcome;
  complianceScore: number; // 0 - 100
  checks: ComplianceCheckItem[];
  blockingIssues: string[];
  warnings: string[];
  requiredActions: string[];
  evaluatedAt: string;
}

export interface AssignmentEligibilityDetailedResult {
  outcome: AssignmentEligibilityOutcome;
  isEligible: boolean;
  summary: string;
  evaluatedAt: string;
  carrierCheck: { passed: boolean; message: string };
  vehicleCheck: { passed: boolean; message: string; capacityOk: boolean; insuranceOk: boolean; documentsOk: boolean };
  driverCheck: { passed: boolean; message: string; licenseOk: boolean; availabilityOk: boolean };
  checks: ComplianceCheckItem[];
  blockingReasons: string[];
  warnings: string[];
  conditions: string[];
}

export interface FleetNotificationItem {
  id: string;
  timestamp: string;
  type: 'vehicle_verified' | 'vehicle_rejected' | 'driver_verified' | 'driver_rejected' | 'document_expiring' | 'policy_expiring' | 'compliance_alert' | 'assignment_blocked' | 'entity_suspended';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  entityType: 'vehicle' | 'driver' | 'document' | 'insurance' | 'assignment';
  entityId: string;
  isRead: boolean;
  actionTab?: string;
}

export interface FleetDashboardOverviewStats {
  totalVehicles: number;
  verifiedVehicles: number;
  pendingVehicles: number;
  availableVehicles: number;
  assignedVehicles: number;
  inTransitVehicles: number;
  maintenanceVehicles: number;
  suspendedVehicles: number;
  totalDrivers: number;
  verifiedDrivers: number;
  pendingDrivers: number;
  availableDrivers: number;
  assignedDrivers: number;
  onDutyDrivers: number;
  suspendedDrivers: number;
  expiringDocuments30Days: number;
  expiredDocuments: number;
  expiringInsurance30Days: number;
  expiredInsurance: number;
  complianceRatePercent: number;
  activeAssignmentsCount: number;
}
