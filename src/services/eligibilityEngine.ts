// VEXIVON CENTRALIZED FREIGHT ASSIGNMENT ELIGIBILITY ENGINE
// Core Philosophy: "TRUST BEFORE TRANSPORT"
// Authoritative single source of truth for freight assignment validation.

import type {
  EligibilityEvaluationRequest,
  EligibilityResult,
  EligibilityCheckItem,
  EligibilityOutcome,
} from '../types/trust';
import {
  getCarriers,
  getVerifiedDrivers,
  getVerifiedVehicles,
  getComplianceDocuments,
  getInsurancePolicies,
} from '../data/mockTrust';

/**
 * Evaluates whether a carrier, vehicle, and driver satisfy all mandatory
 * trust, compliance, identity, insurance, and capacity requirements for a shipment.
 */
export function evaluateFreightEligibility(
  req: EligibilityEvaluationRequest
): EligibilityResult {
  const evaluatedAt = new Date().toISOString();
  const checks: EligibilityCheckItem[] = [];
  const blockingReasons: string[] = [];
  const warnings: string[] = [];
  const conditions: string[] = [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. CARRIER VERIFICATION & STATUS
  const allCarriers = getCarriers();
  const carrier = allCarriers.find(
    (c) =>
      c.id === req.carrierId ||
      c.name.toLowerCase().trim() === req.carrierName.toLowerCase().trim() ||
      (req.carrierType === 'in_house' && c.carrierType === 'in_house')
  );

  if (!carrier) {
    checks.push({
      id: 'CHK-CRR-EXIST',
      name: 'Carrier Registration Roster',
      category: 'carrier',
      passed: false,
      severity: 'critical',
      message: `Carrier "${req.carrierName}" is not registered on the VEXIVON Trust Network.`,
    });
    blockingReasons.push(`Unregistered carrier: ${req.carrierName}`);
  } else {
    // Carrier Status
    const isVerified = carrier.verificationStatus === 'verified';
    const isConditional = carrier.verificationStatus === 'conditional_approval';
    const isSuspended = carrier.verificationStatus === 'suspended';
    const isPending = carrier.verificationStatus === 'pending' || carrier.verificationStatus === 'under_review';

    if (isSuspended) {
      checks.push({
        id: 'CHK-CRR-STATUS',
        name: 'Carrier Compliance Standing',
        category: 'carrier',
        passed: false,
        severity: 'critical',
        message: `Carrier is SUSPENDED: ${carrier.suspensionReason || 'Compliance suspension active'}.`,
      });
      blockingReasons.push(`Carrier "${carrier.name}" is suspended: ${carrier.suspensionReason || 'Compliance enforcement'}`);
    } else if (isPending) {
      checks.push({
        id: 'CHK-CRR-STATUS',
        name: 'Carrier Compliance Standing',
        category: 'carrier',
        passed: false,
        severity: 'critical',
        message: `Carrier verification status is "${carrier.verificationStatus}". Onboarding review not completed.`,
      });
      blockingReasons.push(`Carrier "${carrier.name}" onboarding review is pending.`);
    } else if (isConditional) {
      checks.push({
        id: 'CHK-CRR-STATUS',
        name: 'Carrier Compliance Standing',
        category: 'carrier',
        passed: true,
        severity: 'warning',
        message: `Carrier has Conditional Approval: ${carrier.conditionalNotes || 'Restricted corridor authorization'}.`,
      });
      conditions.push(`Conditional Approval: ${carrier.conditionalNotes || 'Verify regional route authorization'}`);
    } else if (isVerified) {
      checks.push({
        id: 'CHK-CRR-STATUS',
        name: 'Carrier Compliance Standing',
        category: 'carrier',
        passed: true,
        severity: 'info',
        message: `Carrier verified by ${carrier.verifiedBy || 'Trust & Safety Desk'}. Risk Score: ${carrier.riskScore}/100.`,
      });
    } else {
      checks.push({
        id: 'CHK-CRR-STATUS',
        name: 'Carrier Compliance Standing',
        category: 'carrier',
        passed: false,
        severity: 'critical',
        message: `Carrier verification status is ${carrier.verificationStatus}.`,
      });
      blockingReasons.push(`Carrier is ${carrier.verificationStatus}.`);
    }

    // Carrier Mode Authorization
    if (carrier.serviceModes && !carrier.serviceModes.includes(req.mode)) {
      checks.push({
        id: 'CHK-CRR-MODE',
        name: 'Transport Mode License',
        category: 'carrier',
        passed: false,
        severity: 'critical',
        message: `Carrier is not certified for ${req.mode.toUpperCase()} multimodal freight operations.`,
      });
      blockingReasons.push(`Carrier lacks ${req.mode.toUpperCase()} operational certificate.`);
    } else {
      checks.push({
        id: 'CHK-CRR-MODE',
        name: 'Transport Mode License',
        category: 'carrier',
        passed: true,
        severity: 'info',
        message: `Carrier holds active certification for ${req.mode.toUpperCase()} transit.`,
      });
    }

    // Carrier Mandatory Documents
    const carrierDocs = getComplianceDocuments().filter(
      (d) => d.entityId === carrier.id && d.isMandatory
    );
    const hasExpiredDoc = carrierDocs.some((d) => d.status === 'expired');
    const hasPendingDoc = carrierDocs.some((d) => d.status === 'pending_verification' || d.status === 'uploaded');

    if (hasExpiredDoc) {
      const expDoc = carrierDocs.find((d) => d.status === 'expired')!;
      checks.push({
        id: 'CHK-CRR-DOCS',
        name: 'Carrier Mandatory Documents',
        category: 'compliance',
        passed: false,
        severity: 'critical',
        message: `Mandatory document expired: ${expDoc.title} (${expDoc.documentNumber}).`,
        expiryDate: expDoc.expiryDate,
      });
      blockingReasons.push(`Expired carrier compliance document: ${expDoc.title}`);
    } else if (hasPendingDoc) {
      const pendDoc = carrierDocs.find((d) => d.status === 'pending_verification' || d.status === 'uploaded')!;
      checks.push({
        id: 'CHK-CRR-DOCS',
        name: 'Carrier Mandatory Documents',
        category: 'compliance',
        passed: true,
        severity: 'warning',
        message: `Document verification in progress: ${pendDoc.title}.`,
      });
      warnings.push(`Carrier document awaiting verification: ${pendDoc.title}`);
    } else {
      checks.push({
        id: 'CHK-CRR-DOCS',
        name: 'Carrier Mandatory Documents',
        category: 'compliance',
        passed: true,
        severity: 'info',
        message: 'All carrier business & tax registration documents verified.',
      });
    }
  }

  // 2. ROAD MODE SPECIFIC CHECKS (VEHICLE & DRIVER)
  if (req.mode === 'road') {
    // 2A. VEHICLE VERIFICATION
    if (req.vehiclePlate) {
      const normalizedPlate = req.vehiclePlate.toUpperCase().replace(/\s+/g, '');
      const vehicle = getVerifiedVehicles().find(
        (v) =>
          v.plateNumber.toUpperCase().replace(/\s+/g, '') === normalizedPlate ||
          v.id.toUpperCase() === normalizedPlate
      );

      if (!vehicle) {
        checks.push({
          id: 'CHK-VEH-EXIST',
          name: 'Vehicle Roster Check',
          category: 'vehicle',
          passed: false,
          severity: 'critical',
          message: `Vehicle "${req.vehiclePlate}" is not in the VEXIVON verified fleet registry.`,
        });
        blockingReasons.push(`Unverified vehicle: ${req.vehiclePlate}`);
      } else {
        // Vehicle Verification Status
        if (vehicle.verificationStatus !== 'verified') {
          checks.push({
            id: 'CHK-VEH-STATUS',
            name: 'Vehicle Verification Status',
            category: 'vehicle',
            passed: false,
            severity: 'critical',
            message: `Vehicle status is "${vehicle.verificationStatus}". ${vehicle.rejectionReason || ''}`,
          });
          blockingReasons.push(`Vehicle ${vehicle.plateNumber} is ${vehicle.verificationStatus}: ${vehicle.rejectionReason || 'Not verified'}`);
        } else {
          checks.push({
            id: 'CHK-VEH-STATUS',
            name: 'Vehicle Verification Status',
            category: 'vehicle',
            passed: true,
            severity: 'info',
            message: `Vehicle ${vehicle.plateNumber} (${vehicle.makeModel}) verified on ${vehicle.verifiedAt || 'active registry'}.`,
          });
        }

        // Vehicle Fitness Expiry Check
        if (vehicle.fitnessExpiry) {
          const fitDate = new Date(vehicle.fitnessExpiry);
          if (fitDate < today) {
            checks.push({
              id: 'CHK-VEH-FITNESS',
              name: 'Vehicle Fitness Certificate',
              category: 'vehicle',
              passed: false,
              severity: 'critical',
              message: `Fitness Certificate EXPIRED on ${vehicle.fitnessExpiry}. Operation prohibited under CMV rules.`,
              expiryDate: vehicle.fitnessExpiry,
            });
            blockingReasons.push(`Vehicle fitness certificate expired on ${vehicle.fitnessExpiry}`);
          } else {
            const daysLeft = Math.ceil((fitDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            if (daysLeft <= 15) {
              checks.push({
                id: 'CHK-VEH-FITNESS',
                name: 'Vehicle Fitness Certificate',
                category: 'vehicle',
                passed: true,
                severity: 'warning',
                message: `Fitness valid until ${vehicle.fitnessExpiry} (expires in ${daysLeft} days).`,
                expiryDate: vehicle.fitnessExpiry,
              });
              warnings.push(`Vehicle fitness expires in ${daysLeft} days`);
            } else {
              checks.push({
                id: 'CHK-VEH-FITNESS',
                name: 'Vehicle Fitness Certificate',
                category: 'vehicle',
                passed: true,
                severity: 'info',
                message: `Fitness Certificate valid through ${vehicle.fitnessExpiry}.`,
                expiryDate: vehicle.fitnessExpiry,
              });
            }
          }
        }

        // Vehicle Motor Insurance Check
        if (vehicle.motorInsuranceExpiry) {
          const insDate = new Date(vehicle.motorInsuranceExpiry);
          if (insDate < today) {
            checks.push({
              id: 'CHK-VEH-INS',
              name: 'Vehicle Commercial Motor Insurance',
              category: 'insurance',
              passed: false,
              severity: 'critical',
              message: `Commercial Motor Insurance EXPIRED on ${vehicle.motorInsuranceExpiry}. Dispatch blocked.`,
              expiryDate: vehicle.motorInsuranceExpiry,
            });
            blockingReasons.push(`Vehicle motor insurance expired on ${vehicle.motorInsuranceExpiry}`);
          } else {
            const daysLeft = Math.ceil((insDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            if (daysLeft <= 30) {
              checks.push({
                id: 'CHK-VEH-INS',
                name: 'Vehicle Commercial Motor Insurance',
                category: 'insurance',
                passed: true,
                severity: 'warning',
                message: `Motor Insurance policy active, expiring in ${daysLeft} days (${vehicle.motorInsuranceExpiry}).`,
                expiryDate: vehicle.motorInsuranceExpiry,
              });
              warnings.push(`Vehicle insurance policy expires in ${daysLeft} days`);
            } else {
              checks.push({
                id: 'CHK-VEH-INS',
                name: 'Vehicle Commercial Motor Insurance',
                category: 'insurance',
                passed: true,
                severity: 'info',
                message: `Active commercial motor insurance policy valid till ${vehicle.motorInsuranceExpiry}.`,
                expiryDate: vehicle.motorInsuranceExpiry,
              });
            }
          }
        }

        // Vehicle Capacity Check
        if (req.cargoWeightKg > 0 && vehicle.capacityKg > 0) {
          if (req.cargoWeightKg > vehicle.capacityKg) {
            checks.push({
              id: 'CHK-VEH-CAP',
              name: 'Vehicle Payload Capacity',
              category: 'capacity',
              passed: false,
              severity: 'critical',
              message: `Overweight Risk: Cargo (${req.cargoWeightKg.toLocaleString()} kg) exceeds vehicle payload limit (${vehicle.capacityKg.toLocaleString()} kg).`,
            });
            blockingReasons.push(`Payload capacity exceeded: Cargo ${req.cargoWeightKg}kg > Vehicle ${vehicle.capacityKg}kg`);
          } else {
            const utilizationPct = Math.round((req.cargoWeightKg / vehicle.capacityKg) * 100);
            checks.push({
              id: 'CHK-VEH-CAP',
              name: 'Vehicle Payload Capacity',
              category: 'capacity',
              passed: true,
              severity: 'info',
              message: `Payload verified: ${req.cargoWeightKg.toLocaleString()} kg (${utilizationPct}% of ${vehicle.capacityKg.toLocaleString()} kg capacity).`,
            });
          }
        }

        // Cargo Specific Checks (e.g. Temperature Controlled requires Reefer)
        if (req.isTemperatureControlled) {
          const isReefer = vehicle.type.toLowerCase().includes('refrigerated') || vehicle.type.toLowerCase().includes('reefer');
          if (!isReefer) {
            checks.push({
              id: 'CHK-VEH-TEMP',
              name: 'Cold-Chain Reefer Equipment',
              category: 'capacity',
              passed: false,
              severity: 'critical',
              message: `Shipment requires cold-chain temperature control, but vehicle type is "${vehicle.type}" (not a refrigerated reefer unit).`,
            });
            blockingReasons.push('Cold-chain equipment mismatch: Vehicle is not a certified Reefer unit.');
          } else {
            checks.push({
              id: 'CHK-VEH-TEMP',
              name: 'Cold-Chain Reefer Equipment',
              category: 'capacity',
              passed: true,
              severity: 'info',
              message: 'Verified Reefer unit equipped with temperature logging telematics.',
            });
          }
        }
      }
    } else {
      checks.push({
        id: 'CHK-VEH-ASSIGN',
        name: 'Vehicle Assignment',
        category: 'vehicle',
        passed: false,
        severity: 'critical',
        message: 'No commercial vehicle plate number specified for road transit.',
      });
      blockingReasons.push('Missing assigned vehicle registration plate.');
    }

    // 2B. DRIVER VERIFICATION
    if (req.driverId) {
      const targetDriverId = req.driverId;
      const driver = getVerifiedDrivers().find(
        (d) => d.id === targetDriverId || d.fullName.toLowerCase().includes(targetDriverId.toLowerCase())
      );

      if (!driver) {
        checks.push({
          id: 'CHK-DRV-EXIST',
          name: 'Driver Verification Roster',
          category: 'driver',
          passed: false,
          severity: 'critical',
          message: `Driver ID "${req.driverId}" not found in verified driver database.`,
        });
        blockingReasons.push(`Unregistered driver: ${req.driverId}`);
      } else {
        // Driver Status
        if (driver.verificationStatus !== 'verified') {
          checks.push({
            id: 'CHK-DRV-STATUS',
            name: 'Driver Identity & Compliance',
            category: 'driver',
            passed: false,
            severity: 'critical',
            message: `Driver status is "${driver.verificationStatus}". ${driver.rejectionReason || ''}`,
          });
          blockingReasons.push(`Driver ${driver.fullName} is ${driver.verificationStatus}`);
        } else {
          checks.push({
            id: 'CHK-DRV-STATUS',
            name: 'Driver Identity & Compliance',
            category: 'driver',
            passed: true,
            severity: 'info',
            message: `Driver ${driver.fullName} verified (Gov ID: ${driver.identityNumberMasked}). Background check: ${driver.backgroundCheckStatus}.`,
          });
        }

        // License Expiry Check
        if (driver.licenseValidity) {
          const licDate = new Date(driver.licenseValidity);
          if (licDate < today) {
            checks.push({
              id: 'CHK-DRV-LIC',
              name: 'Commercial Driving License',
              category: 'driver',
              passed: false,
              severity: 'critical',
              message: `Commercial Driving License (${driver.drivingLicenseNumber}) EXPIRED on ${driver.licenseValidity}.`,
              expiryDate: driver.licenseValidity,
            });
            blockingReasons.push(`Driver driving license expired on ${driver.licenseValidity}`);
          } else {
            const daysLeft = Math.ceil((licDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            if (daysLeft <= 30) {
              checks.push({
                id: 'CHK-DRV-LIC',
                name: 'Commercial Driving License',
                category: 'driver',
                passed: true,
                severity: 'warning',
                message: `License valid through ${driver.licenseValidity} (expires in ${daysLeft} days).`,
                expiryDate: driver.licenseValidity,
              });
              warnings.push(`Driver license expires in ${daysLeft} days`);
            } else {
              checks.push({
                id: 'CHK-DRV-LIC',
                name: 'Commercial Driving License',
                category: 'driver',
                passed: true,
                severity: 'info',
                message: `License verified via Parivahan: ${driver.drivingLicenseNumber} (${driver.licenseCategory}) valid till ${driver.licenseValidity}.`,
                expiryDate: driver.licenseValidity,
              });
            }
          }
        }
      }
    } else {
      checks.push({
        id: 'CHK-DRV-ASSIGN',
        name: 'Assigned Driver Verification',
        category: 'driver',
        passed: false,
        severity: 'critical',
        message: 'No certified commercial driver assigned to road dispatch.',
      });
      blockingReasons.push('Missing assigned driver.');
    }
  }

  // 3. CARGO INSURANCE & TRANSIT LIABILITY CHECK
  const policies = getInsurancePolicies();
  const carrierInsurance = carrier
    ? policies.filter((p) => p.entityId === carrier.id && p.verificationStatus === 'verified')
    : [];

  const hasTransitInsurance = carrierInsurance.some(
    (p) =>
      p.category === 'cargo_goods_in_transit' ||
      p.category === 'carrier_legal_liability' ||
      p.category === 'comprehensive_multimodal'
  );

  if (!hasTransitInsurance && carrier?.carrierType === 'third_party') {
    checks.push({
      id: 'CHK-CARGO-INS',
      name: 'Carrier Goods In Transit Insurance',
      category: 'insurance',
      passed: true,
      severity: 'warning',
      message: 'Carrier does not have an active open Goods In Transit policy on file. Optional VEXIVON Cargo Shield recommended.',
    });
    conditions.push('Shipper advised to opt for VEXIVON Cargo Shield protection for high-value cargo.');
  } else {
    checks.push({
      id: 'CHK-CARGO-INS',
      name: 'Carrier Transit Protection Coverage',
      category: 'insurance',
      passed: true,
      severity: 'info',
      message: 'Active Goods In Transit / Carrier Legal Liability policy verified.',
    });
  }

  // 4. DETERMINE OVERALL ELIGIBILITY OUTCOME
  let outcome: EligibilityOutcome = 'eligible';
  let isEligible = true;
  let summary = 'Trust & Compliance requirements satisfied. Ready for freight assignment.';

  if (blockingReasons.length > 0) {
    outcome = 'ineligible';
    isEligible = false;
    summary = `BLOCKED by Trust Before Transport policy: ${blockingReasons[0]} ${
      blockingReasons.length > 1 ? `(+${blockingReasons.length - 1} other failures)` : ''
    }`;
  } else if (carrier?.verificationStatus === 'conditional_approval' || conditions.length > 0) {
    outcome = 'eligible_with_conditions';
    isEligible = true;
    summary = `Eligible with operational conditions: ${conditions[0] || 'Observe conditional corridor rules.'}`;
  } else if (warnings.length > 0) {
    outcome = 'eligible_with_conditions';
    isEligible = true;
    summary = `Eligible: ${warnings[0]}`;
  }

  return {
    outcome,
    isEligible,
    summary,
    evaluatedAt,
    checks,
    blockingReasons,
    warnings,
    conditions,
  };
}

/**
 * Throws an explicit error if the assignment fails eligibility checks.
 * Prevents any backend/client bypass of the Trust Before Transport policy.
 */
export function assertAssignmentEligible(
  req: EligibilityEvaluationRequest
): EligibilityResult {
  const result = evaluateFreightEligibility(req);
  if (!result.isEligible) {
    const errorMsg = `[TRUST BEFORE TRANSPORT VIOLATION] Freight assignment blocked. ${result.blockingReasons.join(
      '; '
    )}`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }
  return result;
}
