// VEXIVON FLEET COMPLIANCE ENGINE
// Authoritative rules engine for Carrier, Vehicle, and Driver compliance evaluation
// "TRUST BEFORE TRANSPORT" Architecture

import type {
  FleetVehicle,
  FleetDriverFull,
  FleetInsurancePolicy,
  FleetDocument,
  EntityComplianceReport,
  ComplianceCheckItem,
  ComplianceOutcome,
  AssignmentEligibilityDetailedResult,
  AssignmentEligibilityOutcome,
} from '../types/fleet';
import { getFleetVehicles, getFleetDrivers } from '../data/mockFleet';
import { getCarriers } from '../data/mockTrust';

/**
 * Evaluates the statutory and operational compliance of a commercial vehicle.
 */
export function evaluateVehicleCompliance(
  vehicle: FleetVehicle,
  _documents?: FleetDocument[],
  _policies?: FleetInsurancePolicy[]
): EntityComplianceReport {
  const evaluatedAt = new Date().toISOString();
  const checks: ComplianceCheckItem[] = [];
  const blockingIssues: string[] = [];
  const warnings: string[] = [];

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 86400000);

  // 1. Administrative Verification Status
  if (vehicle.verificationStatus === 'suspended') {
    checks.push({
      id: 'CHK-VEH-SUSP',
      name: 'Administrative Suspension',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `Vehicle is administratively SUSPENDED: ${vehicle.suspensionReason || 'Compliance hold active'}.`,
      correctiveAction: 'Resolve suspension with Fleet Compliance Desk prior to any freight movement.',
    });
    blockingIssues.push(`Vehicle ${vehicle.plateNumber} is suspended: ${vehicle.suspensionReason || 'Compliance enforcement'}`);
  } else if (vehicle.verificationStatus === 'rejected') {
    checks.push({
      id: 'CHK-VEH-REJ',
      name: 'Onboarding Approval',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `Vehicle onboarding was REJECTED: ${vehicle.rejectionReason || 'Failed verification standards'}.`,
      correctiveAction: 'Resubmit corrected vehicle credentials and registration certificate for re-inspection.',
    });
    blockingIssues.push(`Vehicle ${vehicle.plateNumber} was rejected.`);
  } else if (vehicle.verificationStatus === 'pending') {
    checks.push({
      id: 'CHK-VEH-PEND',
      name: 'Onboarding Review Status',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: 'Vehicle verification is PENDING review by the compliance team.',
      correctiveAction: 'Awaiting administrator verification and terminal inspection.',
    });
    blockingIssues.push(`Vehicle ${vehicle.plateNumber} verification is pending.`);
  } else if (vehicle.verificationStatus === 'conditional') {
    checks.push({
      id: 'CHK-VEH-COND',
      name: 'Conditional Authorization',
      category: 'statutory',
      passed: true,
      severity: 'warning',
      message: `Vehicle has CONDITIONAL approval: ${vehicle.conditionalNotes || 'Restricted corridor operations'}.`,
      correctiveAction: 'Ensure operation remains strictly within authorized corridors and conditions.',
    });
    warnings.push(`Conditional Approval: ${vehicle.conditionalNotes || 'Verify route authorization'}`);
  } else {
    checks.push({
      id: 'CHK-VEH-VERIF',
      name: 'Vehicle Onboarding Verification',
      category: 'statutory',
      passed: true,
      severity: 'info',
      message: `Vehicle verified by ${vehicle.verifiedBy || 'Compliance Desk'}.`,
    });
  }

  // 2. Registration Certificate (RC) Validity
  const rcExp = new Date(vehicle.rcExpiry);
  if (rcExp < now) {
    checks.push({
      id: 'CHK-VEH-RC',
      name: 'Registration Certificate (RC)',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `RC expired on ${vehicle.rcExpiry}.`,
      expiryDate: vehicle.rcExpiry,
      correctiveAction: 'Renew RC at relevant RTO before road operation.',
    });
    blockingIssues.push(`Vehicle RC expired on ${vehicle.rcExpiry}`);
  } else if (rcExp <= thirtyDaysFromNow) {
    checks.push({
      id: 'CHK-VEH-RC',
      name: 'Registration Certificate (RC)',
      category: 'statutory',
      passed: true,
      severity: 'warning',
      message: `RC expiring soon on ${vehicle.rcExpiry}.`,
      expiryDate: vehicle.rcExpiry,
      correctiveAction: 'Initiate RC renewal with transport department.',
    });
    warnings.push(`RC expiring soon (${vehicle.rcExpiry})`);
  } else {
    checks.push({
      id: 'CHK-VEH-RC',
      name: 'Registration Certificate (RC)',
      category: 'statutory',
      passed: true,
      severity: 'info',
      message: `RC valid until ${vehicle.rcExpiry}.`,
      expiryDate: vehicle.rcExpiry,
    });
  }

  // 3. Fitness Certificate (Form 38)
  const fitExp = new Date(vehicle.fitnessExpiry);
  if (fitExp < now) {
    checks.push({
      id: 'CHK-VEH-FIT',
      name: 'Certificate of Fitness',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `Fitness Certificate EXPIRED on ${vehicle.fitnessExpiry}. Vehicle is legally unfit for carriage.`,
      expiryDate: vehicle.fitnessExpiry,
      correctiveAction: 'Schedule vehicle fitness inspection at authorized testing station.',
    });
    blockingIssues.push(`Fitness Certificate expired on ${vehicle.fitnessExpiry}`);
  } else if (fitExp <= thirtyDaysFromNow) {
    checks.push({
      id: 'CHK-VEH-FIT',
      name: 'Certificate of Fitness',
      category: 'statutory',
      passed: true,
      severity: 'warning',
      message: `Fitness Certificate expiring soon on ${vehicle.fitnessExpiry}.`,
      expiryDate: vehicle.fitnessExpiry,
      correctiveAction: 'Book fitness renewal slot prior to expiration.',
    });
    warnings.push(`Fitness Certificate expiring soon (${vehicle.fitnessExpiry})`);
  } else {
    checks.push({
      id: 'CHK-VEH-FIT',
      name: 'Certificate of Fitness',
      category: 'statutory',
      passed: true,
      severity: 'info',
      message: `Fitness Certificate valid until ${vehicle.fitnessExpiry}.`,
      expiryDate: vehicle.fitnessExpiry,
    });
  }

  // 4. National / State Goods Carriage Permit
  const prmExp = new Date(vehicle.permitExpiry);
  if (prmExp < now) {
    checks.push({
      id: 'CHK-VEH-PRM',
      name: 'Goods Carriage Permit',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `${vehicle.permitType} EXPIRED on ${vehicle.permitExpiry}. Interstate/intrastate carriage prohibited.`,
      expiryDate: vehicle.permitExpiry,
      correctiveAction: 'Pay national/state permit composite fees and upload validated permit.',
    });
    blockingIssues.push(`Permit expired on ${vehicle.permitExpiry}`);
  } else if (prmExp <= thirtyDaysFromNow) {
    checks.push({
      id: 'CHK-VEH-PRM',
      name: 'Goods Carriage Permit',
      category: 'statutory',
      passed: true,
      severity: 'warning',
      message: `${vehicle.permitType} expires in ${Math.ceil((prmExp.getTime() - now.getTime()) / 86400000)} days (${vehicle.permitExpiry}).`,
      expiryDate: vehicle.permitExpiry,
      correctiveAction: 'Renew commercial carriage permit.',
    });
    warnings.push(`Carriage permit expires in ${Math.ceil((prmExp.getTime() - now.getTime()) / 86400000)} days`);
  } else {
    checks.push({
      id: 'CHK-VEH-PRM',
      name: 'Goods Carriage Permit',
      category: 'statutory',
      passed: true,
      severity: 'info',
      message: `${vehicle.permitType} valid until ${vehicle.permitExpiry}.`,
      expiryDate: vehicle.permitExpiry,
    });
  }

  // 5. Motor Insurance Policy
  const insExp = new Date(vehicle.motorInsuranceExpiry);
  if (insExp < now) {
    checks.push({
      id: 'CHK-VEH-INS',
      name: 'Commercial Motor Insurance',
      category: 'insurance',
      passed: false,
      severity: 'critical',
      message: `Motor Insurance EXPIRED on ${vehicle.motorInsuranceExpiry}. Vehicle is uninsured.`,
      expiryDate: vehicle.motorInsuranceExpiry,
      correctiveAction: 'Renew comprehensive commercial motor policy immediately.',
    });
    blockingIssues.push(`Motor Insurance expired on ${vehicle.motorInsuranceExpiry}`);
  } else if (insExp <= thirtyDaysFromNow) {
    checks.push({
      id: 'CHK-VEH-INS',
      name: 'Commercial Motor Insurance',
      category: 'insurance',
      passed: true,
      severity: 'warning',
      message: `Motor Insurance expires in ${Math.ceil((insExp.getTime() - now.getTime()) / 86400000)} days (${vehicle.motorInsuranceExpiry}).`,
      expiryDate: vehicle.motorInsuranceExpiry,
      correctiveAction: 'Process insurance renewal premium.',
    });
    warnings.push(`Motor Insurance expiring soon (${vehicle.motorInsuranceExpiry})`);
  } else {
    checks.push({
      id: 'CHK-VEH-INS',
      name: 'Commercial Motor Insurance',
      category: 'insurance',
      passed: true,
      severity: 'info',
      message: `Motor Insurance (${vehicle.motorInsuranceProvider}) valid until ${vehicle.motorInsuranceExpiry}.`,
      expiryDate: vehicle.motorInsuranceExpiry,
    });
  }

  // 6. Pollution Under Control (PUC) Certificate
  const pucExp = new Date(vehicle.pucExpiry);
  if (pucExp < now) {
    checks.push({
      id: 'CHK-VEH-PUC',
      name: 'Pollution Under Control (PUC)',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `PUC Certificate expired on ${vehicle.pucExpiry}.`,
      expiryDate: vehicle.pucExpiry,
      correctiveAction: 'Undergo emissions testing at authorized center.',
    });
    blockingIssues.push(`PUC Certificate expired on ${vehicle.pucExpiry}`);
  } else {
    checks.push({
      id: 'CHK-VEH-PUC',
      name: 'Pollution Under Control (PUC)',
      category: 'statutory',
      passed: true,
      severity: 'info',
      message: `PUC Certificate valid until ${vehicle.pucExpiry}.`,
      expiryDate: vehicle.pucExpiry,
    });
  }

  // 7. Operational Availability Status
  if (vehicle.availability === 'in_transit') {
    checks.push({
      id: 'CHK-VEH-AVAIL',
      name: 'Operational Availability',
      category: 'availability',
      passed: false,
      severity: 'warning',
      message: `Vehicle is currently IN TRANSIT on shipment ${vehicle.currentShipmentId || 'active consignment'}.`,
      correctiveAction: 'Wait for current consignment delivery before dispatching on next trip.',
    });
    warnings.push(`Vehicle currently in-transit on shipment ${vehicle.currentShipmentId || 'en-route'}`);
  } else if (vehicle.availability === 'maintenance') {
    checks.push({
      id: 'CHK-VEH-AVAIL',
      name: 'Operational Availability',
      category: 'availability',
      passed: false,
      severity: 'critical',
      message: 'Vehicle is currently under MAINTENANCE / DEPOT SERVICE.',
      correctiveAction: 'Await maintenance completion and mechanic release sign-off.',
    });
    blockingIssues.push('Vehicle currently undergoing depot maintenance.');
  } else if (vehicle.availability === 'suspended') {
    checks.push({
      id: 'CHK-VEH-AVAIL',
      name: 'Operational Availability',
      category: 'availability',
      passed: false,
      severity: 'critical',
      message: 'Vehicle availability is locked as SUSPENDED.',
      correctiveAction: 'Clear compliance suspensions.',
    });
    blockingIssues.push('Vehicle availability is suspended.');
  } else {
    checks.push({
      id: 'CHK-VEH-AVAIL',
      name: 'Operational Availability',
      category: 'availability',
      passed: true,
      severity: 'info',
      message: 'Vehicle is ready and available for assignment.',
    });
  }

  // Calculate Status & Score
  let status: ComplianceOutcome = 'COMPLIANT';
  if (blockingIssues.length > 0) {
    status = vehicle.verificationStatus === 'pending' ? 'PENDING_REVIEW' : 'NON_COMPLIANT';
  } else if (warnings.length > 0) {
    status = 'COMPLIANT_WITH_CONDITIONS';
  }

  const passedCount = checks.filter(c => c.passed).length;
  const complianceScore = checks.length > 0 ? Math.round((passedCount / checks.length) * 100) : 100;

  return {
    entityType: 'vehicle',
    entityId: vehicle.id,
    entityName: `${vehicle.make} ${vehicle.model} (${vehicle.plateNumber})`,
    status,
    complianceScore,
    checks,
    blockingIssues,
    warnings,
    requiredActions: [...blockingIssues, ...warnings],
    evaluatedAt,
  };
}

