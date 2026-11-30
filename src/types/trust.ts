// VEXIVON TRUST & PROTECTION SYSTEM TYPES
// Philosophy: "TRUST BEFORE TRANSPORT"

export type CarrierVerificationStatus =
  | 'pending'
  | 'under_review'
  | 'verified'
  | 'conditional_approval'
  | 'rejected'
  | 'suspended'
  | 'expired';

export type DriverVerificationStatus =
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'suspended'
  | 'expired'
  | 'additional_review';

export type VehicleVerificationStatus =
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'suspended'
  | 'expired';

export type DocumentCategory =
  | 'business_registration'
  | 'driving_license'
  | 'vehicle_rc'
  | 'fitness_certificate'
  | 'puc_certificate'
  | 'transport_permit'
  | 'motor_insurance'
  | 'cargo_insurance'
  | 'carrier_liability'
  | 'driver_id_proof'
  | 'safety_background'
  | 'other_compliance';

export type DocumentStatus =
  | 'uploaded'
  | 'pending_verification'
  | 'verified'
  | 'rejected'
  | 'expiring_soon'
  | 'expired'
  | 'superseded';

export type InsuranceCategory =
  | 'motor_third_party_comprehensive'
  | 'cargo_goods_in_transit'
  | 'carrier_legal_liability'
  | 'warehouse_bailee_liability'
  | 'comprehensive_multimodal';

export type InsuranceVerificationStatus =
  | 'pending'
  | 'under_review'
  | 'verified'
  | 'rejected'
  | 'expiring_soon'
  | 'expired'
  | 'suspended';

export type ProtectionTier =
  | 'standard_carrier_liability'
  | 'vexivon_all_risk_cargo_shield'
  | 'cold_chain_spoilage_guarantee'
  | 'high_value_express_secure';

export type ProtectionStatus =
  | 'no_protection'
  | 'protection_available'
  | 'requested'
  | 'pending_verification'
  | 'confirmed'
  | 'rejected'
  | 'expired'
  | 'claim_initiated'
  | 'claim_under_review'
  | 'claim_resolved';

export type EligibilityOutcome =
  | 'eligible'
  | 'eligible_with_conditions'
  | 'ineligible'
  | 'manual_review_required';

export type IncidentType =
  | 'cargo_damage'
  | 'cargo_loss'
  | 'theft'
  | 'vehicle_breakdown'
  | 'delivery_failure'
  | 'safety_incident'
  | 'document_fraud'
  | 'insurance_dispute'
  | 'carrier_misconduct'
  | 'route_deviation';

export type IncidentStatus =
  | 'reported'
  | 'under_review'
  | 'investigation'
  | 'awaiting_information'
  | 'resolved'
  | 'closed';

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export type ClaimType =
  | 'transit_damage'
  | 'total_loss'
  | 'theft_pilferage'
  | 'spoilage_temperature'
  | 'delay_consequential';

export type ClaimStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'awaiting_documentation'
  | 'submitted_to_provider'
  | 'approved'
  | 'rejected'
  | 'settled'
  | 'closed';

export interface VerificationAuditEntry {
  id: string;
  timestamp: string;
  performedBy: string;
  role: string;
  action: string;
  previousStatus?: string;
  newStatus: string;
  reason?: string;
  evidenceRef?: string;
  notes?: string;
}

export interface Carrier {
  id: string; // e.g. CRR-101
  name: string; // e.g. VEXIVON Express Road Fleet, TCI Freight
  legalEntityName: string;
  businessType: 'Proprietorship' | 'Partnership' | 'Private Limited' | 'Public Limited' | 'LLP';
  registrationNumber: string; // CIN or Reg No
  gstin: string;
  panNumber: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  authorizedRepresentative: string;
  contactEmail: string;
  contactPhone: string;
  carrierType: 'in_house' | 'third_party';
  serviceModes: ('road' | 'rail' | 'air' | 'sea')[];
  registeredAt: string;
  verificationStatus: CarrierVerificationStatus;
  verificationDate?: string;
  verifiedBy?: string;
  conditionalNotes?: string;
  rejectionReason?: string;
  suspensionReason?: string;
  suspendedAt?: string;
  statusReason?: string;
  riskScore: number; // 0-100, 100 = pristine
  safetyRating: number; // 1.0 - 5.0
  totalShipmentsCompleted: number;
  onTimeRate: number; // percentage
  claimFreeRate: number; // percentage
  fleetSize: number;
  driverCount: number;
  assignedBranches?: string[];
  auditLog: VerificationAuditEntry[];
}

export interface VerifiedDriver {
  id: string; // e.g. DRV-104
  carrierId: string;
  carrierName: string;
  fullName: string;
  phone: string;
  email?: string;
  identityNumberMasked: string; // Aadhaar / Gov ID e.g. "•••• •••• 9924"
  identityStatus: 'pending' | 'verified' | 'rejected';
  drivingLicenseNumber: string; // e.g. DL-04201889201
  licenseCategory: string; // e.g. HMV Commercial Heavy Transport
  licenseValidity: string; // YYYY-MM-DD
  licenseVerificationSource: string; // e.g. Parivahan Sarathi NSDL API
  backgroundCheckStatus: 'pending' | 'cleared' | 'flagged' | 'under_review';
  backgroundCheckDate?: string;
  backgroundCheckProvider?: string;
  verificationStatus: DriverVerificationStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
  suspensionReason?: string;
  reviewerNotes?: string;
  assignedVehiclePlate?: string;
  experienceYears: number;
  safetyRating: number;
  incidentCount: number;
  auditLog: VerificationAuditEntry[];
}

