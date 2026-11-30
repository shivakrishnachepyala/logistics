import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  getCarriers,
  getVerifiedDrivers,
  getVerifiedVehicles,
  getComplianceDocuments,
  getInsurancePolicies,
  getTrustIncidents,
  getProtectionClaims,
} from '../data/mockTrust';
import { AppIcon } from '../components/common/AppIcon';
import { TrustBadge } from '../components/trust/TrustBadge';

export const CarrierTrustProfilePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCarrierId = searchParams.get('id');

  const carriers = useMemo(() => getCarriers(), []);
  const allDrivers = useMemo(() => getVerifiedDrivers(), []);
  const allVehicles = useMemo(() => getVerifiedVehicles(), []);
  const allDocs = useMemo(() => getComplianceDocuments(), []);
  const allPolicies = useMemo(() => getInsurancePolicies(), []);
  const allIncidents = useMemo(() => getTrustIncidents(), []);
  const allClaims = useMemo(() => getProtectionClaims(), []);

  // Selected carrier
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (urlCarrierId) return urlCarrierId;
    return carriers[0]?.id || 'CRR-VEXIVON-ROAD';
  });

  const carrier = useMemo(() => {
    return carriers.find((c) => c.id === selectedId) || carriers[0];
  }, [carriers, selectedId]);

  // Associated entities for this carrier
  const carrierDrivers = useMemo(() => {
    return allDrivers.filter((d) => d.carrierId === carrier.id);
  }, [allDrivers, carrier.id]);

  const carrierVehicles = useMemo(() => {
    return allVehicles.filter((v) => v.carrierId === carrier.id);
  }, [allVehicles, carrier.id]);

  const carrierDocs = useMemo(() => {
    return allDocs.filter((d) => d.entityId === carrier.id);
  }, [allDocs, carrier.id]);

  const carrierPolicies = useMemo(() => {
    return allPolicies.filter((p) => p.entityId === carrier.id);
  }, [allPolicies, carrier.id]);

  const carrierIncidents = useMemo(() => {
    return allIncidents.filter((i) => i.carrierId === carrier.id);
  }, [allIncidents, carrier.id]);

  const carrierClaims = useMemo(() => {
    return allClaims.filter((c) => c.carrierId === carrier.id);
  }, [allClaims, carrier.id]);

  return (
    <div className="space-y-6">
      {/* 1. Header & Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <Link
              to="/manager/trust"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              title="Back to Command Center"
            >
              <AppIcon name="arrow-left" size={16} />
            </Link>
            <h1 className="text-xl sm:text-2xl font-heading font-bold text-slate-900 dark:text-white tracking-tight">
              Carrier Trust & Compliance Profile
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Auditable compliance dossier, verified credentials, safety scores, and operational eligibility.
          </p>
        </div>

        {/* Carrier Selector Dropdown */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 font-semibold uppercase whitespace-nowrap">Carrier:</label>
          <select
            value={carrier.id}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setSearchParams({ id: e.target.value });
            }}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-orange-500"
          >
            {carriers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.verificationStatus.toUpperCase()})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Hero Trust Card */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl font-heading font-bold text-slate-900 dark:text-white tracking-tight">
                {carrier.name}
              </h2>
              <TrustBadge
                type={
                  carrier.verificationStatus === 'verified'
                    ? 'verified_carrier'
                    : carrier.verificationStatus === 'conditional_approval'
                    ? 'conditional_approval'
                    : 'eligibility_blocked'
                }
                size="md"
              />
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {carrier.id}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {carrier.legalEntityName} • Registered: {carrier.registeredAt} • {carrier.businessType}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300 pt-1">
              <span className="flex items-center gap-1.5 font-mono">
                <AppIcon name="file-text" size={13} className="text-orange-500" />
                GSTIN: <strong>{carrier.gstin}</strong>
              </span>
              <span className="flex items-center gap-1.5 font-mono">
                <AppIcon name="building" size={13} className="text-slate-400" />
                CIN: <strong>{carrier.registrationNumber}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <AppIcon name="map-pin" size={13} className="text-slate-400" />
                {carrier.city}, {carrier.state}
              </span>
            </div>
          </div>

          {/* Transparent Trust & Safety Scorebox */}
          <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-4 min-w-[260px] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Trust Score</span>
              <span className="font-heading font-black text-2xl text-orange-600 dark:text-orange-400 font-mono">
                {carrier.riskScore}/100
              </span>
            </div>

            <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  carrier.riskScore >= 90
                    ? 'bg-emerald-500'
                    : carrier.riskScore >= 70
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${carrier.riskScore}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-slate-200/80 dark:border-slate-700 text-[11px]">
              <div>
                <div className="font-bold text-slate-900 dark:text-white font-mono">{carrier.safetyRating.toFixed(2)}</div>
                <div className="text-[10px] text-slate-400">Safety ★</div>
              </div>
              <div>
                <div className="font-bold text-slate-900 dark:text-white font-mono">{carrier.onTimeRate}%</div>
                <div className="text-[10px] text-slate-400">On-Time</div>
              </div>
              <div>
                <div className="font-bold text-slate-900 dark:text-white font-mono">{carrier.claimFreeRate}%</div>
                <div className="text-[10px] text-slate-400">Claim-Free</div>
              </div>
            </div>
          </div>
        </div>

        {/* Operational Status & Reason Banner */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Freight Eligibility:</span>
            {carrier.verificationStatus === 'verified' ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <AppIcon name="check-circle" size={14} />
                <span>Eligible for all certified lanes</span>
              </span>
            ) : carrier.verificationStatus === 'conditional_approval' ? (
              <span className="text-orange-600 dark:text-orange-400 font-bold flex items-center gap-1">
                <AppIcon name="info" size={14} />
                <span>Conditional: {carrier.conditionalNotes || 'Route-specific constraints'}</span>
              </span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1">
                <AppIcon name="alert" size={14} />
                <span>BLOCKED: {carrier.suspensionReason || 'Verification non-compliant'}</span>
              </span>
            )}
          </div>

          <div className="text-slate-400">
            Authorized Modes:{' '}
            <strong className="text-slate-700 dark:text-slate-200 uppercase font-mono">
              {carrier.serviceModes.join(' • ')}
            </strong>
          </div>
        </div>
      </div>

      {/* 3. Multi-Tab Information Vault for Selected Carrier */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Verified Vehicles & Drivers */}
        <div className="space-y-6">
          {/* Associated Verified Vehicles */}
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <AppIcon name="truck" size={16} className="text-teal-500" />
                <span>Registered Fleet ({carrierVehicles.length})</span>
              </h3>
              <span className="text-xs text-slate-400 font-semibold">Independently Verified</span>
            </div>

            {carrierVehicles.length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-center text-xs text-slate-400">
                No vehicles registered under this carrier.
              </div>
            ) : (
              <div className="space-y-2">
                {carrierVehicles.map((v) => (
                  <div
                    key={v.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white">{v.plateNumber}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {v.makeModel} • {v.type} ({v.capacityKg.toLocaleString()} kg)
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Driver: {v.assignedDriverName || 'Unassigned'} • Fitness: {v.fitnessExpiry}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          v.verificationStatus === 'verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {v.verificationStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Associated Verified Drivers */}
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <AppIcon name="user" size={16} className="text-sky-500" />
                <span>Verified Drivers ({carrierDrivers.length})</span>
              </h3>
              <span className="text-xs text-slate-400 font-semibold">Parivahan Validated</span>
            </div>

            {carrierDrivers.length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-center text-xs text-slate-400">
                No drivers registered under this carrier.
              </div>
            ) : (
              <div className="space-y-2">
                {carrierDrivers.map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{d.fullName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        DL: <span className="font-mono">{d.drivingLicenseNumber}</span> ({d.licenseCategory})
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Valid till: {d.licenseValidity} • ID: {d.identityNumberMasked}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          d.verificationStatus === 'verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {d.verificationStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Compliance Vault, Insurance & Audit Trail */}
        <div className="space-y-6">
          {/* Verified Compliance Documents */}
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <AppIcon name="file-text" size={16} className="text-orange-500" />
                <span>Compliance Vault Documents ({carrierDocs.length})</span>
              </h3>
            </div>

            {carrierDocs.length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-center text-xs text-slate-400">
                No compliance documents uploaded.
              </div>
            ) : (
              <div className="space-y-2">
                {carrierDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{doc.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {doc.documentNumber} • Ref: {doc.secureFileRef}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Issued: {doc.issueDate} {doc.expiryDate ? `• Expires: ${doc.expiryDate}` : ''}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          doc.status === 'verified'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Insurance Policies */}
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <AppIcon name="shield" size={16} className="text-indigo-500" />
                <span>Insurance Policies & Coverage ({carrierPolicies.length})</span>
              </h3>
            </div>

            {carrierPolicies.length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-center text-xs text-slate-400">
                No active carrier-level policies registered.
              </div>
            ) : (
              <div className="space-y-2">
                {carrierPolicies.map((pol) => (
                  <div
                    key={pol.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white">{pol.policyNumber}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-semibold">
                        {pol.insurerName} ({pol.category.replace(/_/g, ' ')})
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Limit: ₹{(pol.coverageLimitInr / 100000).toFixed(1)} Lakhs • Valid: {pol.startDate} to {pol.expiryDate}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        {pol.verificationStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Incident & Claims History */}
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <AppIcon name="alert" size={16} className="text-amber-500" />
                <span>Incident & Claim Track Record</span>
              </h3>
              <span className="text-xs text-slate-400 font-semibold">
                {carrierIncidents.length} incidents • {carrierClaims.length} claims
              </span>
            </div>

            {carrierIncidents.length === 0 ? (
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-xl text-center text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                Pristine incident track record: 0 open or historical incidents recorded.
              </div>
            ) : (
              <div className="space-y-2">
                {carrierIncidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">{inc.title}</span>
                      <span className="font-mono text-[10px] text-slate-400">{inc.id}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{inc.description}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                      <span>Occurred: {new Date(inc.occurredAt).toLocaleDateString()}</span>
                      <span className="font-bold uppercase text-amber-600 dark:text-amber-400">{inc.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
