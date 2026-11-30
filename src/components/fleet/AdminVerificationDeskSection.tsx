import React, { useState } from 'react';
import { AppIcon } from '../common/AppIcon';
import {
  getFleetVehicles,
  getFleetDrivers,
  getFleetDocuments,
  getFleetInsurancePolicies,
  updateFleetVehicleStatus,
  updateFleetDriverStatus,
  updateFleetDocumentStatus,
  saveFleetVehicle,
  saveFleetDriver,
} from '../../data/mockFleet';
import type {
  FleetVehicle,
  FleetDriverFull,
  FleetDocument,
  FleetInsurancePolicy,
} from '../../types/fleet';

export const AdminVerificationDeskSection: React.FC = () => {
  const [activeQueue, setActiveQueue] = useState<'vehicles' | 'drivers' | 'documents' | 'insurance'>('vehicles');
  const [vehicles, setVehicles] = useState<FleetVehicle[]>(() => getFleetVehicles());
  const [drivers, setDrivers] = useState<FleetDriverFull[]>(() => getFleetDrivers());
  const [documents, setDocuments] = useState<FleetDocument[]>(() => getFleetDocuments());
  const [policies, setPolicies] = useState<FleetInsurancePolicy[]>(() => getFleetInsurancePolicies());

  // Modal / Action state
  const [rejectionModal, setRejectionModal] = useState<{
    isOpen: boolean;
    type: 'vehicle' | 'driver' | 'document';
    id: string;
    label: string;
    reason: string;
  }>({
    isOpen: false,
    type: 'vehicle',
    id: '',
    label: '',
    reason: '',
  });

  const [suspensionModal, setSuspensionModal] = useState<{
    isOpen: boolean;
    type: 'vehicle' | 'driver';
    id: string;
    label: string;
    reason: string;
    isSuspending: boolean;
  }>({
    isOpen: false,
    type: 'vehicle',
    id: '',
    label: '',
    reason: '',
    isSuspending: true,
  });

  const refreshAll = () => {
    setVehicles(getFleetVehicles());
    setDrivers(getFleetDrivers());
    setDocuments(getFleetDocuments());
    setPolicies(getFleetInsurancePolicies());
  };

  const handleApprove = (type: 'vehicle' | 'driver' | 'document', id: string) => {
    const reviewer = 'Senior Risk Officer';
    if (type === 'vehicle') {
      updateFleetVehicleStatus(id, 'verified', reviewer);
    } else if (type === 'driver') {
      updateFleetDriverStatus(id, 'verified', reviewer);
    } else if (type === 'document') {
      updateFleetDocumentStatus(id, 'verified', reviewer);
    }
    refreshAll();
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectionModal.reason.trim()) {
      alert('A formal rejection reason is mandatory for compliance audit trails.');
      return;
    }

    const reviewer = 'Senior Risk Officer';
    if (rejectionModal.type === 'vehicle') {
      updateFleetVehicleStatus(rejectionModal.id, 'rejected', reviewer, rejectionModal.reason);
    } else if (rejectionModal.type === 'driver') {
      updateFleetDriverStatus(rejectionModal.id, 'rejected', reviewer, rejectionModal.reason);
    } else if (rejectionModal.type === 'document') {
      updateFleetDocumentStatus(rejectionModal.id, 'rejected', reviewer, rejectionModal.reason);
    }

    setRejectionModal({ isOpen: false, type: 'vehicle', id: '', label: '', reason: '' });
    refreshAll();
  };

  const handleSuspensionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (suspensionModal.isSuspending && !suspensionModal.reason.trim()) {
      alert('Suspension reason is mandatory for regulatory and legal compliance records.');
      return;
    }

    if (suspensionModal.type === 'vehicle') {
      const veh = vehicles.find((v) => v.id === suspensionModal.id);
      if (veh) {
        saveFleetVehicle({
          ...veh,
          verificationStatus: suspensionModal.isSuspending ? 'suspended' : 'verified',
          availability: suspensionModal.isSuspending ? 'suspended' : 'available',
          suspensionReason: suspensionModal.isSuspending ? suspensionModal.reason : undefined,
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              performedBy: 'Lead Compliance Auditor',
              role: 'Compliance Officer',
              action: suspensionModal.isSuspending ? 'SUSPENDED' : 'VERIFIED',
              newStatus: suspensionModal.isSuspending ? 'suspended' : 'verified',
              reason: suspensionModal.reason || 'Reinstated after document clearance',
            },
            ...(veh.auditLog || []),
          ],
        });
      }
    } else if (suspensionModal.type === 'driver') {
      const drv = drivers.find((d) => d.id === suspensionModal.id);
      if (drv) {
        saveFleetDriver({
          ...drv,
          verificationStatus: suspensionModal.isSuspending ? 'suspended' : 'verified',
          availability: suspensionModal.isSuspending ? 'suspended' : 'available',
          suspensionReason: suspensionModal.isSuspending ? suspensionModal.reason : undefined,
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              performedBy: 'Lead Compliance Auditor',
              role: 'Compliance Officer',
              action: suspensionModal.isSuspending ? 'SUSPENDED' : 'VERIFIED',
              newStatus: suspensionModal.isSuspending ? 'suspended' : 'verified',
              reason: suspensionModal.reason || 'Reinstated after document clearance',
            },
            ...(drv.auditLog || []),
          ],
        });
      }
    }

    setSuspensionModal({ isOpen: false, type: 'vehicle', id: '', label: '', reason: '', isSuspending: true });
    refreshAll();
  };

  const pendingVehiclesCount = vehicles.filter((v) => v.verificationStatus === 'pending' || v.verificationStatus === 'suspended').length;
  const pendingDriversCount = drivers.filter((d) => d.verificationStatus === 'pending' || d.verificationStatus === 'suspended').length;
  const pendingDocsCount = documents.filter((d) => d.status === 'pending' || d.status === 'rejected').length;

  return (
    <div className="space-y-6">
      {/* Desk Banner */}
      <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl border border-slate-700 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-orange-500/20 text-orange-400 rounded-xl border border-orange-500/30">
            <AppIcon name="shield" size={28} />
          </div>
          <div>
            <h2 className="text-lg font-bold">VEXIVON Risk & Verification Desk</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Authoritative clearance center enforcing the platform creed: <span className="text-orange-400 font-semibold italic">"Trust Before Transport"</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-3 py-1.5 bg-slate-800/80 rounded-lg border border-slate-700 text-xs">
            <span className="text-slate-400">Total Action Items:</span>{' '}
            <span className="font-bold text-orange-400">{pendingVehiclesCount + pendingDriversCount + pendingDocsCount}</span>
          </div>
          <button
            onClick={refreshAll}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg transition-colors border border-slate-700"
          >
            <AppIcon name="refresh" size={14} /> Refresh Queues
          </button>
        </div>
      </div>

      {/* Queue Selection Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveQueue('vehicles')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
            activeQueue === 'vehicles'
              ? 'bg-orange-500 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <AppIcon name="truck" size={14} />
          Vehicles Queue ({vehicles.length})
        </button>

        <button
          onClick={() => setActiveQueue('drivers')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
            activeQueue === 'drivers'
              ? 'bg-orange-500 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <AppIcon name="user" size={14} />
          Drivers Queue ({drivers.length})
        </button>

        <button
          onClick={() => setActiveQueue('documents')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
            activeQueue === 'documents'
              ? 'bg-orange-500 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <AppIcon name="file-text" size={14} />
          Documents Queue ({documents.length})
        </button>

        <button
          onClick={() => setActiveQueue('insurance')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
            activeQueue === 'insurance'
              ? 'bg-orange-500 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <AppIcon name="shield" size={14} />
          Insurance Policies ({policies.length})
        </button>
      </div>

      {/* QUEUE 1: VEHICLES */}
      {activeQueue === 'vehicles' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <AppIcon name="truck" size={16} /> Vehicle Fitness & Legal Verification Desk
            </h3>
            <span className="text-xs text-slate-500">
              Auditing RTO Parivahan VAHAN compliance, Chassis VIN, Road Tax, and Permit validity.
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Vehicle Details</th>
                  <th className="py-3 px-4">VAHAN Specs</th>
                  <th className="py-3 px-4">Verification State</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4">Rejection / Susp. Reason</th>
                  <th className="py-3 px-4 text-right">Administrative Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white font-mono">
                        {v.plateNumber}
                      </div>
                      <div className="text-slate-500 text-[11px]">
                        {v.make} {v.model} ({v.type})
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-slate-700 dark:text-slate-300">
                        VIN: {v.chassisNumberMasked}
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        Year {v.manufacturingYear} • {(v.capacityKg / 1000).toFixed(1)}T Max Payload
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {v.verificationStatus === 'verified' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                          <AppIcon name="check-circle" size={13} /> Verified
                        </span>
                      )}
                      {v.verificationStatus === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                          <AppIcon name="clock" size={13} /> Pending Audit
                        </span>
                      )}
                      {v.verificationStatus === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
                          <AppIcon name="x-circle" size={13} /> Rejected
                        </span>
                      )}
                      {v.verificationStatus === 'suspended' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
                          <AppIcon name="alert" size={13} /> Suspended
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="capitalize text-slate-700 dark:text-slate-300 font-medium">
                        {v.availability.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      {v.rejectionReason || v.suspensionReason ? (
                        <span className="text-red-600 dark:text-red-400 text-[11px] font-medium line-clamp-2">
                          {v.rejectionReason || v.suspensionReason}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">No adverse findings</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {v.verificationStatus !== 'verified' ? (
                          <button
                            onClick={() => handleApprove('vehicle', v.id)}
                            className="px-2.5 py-1 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors"
                          >
                            Approve
                          </button>
                        ) : null}

                        {v.verificationStatus !== 'rejected' && (
                          <button
                            onClick={() =>
                              setRejectionModal({
                                isOpen: true,
                                type: 'vehicle',
                                id: v.id,
                                label: `${v.plateNumber} (${v.make} ${v.model})`,
                                reason: '',
                              })
                            }
                            className="px-2.5 py-1 text-xs font-medium bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-950/40 dark:text-red-300 rounded transition-colors"
                          >
                            Reject
                          </button>
                        )}

                        {v.verificationStatus === 'suspended' ? (
                          <button
                            onClick={() =>
                              setSuspensionModal({
                                isOpen: true,
                                type: 'vehicle',
                                id: v.id,
                                label: `${v.plateNumber}`,
                                reason: '',
                                isSuspending: false,
                              })
                            }
                            className="px-2.5 py-1 text-xs font-medium bg-blue-100 hover:bg-blue-200 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 rounded transition-colors"
                          >
                            Reinstate
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              setSuspensionModal({
                                isOpen: true,
                                type: 'vehicle',
                                id: v.id,
                                label: `${v.plateNumber}`,
                                reason: '',
                                isSuspending: true,
                              })
                            }
                            className="px-2.5 py-1 text-xs font-medium bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 rounded transition-colors"
                          >
                            Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QUEUE 2: DRIVERS */}
      {activeQueue === 'drivers' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <AppIcon name="user" size={16} /> Commercial Heavy Pilot & SARATHI DL Desk
            </h3>
            <span className="text-xs text-slate-500">
              Auditing driving credentials, medical certificates, background checks and safe driving hours.
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Pilot Profile</th>
                  <th className="py-3 px-4">License Credentials</th>
                  <th className="py-3 px-4">Verification State</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4">Rejection / Susp. Finding</th>
                  <th className="py-3 px-4 text-right">Administrative Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {drivers.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {d.fullName}
                      </div>
                      <div className="text-slate-500 text-[11px] font-mono">
                        {d.phone} • Age {d.age}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {d.drivingLicenseNumber}
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        Class: {d.licenseClass} • Exp: {d.licenseExpiry}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {d.verificationStatus === 'verified' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                          <AppIcon name="check-circle" size={13} /> Verified
                        </span>
                      )}
                      {d.verificationStatus === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                          <AppIcon name="clock" size={13} /> Pending Audit
                        </span>
                      )}
                      {d.verificationStatus === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
                          <AppIcon name="x-circle" size={13} /> Rejected
                        </span>
                      )}
                      {d.verificationStatus === 'suspended' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
                          <AppIcon name="alert" size={13} /> Suspended
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="capitalize text-slate-700 dark:text-slate-300 font-medium">
                        {d.availability.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      {d.rejectionReason || d.suspensionReason ? (
                        <span className="text-red-600 dark:text-red-400 text-[11px] font-medium line-clamp-2">
                          {d.rejectionReason || d.suspensionReason}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">No adverse records</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {d.verificationStatus !== 'verified' ? (
                          <button
                            onClick={() => handleApprove('driver', d.id)}
                            className="px-2.5 py-1 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors"
                          >
                            Approve
                          </button>
                        ) : null}

                        {d.verificationStatus !== 'rejected' && (
                          <button
                            onClick={() =>
                              setRejectionModal({
                                isOpen: true,
                                type: 'driver',
                                id: d.id,
                                label: `${d.fullName} (${d.drivingLicenseNumber})`,
                                reason: '',
                              })
                            }
                            className="px-2.5 py-1 text-xs font-medium bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-950/40 dark:text-red-300 rounded transition-colors"
                          >
                            Reject
                          </button>
                        )}

                        {d.verificationStatus === 'suspended' ? (
                          <button
                            onClick={() =>
                              setSuspensionModal({
                                isOpen: true,
                                type: 'driver',
                                id: d.id,
                                label: `${d.fullName}`,
                                reason: '',
                                isSuspending: false,
                              })
                            }
                            className="px-2.5 py-1 text-xs font-medium bg-blue-100 hover:bg-blue-200 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 rounded transition-colors"
                          >
                            Reinstate
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              setSuspensionModal({
                                isOpen: true,
                                type: 'driver',
                                id: d.id,
                                label: `${d.fullName}`,
                                reason: '',
                                isSuspending: true,
                              })
                            }
                            className="px-2.5 py-1 text-xs font-medium bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 rounded transition-colors"
                          >
                            Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QUEUE 3: DOCUMENTS */}
      {activeQueue === 'documents' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <AppIcon name="file-text" size={16} /> Regulatory Document Vault Review
            </h3>
            <span className="text-xs text-slate-500">
              Approving or rejecting uploaded scans from RTO, GST portal, and Ministry of Corporate Affairs.
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Doc Title & Reference</th>
                  <th className="py-3 px-4">Entity & Authority</th>
                  <th className="py-3 px-4">Audit Status</th>
                  <th className="py-3 px-4">Expiry Horizon</th>
                  <th className="py-3 px-4">Audit Finding</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {doc.title}
                      </div>
                      <div className="text-slate-500 text-[11px] font-mono">
                        {doc.documentNumber}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800 dark:text-slate-200 capitalize">
                        {doc.entityType} ({doc.entityName})
                      </div>
                      <div className="text-slate-400 text-[11px]">{doc.issuingAuthority}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      {doc.status === 'verified' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                          <AppIcon name="check-circle" size={13} /> Verified
                        </span>
                      )}
                      {doc.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                          <AppIcon name="clock" size={13} /> Pending
                        </span>
                      )}
                      {doc.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
                          <AppIcon name="x-circle" size={13} /> Rejected
                        </span>
                      )}
                      {doc.status === 'expired' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
                          <AppIcon name="alert" size={13} /> Expired
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300">
                      {doc.expiryDate || 'No Expiry'}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      {doc.rejectionReason ? (
                        <span className="text-red-600 dark:text-red-400 text-[11px] font-medium">
                          {doc.rejectionReason}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Clear</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {doc.status !== 'verified' && (
                          <button
                            onClick={() => handleApprove('document', doc.id)}
                            className="px-2.5 py-1 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors"
                          >
                            Approve
                          </button>
                        )}
                        {doc.status !== 'rejected' && (
                          <button
                            onClick={() =>
                              setRejectionModal({
                                isOpen: true,
                                type: 'document',
                                id: doc.id,
                                label: `${doc.title} (${doc.documentNumber})`,
                                reason: '',
                              })
                            }
                            className="px-2.5 py-1 text-xs font-medium bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-950/40 dark:text-red-300 rounded transition-colors"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QUEUE 4: INSURANCE POLICIES */}
      {activeQueue === 'insurance' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <AppIcon name="shield" size={16} /> Carrier & Transit Insurance Audit Ledger
            </h3>
            <span className="text-xs text-slate-500">
              IRDAI electronic confirmation of motor, marine inland cargo, and Carrier Legal Liability coverage.
            </span>
          </div>

          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {policies.map((pol) => (
              <div
                key={pol.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white font-mono">
                    {pol.policyNumber}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                    Active
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">
                  {pol.insurerName}
                </div>
                <div className="mt-3 text-xs grid grid-cols-2 gap-2 text-slate-500">
                  <div>
                    Type: <span className="text-slate-800 dark:text-slate-200 font-medium capitalize">{pol.category.replace('_', ' ')}</span>
                  </div>
                  <div>
                    Exp: <span className="font-mono text-slate-800 dark:text-slate-200 font-medium">{pol.expiryDate}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectionModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleRejectSubmit}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-2">
              <AppIcon name="alert" size={20} />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Formal Compliance Rejection
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              You are rejecting <span className="font-bold text-slate-800 dark:text-slate-200">{rejectionModal.label}</span>. Specify the regulatory reason for the audit log.
            </p>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mandatory Rejection Finding *
              </label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Scanned fitness certificate blurred, seal unreadable, or missing RTO endorsement..."
                value={rejectionModal.reason}
                onChange={(e) =>
                  setRejectionModal({ ...rejectionModal, reason: e.target.value })
                }
                className="w-full text-xs p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  setRejectionModal({ isOpen: false, type: 'vehicle', id: '', label: '', reason: '' })
                }
                className="px-3.5 py-1.5 text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Suspension / Reactivation Modal */}
      {suspensionModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSuspensionSubmit}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 shadow-2xl"
          >
            <div className="flex items-center gap-2 mb-2">
              <AppIcon name={suspensionModal.isSuspending ? 'alert' : 'check-circle'} size={20} className={suspensionModal.isSuspending ? 'text-red-500' : 'text-emerald-500'} />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {suspensionModal.isSuspending ? 'Administrative Fleet Suspension' : 'Reinstate Fleet Asset'}
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              {suspensionModal.isSuspending
                ? `Suspending ${suspensionModal.label} immediately revokes its eligibility for freight dispatch.`
                : `Reinstating ${suspensionModal.label} returns it to operational dispatch eligibility.`}
            </p>

            {suspensionModal.isSuspending && (
              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Suspension *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Expired road fitness certificate, safety violation, pending police verification..."
                  value={suspensionModal.reason}
                  onChange={(e) =>
                    setSuspensionModal({ ...suspensionModal, reason: e.target.value })
                  }
                  className="w-full text-xs p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  setSuspensionModal({ isOpen: false, type: 'vehicle', id: '', label: '', reason: '', isSuspending: true })
                }
                className="px-3.5 py-1.5 text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-4 py-1.5 font-semibold text-white rounded-lg shadow-xs ${
                  suspensionModal.isSuspending ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {suspensionModal.isSuspending ? 'Enforce Suspension' : 'Confirm Reinstatement'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