export interface VerifiedVehicle {
  id: string; // e.g. VEH-101
  carrierId: string;
  carrierName: string;
  plateNumber: string; // e.g. RJ-14-GA-8820
  makeModel: string;
  type: string;
  capacityKg: number;
  capacityCbm: number;
  chassisNumberMasked: string; // e.g. "••••••••••4812"
  engineNumberMasked: string;
  ownershipType: 'owned' | 'leased' | 'authorized_attached';
  rcStatus: 'verified' | 'pending' | 'rejected';
  fitnessExpiry: string; // YYYY-MM-DD
  pucExpiry: string; // YYYY-MM-DD
  nationalPermitExpiry: string; // YYYY-MM-DD
  motorInsuranceExpiry: string; // YYYY-MM-DD
  verificationStatus: VehicleVerificationStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
  reviewerNotes?: string;
  assignedDriverId?: string;
  assignedDriverName?: string;
  auditLog: VerificationAuditEntry[];
}

export interface ComplianceDocument {
  id: string; // e.g. DOC-2026-081
  category: DocumentCategory;
  title: string;
  entityType: 'carrier' | 'driver' | 'vehicle' | 'shipment' | 'insurance' | 'claim';
  entityId: string;
  entityName: string;
  documentNumber: string;
  issueDate: string;
  expiryDate?: string;
  uploadedAt: string;
  uploadedBy: string;
  fileSize: string;
  fileType: string;
  secureFileRef: string; // Safe tokenized reference, not plain URL
  status: DocumentStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  verificationMethod: 'manual_review' | 'gov_portal_api' | 'insurer_api' | 'third_party_verifier';
  rejectionReason?: string;
  notes?: string;
  version: number;
  isMandatory: boolean;
}

export interface InsurancePolicy {
  id: string; // e.g. INS-2026-4401
  category: InsuranceCategory;
  insurerName: string;
  policyNumber: string;
  entityType: 'carrier' | 'vehicle' | 'shipment';
  entityId: string;
  entityName: string;
  coverageLimitInr: number;
  deductibleInr: number;
  startDate: string;
  expiryDate: string;
  coverageScope: string;
  exclusions: string[];
  verificationStatus: InsuranceVerificationStatus;
  verificationSource: 'insurer_api_direct' | 'irda_portal' | 'authorized_broker' | 'manual_underwriter_review';
  verifiedAt?: string;
  verifiedBy?: string;
  verificationNotes?: string;
  documentId?: string;
}

export interface ShipmentProtection {
  id: string; // e.g. PROT-2026-9081
  shipmentId: string;
  declaredValueInr: number;
  cargoCategory: string;
  tier: ProtectionTier;
  tierName: string;
  coverageAmountInr: number;
  protectionFeeInr: number;
  provider: string;
  certificateNumber: string;
  status: ProtectionStatus;
  startDate: string;
  endDate: string;
  deductibleInr: number;
  termsUrl?: string;
  claimId?: string;
}

export interface EligibilityCheckItem {
  id: string;
  name: string;
  category: 'carrier' | 'driver' | 'vehicle' | 'insurance' | 'compliance' | 'capacity';
  passed: boolean;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  expiryDate?: string;
}

export interface EligibilityEvaluationRequest {
  shipmentId: string;
  carrierId?: string;
  carrierName: string;
  carrierType: 'in_house' | 'third_party';
  mode: 'road' | 'rail' | 'air' | 'sea';
  vehiclePlate?: string;
  driverId?: string;
  cargoWeightKg: number;
  cargoVolumeCbm?: number;
  isHazardous?: boolean;
  isTemperatureControlled?: boolean;
}

export interface EligibilityResult {
  outcome: EligibilityOutcome;
  isEligible: boolean;
  summary: string;
  evaluatedAt: string;
  checks: EligibilityCheckItem[];
  blockingReasons: string[];
  warnings: string[];
  conditions: string[];
}

export interface TrustIncident {
  id: string; // e.g. INC-2026-031
  shipmentId: string;
  carrierId: string;
  carrierName: string;
  vehiclePlate?: string;
  driverName?: string;
  type: IncidentType;
  severity: IncidentSeverity;
  title: string;
  description: string;
  location: string;
  occurredAt: string;
  reportedBy: string;
  reportedAt: string;
  status: IncidentStatus;
  assignedInvestigator?: string;
  evidenceFiles: { name: string; size: string; ref: string }[];
  investigationNotes: string[];
  resolutionSummary?: string;
  claimId?: string;
  timeline: { timestamp: string; actor: string; action: string; note: string }[];
}

export interface ProtectionClaim {
  id: string; // e.g. CLM-2026-004
  claimReference: string;
  shipmentId: string;
  incidentId?: string;
  claimantName: string;
  claimantEmail: string;
  claimantPhone: string;
  carrierId: string;
  carrierName: string;
  insurerName: string;
  policyReference: string;
  claimType: ClaimType;
  claimedAmountInr: number;
  approvedAmountInr?: number;
  deductibleInr: number;
  submittedAt: string;
  status: ClaimStatus;
  assignedReviewer: string;
  evidenceDocuments: { title: string; docNumber: string; fileRef: string }[];
  resolutionDate?: string;
  settlementReference?: string;
  timeline: { timestamp: string; actor: string; action: string; note: string }[];
}

export interface TrustExpiryAlert {
  id: string;
  entityType: 'carrier' | 'driver' | 'vehicle' | 'insurance' | 'document';
  entityId: string;
  entityName: string;
  documentTitle: string;
  expiryDate: string;
  daysRemaining: number;
  alertLevel: '30_days' | '15_days' | '7_days' | '3_days' | 'expired';
  isAcknowledged: boolean;
  blocksAssignment: boolean;
}