/**
 * Evaluates the statutory and operational compliance of a commercial driver.
 */
export function evaluateDriverCompliance(
  driver: FleetDriverFull,
  _documents?: FleetDocument[]
): EntityComplianceReport {
  const evaluatedAt = new Date().toISOString();
  const checks: ComplianceCheckItem[] = [];
  const blockingIssues: string[] = [];
  const warnings: string[] = [];

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 86400000);

  // 1. Verification Status
  if (driver.verificationStatus === 'suspended') {
    checks.push({
      id: 'CHK-DRV-SUSP',
      name: 'Driver Administrative Suspension',
      category: 'safety',
      passed: false,
      severity: 'critical',
      message: `Driver is administratively SUSPENDED: ${driver.suspensionReason || 'Safety compliance review'}.`,
      correctiveAction: 'Complete incident inquiry and safety review before releasing driver.',
    });
    blockingIssues.push(`Driver ${driver.fullName} is suspended: ${driver.suspensionReason || 'Safety hold'}`);
  } else if (driver.verificationStatus === 'rejected') {
    checks.push({
      id: 'CHK-DRV-REJ',
      name: 'Driver Verification Approval',
      category: 'safety',
      passed: false,
      severity: 'critical',
      message: `Driver verification was REJECTED: ${driver.rejectionReason || 'Failed verification checks'}.`,
      correctiveAction: 'Driver ineligible for platform freight operations.',
    });
    blockingIssues.push(`Driver ${driver.fullName} was rejected.`);
  } else if (driver.verificationStatus === 'pending') {
    checks.push({
      id: 'CHK-DRV-PEND',
      name: 'Driver Onboarding Status',
      category: 'safety',
      passed: false,
      severity: 'critical',
      message: 'Driver credentials review is PENDING approval.',
      correctiveAction: 'Submit complete DL, Aadhaar, and background check records for review.',
    });
    blockingIssues.push(`Driver ${driver.fullName} verification is pending.`);
  } else if (driver.verificationStatus === 'conditional') {
    checks.push({
      id: 'CHK-DRV-COND',
      name: 'Conditional Driver Clearance',
      category: 'safety',
      passed: true,
      severity: 'warning',
      message: `Driver operating under conditional clearance: ${driver.reviewerNotes || 'Standard route monitoring'}.`,
    });
    warnings.push(`Driver conditional status: ${driver.reviewerNotes || 'Monitor driving shifts'}`);
  } else {
    checks.push({
      id: 'CHK-DRV-VERIF',
      name: 'Driver Credential Verification',
      category: 'safety',
      passed: true,
      severity: 'info',
      message: `Driver verified by ${driver.verifiedBy || 'Safety Officer'}.`,
    });
  }

  // 2. Driving Licence Validity
  const dlExp = new Date(driver.licenseExpiry);
  if (dlExp < now) {
    checks.push({
      id: 'CHK-DRV-DL',
      name: 'Commercial Driving Licence (DL)',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `Driving licence ${driver.drivingLicenseNumber} EXPIRED on ${driver.licenseExpiry}. Driving prohibited.`,
      expiryDate: driver.licenseExpiry,
      correctiveAction: 'Renew commercial licence at RTO.',
    });
    blockingIssues.push(`Driving licence expired on ${driver.licenseExpiry}`);
  } else if (dlExp <= thirtyDaysFromNow) {
    checks.push({
      id: 'CHK-DRV-DL',
      name: 'Commercial Driving Licence (DL)',
      category: 'statutory',
      passed: true,
      severity: 'warning',
      message: `Driving licence expires in ${Math.ceil((dlExp.getTime() - now.getTime()) / 86400000)} days (${driver.licenseExpiry}).`,
      expiryDate: driver.licenseExpiry,
      correctiveAction: 'Initiate licence renewal.',
    });
    warnings.push(`Driving licence expiring soon (${driver.licenseExpiry})`);
  } else {
    checks.push({
      id: 'CHK-DRV-DL',
      name: 'Commercial Driving Licence (DL)',
      category: 'statutory',
      passed: true,
      severity: 'info',
      message: `Licence ${driver.drivingLicenseNumber} (${driver.licenseClass}) valid until ${driver.licenseExpiry}.`,
      expiryDate: driver.licenseExpiry,
    });
  }

  // 3. Medical Fitness
  const medExp = new Date(driver.medicalFitnessExpiry);
  if (medExp < now) {
    checks.push({
      id: 'CHK-DRV-MED',
      name: 'Medical Fitness Certificate (Form 1A)',
      category: 'safety',
      passed: false,
      severity: 'critical',
      message: `Medical fitness certificate expired on ${driver.medicalFitnessExpiry}.`,
      expiryDate: driver.medicalFitnessExpiry,
      correctiveAction: 'Undergo medical examination by registered physician.',
    });
    blockingIssues.push(`Medical fitness expired on ${driver.medicalFitnessExpiry}`);
  } else if (medExp <= thirtyDaysFromNow) {
    checks.push({
      id: 'CHK-DRV-MED',
      name: 'Medical Fitness Certificate (Form 1A)',
      category: 'safety',
      passed: true,
      severity: 'warning',
      message: `Medical fitness renewal due on ${driver.medicalFitnessExpiry}.`,
      expiryDate: driver.medicalFitnessExpiry,
    });
    warnings.push(`Medical fitness expiring soon (${driver.medicalFitnessExpiry})`);
  } else {
    checks.push({
      id: 'CHK-DRV-MED',
      name: 'Medical Fitness Certificate (Form 1A)',
      category: 'safety',
      passed: true,
      severity: 'info',
      message: `Medical fitness certified until ${driver.medicalFitnessExpiry}.`,
      expiryDate: driver.medicalFitnessExpiry,
    });
  }

  // 4. Background Verification Status
  if (driver.backgroundCheckStatus === 'flagged') {
    checks.push({
      id: 'CHK-DRV-BG',
      name: 'Background Verification Record',
      category: 'safety',
      passed: false,
      severity: 'critical',
      message: 'Background verification has FLAGGED safety/challan concerns.',
      correctiveAction: 'Conduct secondary security review.',
    });
    blockingIssues.push('Driver background verification is flagged.');
  } else if (driver.backgroundCheckStatus === 'under_review') {
    checks.push({
      id: 'CHK-DRV-BG',
      name: 'Background Verification Record',
      category: 'safety',
      passed: true,
      severity: 'warning',
      message: 'Background verification is currently under review.',
    });
    warnings.push('Background check under review.');
  } else {
    checks.push({
      id: 'CHK-DRV-BG',
      name: 'Background Verification Record',
      category: 'safety',
      passed: true,
      severity: 'info',
      message: 'Background check cleared with verified identity credentials.',
    });
  }

  // 5. Driver Availability
  if (driver.availability === 'on_duty') {
    checks.push({
      id: 'CHK-DRV-AVAIL',
      name: 'Driver Duty Availability',
      category: 'availability',
      passed: false,
      severity: 'warning',
      message: `Driver is currently ON DUTY for shipment ${driver.currentShipmentId || 'active run'}. Overlapping dispatches prohibited.`,
      correctiveAction: 'Complete current run before reassigning.',
    });
    warnings.push(`Driver currently on duty on shipment ${driver.currentShipmentId || 'active'}`);
  } else if (driver.availability === 'suspended' || driver.availability === 'unavailable') {
    checks.push({
      id: 'CHK-DRV-AVAIL',
      name: 'Driver Duty Availability',
      category: 'availability',
      passed: false,
      severity: 'critical',
      message: `Driver status is ${driver.availability.toUpperCase()}.`,
      correctiveAction: 'Clear driver availability block.',
    });
    blockingIssues.push(`Driver status is ${driver.availability}`);
  } else {
    checks.push({
      id: 'CHK-DRV-AVAIL',
      name: 'Driver Duty Availability',
      category: 'availability',
      passed: true,
      severity: 'info',
      message: 'Driver is available for assignment.',
    });
  }

  let status: ComplianceOutcome = 'COMPLIANT';
  if (blockingIssues.length > 0) {
    status = driver.verificationStatus === 'pending' ? 'PENDING_REVIEW' : 'NON_COMPLIANT';
  } else if (warnings.length > 0) {
    status = 'COMPLIANT_WITH_CONDITIONS';
  }

  const passedCount = checks.filter(c => c.passed).length;
  const complianceScore = checks.length > 0 ? Math.round((passedCount / checks.length) * 100) : 100;

  return {
    entityType: 'driver',
    entityId: driver.id,
    entityName: driver.fullName,
    status,
    complianceScore,
    checks,
    blockingIssues,
    warnings,
    requiredActions: [...blockingIssues, ...warnings],
    evaluatedAt,
  };
}

/**
 * Authoritative Shipment Assignment Eligibility Evaluation.
 * Integrates Vehicle, Driver, Carrier, Insurance, Capacity, and Overlap checks.
 */
export function evaluateFleetShipmentAssignment(req: {
  shipmentId: string;
  carrierId?: string;
  carrierName: string;
  vehiclePlate?: string;
  driverId?: string;
  cargoWeightKg: number;
  cargoVolumeCbm?: number;
  isHazardous?: boolean;
  isTemperatureControlled?: boolean;
}): AssignmentEligibilityDetailedResult {
  const evaluatedAt = new Date().toISOString();
  const checks: ComplianceCheckItem[] = [];
  const blockingReasons: string[] = [];
  const warnings: string[] = [];
  const conditions: string[] = [];

  let carrierOk = true;
  let vehicleOk = true;
  let driverOk = true;

  // 1. CARRIER EVALUATION
  const allCarriers = getCarriers();
  const carrier = allCarriers.find(
    c => c.id === req.carrierId || c.name.toLowerCase().trim() === req.carrierName.toLowerCase().trim()
  ) || allCarriers[0];

  if (!carrier) {
    carrierOk = false;
    checks.push({
      id: 'CHK-ASN-CRR-EXIST',
      name: 'Carrier Trust Registration',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `Carrier "${req.carrierName}" is not registered on VEXIVON Trust Network.`,
    });
    blockingReasons.push(`Unregistered carrier: ${req.carrierName}`);
  } else if (carrier.verificationStatus === 'suspended') {
    carrierOk = false;
    checks.push({
      id: 'CHK-ASN-CRR-SUSP',
      name: 'Carrier Operating Standing',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: `Carrier is SUSPENDED: ${carrier.suspensionReason || 'Compliance block'}.`,
    });
    blockingReasons.push(`Carrier "${carrier.name}" is suspended: ${carrier.suspensionReason || 'Compliance enforcement'}`);
  } else {
    checks.push({
      id: 'CHK-ASN-CRR-OK',
      name: 'Carrier Trust Status',
      category: 'statutory',
      passed: true,
      severity: 'info',
      message: `Carrier "${carrier.name}" verified (Risk Score: ${carrier.riskScore}/100).`,
    });
  }

  // 2. VEHICLE EVALUATION
  let capacityOk = true;
  let vehicleInsuranceOk = true;
  let vehicleDocsOk = true;

  if (!req.vehiclePlate) {
    vehicleOk = false;
    checks.push({
      id: 'CHK-ASN-VEH-MISSING',
      name: 'Vehicle Plate Assignment',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: 'No commercial vehicle plate assigned to shipment.',
    });
    blockingReasons.push('Please select a commercial freight vehicle.');
  } else {
    const allVehicles = getFleetVehicles();
    const cleanPlate = req.vehiclePlate.toUpperCase().replace(/\s+/g, '');
    const vehicle = allVehicles.find(v => v.plateNumber.toUpperCase().replace(/\s+/g, '') === cleanPlate);

    if (!vehicle) {
      vehicleOk = false;
      checks.push({
        id: 'CHK-ASN-VEH-EXIST',
        name: 'Vehicle Roster Check',
        category: 'statutory',
        passed: false,
        severity: 'critical',
        message: `Vehicle "${req.vehiclePlate}" is not registered in the verified fleet registry.`,
      });
      blockingReasons.push(`Unregistered vehicle: ${req.vehiclePlate}`);
    } else {
      const vComp = evaluateVehicleCompliance(vehicle);

      // Check if vehicle has blocking compliance issues (expired RC, Fitness, Permit, Insurance, or Suspended)
      if (vComp.blockingIssues.length > 0) {
        vehicleOk = false;
        vComp.blockingIssues.forEach(issue => blockingReasons.push(issue));
      }
      if (vComp.warnings.length > 0) {
        vComp.warnings.forEach(w => warnings.push(w));
      }
      checks.push(...vComp.checks);

      // Capacity Check
      if (vehicle.capacityKg < req.cargoWeightKg) {
        capacityOk = false;
        vehicleOk = false;
        checks.push({
          id: 'CHK-ASN-VEH-CAP',
          name: 'Payload Capacity Verification',
          category: 'capacity',
          passed: false,
          severity: 'critical',
          message: `OVERLOAD HAZARD: Consignment weight (${req.cargoWeightKg.toLocaleString()} KG) exceeds vehicle rated capacity (${vehicle.capacityKg.toLocaleString()} KG) by ${(req.cargoWeightKg - vehicle.capacityKg).toLocaleString()} KG.`,
          correctiveAction: 'Select a higher-tonnage vehicle (e.g. Multi-Axle HCV or Trailer).',
        });
        blockingReasons.push(`Payload overload: Cargo weight (${req.cargoWeightKg} kg) exceeds vehicle payload limit (${vehicle.capacityKg} kg)`);
      } else {
        checks.push({
          id: 'CHK-ASN-VEH-CAP',
          name: 'Payload Capacity Verification',
          category: 'capacity',
          passed: true,
          severity: 'info',
          message: `Payload verified: Cargo (${req.cargoWeightKg.toLocaleString()} KG) is within rated capacity (${vehicle.capacityKg.toLocaleString()} KG). Utilization: ${Math.round((req.cargoWeightKg / vehicle.capacityKg) * 100)}%.`,
        });
      }

      // Special suitability checks
      if (req.isTemperatureControlled && vehicle.type !== 'Refrigerated Trucks') {
        vehicleOk = false;
        checks.push({
          id: 'CHK-ASN-VEH-REEF',
          name: 'Cold-Chain Reefer Requirement',
          category: 'capacity',
          passed: false,
          severity: 'critical',
          message: `Temperature-controlled perishable cargo requires a Refrigerated Truck (current: ${vehicle.type}).`,
        });
        blockingReasons.push('Perishable cargo requires a refrigerated vehicle (Reefer).');
      }

      // Availability Overlap Check: Cannot assign if already on an active shipment
      if (vehicle.currentShipmentId && vehicle.currentShipmentId !== req.shipmentId && vehicle.availability === 'in_transit') {
        vehicleOk = false;
        checks.push({
          id: 'CHK-ASN-VEH-OVERLAP',
          name: 'Vehicle Conflict Check',
          category: 'availability',
          passed: false,
          severity: 'critical',
          message: `CONFLICT: Vehicle ${vehicle.plateNumber} is already in-transit on active shipment ${vehicle.currentShipmentId}. Overlapping dispatches prohibited.`,
        });
        blockingReasons.push(`Vehicle conflict: ${vehicle.plateNumber} is currently assigned to shipment ${vehicle.currentShipmentId}`);
      }
    }
  }

  // 3. DRIVER EVALUATION
  let licenseOk = true;
  let driverAvailOk = true;

  if (!req.driverId) {
    driverOk = false;
    checks.push({
      id: 'CHK-ASN-DRV-MISSING',
      name: 'Driver Assignment',
      category: 'statutory',
      passed: false,
      severity: 'critical',
      message: 'No commercial driver selected for dispatch.',
    });
    blockingReasons.push('Please select a verified driver.');
  } else {
    const allDrivers = getFleetDrivers();
    const driver = allDrivers.find(d => d.id === req.driverId || d.fullName.toLowerCase().trim() === req.driverId?.toLowerCase().trim());

    if (!driver) {
      driverOk = false;
      checks.push({
        id: 'CHK-ASN-DRV-EXIST',
        name: 'Driver Roster Check',
        category: 'statutory',
        passed: false,
        severity: 'critical',
        message: `Driver "${req.driverId}" is not in the verified driver roster.`,
      });
      blockingReasons.push(`Unregistered driver: ${req.driverId}`);
    } else {
      const dComp = evaluateDriverCompliance(driver);

      if (dComp.blockingIssues.length > 0) {
        driverOk = false;
        dComp.blockingIssues.forEach(issue => blockingReasons.push(issue));
      }
      if (dComp.warnings.length > 0) {
        dComp.warnings.forEach(w => warnings.push(w));
      }
      checks.push(...dComp.checks);

      // Hazardous cargo licence endorsement check
      if (req.isHazardous && driver.licenseClass !== 'Hazardous Goods Transport Endorsement') {
        licenseOk = false;
        driverOk = false;
        checks.push({
          id: 'CHK-ASN-DRV-HAZ',
          name: 'Hazardous Goods Licence Endorsement',
          category: 'statutory',
          passed: false,
          severity: 'critical',
          message: `Hazardous cargo carriage requires a Driver with Hazardous Goods Endorsement (Current: ${driver.licenseClass}).`,
        });
        blockingReasons.push('Driver lacks mandatory Hazardous Materials Endorsement on driving licence.');
      }

      // Driver Duty Conflict Check
      if (driver.currentShipmentId && driver.currentShipmentId !== req.shipmentId && driver.availability === 'on_duty') {
        driverAvailOk = false;
        driverOk = false;
        checks.push({
          id: 'CHK-ASN-DRV-OVERLAP',
          name: 'Driver Roster Conflict',
          category: 'availability',
          passed: false,
          severity: 'critical',
          message: `CONFLICT: Driver ${driver.fullName} is currently ON DUTY for active consignment ${driver.currentShipmentId}. Overlapping assignments prohibited.`,
        });
        blockingReasons.push(`Driver conflict: ${driver.fullName} is currently active on shipment ${driver.currentShipmentId}`);
      }
    }
  }

  // Determine overall outcome
  let outcome: AssignmentEligibilityOutcome = 'ELIGIBLE';
  const isEligible = blockingReasons.length === 0;

  if (blockingReasons.length > 0) {
    outcome = 'BLOCKED';
  } else if (warnings.length > 0) {
    outcome = 'ELIGIBLE_WITH_CONDITIONS';
  }

  const summary = isEligible
    ? outcome === 'ELIGIBLE_WITH_CONDITIONS'
      ? 'Consignment is ELIGIBLE with operational conditions. Review advisory notes before departure.'
      : 'Consignment is fully ELIGIBLE for immediate departure under VEXIVON Trust Before Transport compliance.'
    : `Assignment BLOCKED: ${blockingReasons.length} critical compliance failure(s) prevent departure.`;

  return {
    outcome,
    isEligible,
    summary,
    evaluatedAt,
    carrierCheck: {
      passed: carrierOk,
      message: carrierOk ? 'Carrier verified and standing in good compliance.' : 'Carrier compliance hold active.',
    },
    vehicleCheck: {
      passed: vehicleOk,
      message: vehicleOk ? 'Vehicle passed statutory roadworthiness and payload audit.' : 'Vehicle failed compliance/payload requirements.',
      capacityOk,
      insuranceOk: vehicleInsuranceOk,
      documentsOk: vehicleDocsOk,
    },
    driverCheck: {
      passed: driverOk,
      message: driverOk ? 'Driver certified with valid driving credentials and medical fitness.' : 'Driver failed credential/availability checks.',
      licenseOk,
      availabilityOk: driverAvailOk,
    },
    checks,
    blockingReasons,
    warnings,
    conditions,
  };
}

/**
 * Authoritative Backend Assertion.
 * Prevents saving or dispatching an ineligible assignment.
 */
export function assertFleetAssignmentEligible(req: {
  shipmentId: string;
  carrierId?: string;
  carrierName: string;
  vehiclePlate?: string;
  driverId?: string;
  cargoWeightKg: number;
  cargoVolumeCbm?: number;
  isHazardous?: boolean;
  isTemperatureControlled?: boolean;
}): void {
  const result = evaluateFleetShipmentAssignment(req);
  if (!result.isEligible) {
    const errorMsg = `AUTHORITATIVE DISPATCH BLOCKED: Cannot dispatch shipment ${req.shipmentId}. ${result.blockingReasons.join(' | ')}`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }
}
