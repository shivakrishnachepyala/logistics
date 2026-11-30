import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  getTrustIncidents,
  getProtectionClaims,
  saveTrustIncident,
  saveProtectionClaim,
  updateIncidentStatus,
  updateClaimStatus,
  getCarriers,
} from '../data/mockTrust';
import type { TrustIncident, ProtectionClaim } from '../types/trust';
import { AppIcon } from '../components/common/AppIcon';
import { ContextualHelpDrawer } from '../components/help/ContextualHelpDrawer';

export const IncidentsClaimsPage: React.FC = () => {
  const [incidents, setIncidents] = useState<TrustIncident[]>(() => getTrustIncidents());
  const [claims, setClaims] = useState<ProtectionClaim[]>(() => getProtectionClaims());
  const carriers = useMemo(() => getCarriers(), []);

  const [activeTab, setActiveTab] = useState<'incidents' | 'claims'>('incidents');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal forms
  const [showNewIncidentModal, setShowNewIncidentModal] = useState(false);
  const [showNewClaimModal, setShowNewClaimModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<TrustIncident | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<ProtectionClaim | null>(null);

  // Form states for new incident
  const [newIncForm, setNewIncForm] = useState({
    shipmentId: 'FLX-8829-JPR',
    carrierId: 'CRR-VEXIVON-ROAD',
    vehiclePlate: 'RJ-14-GA-8820',
    driverName: 'Mukesh Yadav',
    type: 'cargo_damage' as TrustIncident['type'],
    severity: 'medium' as TrustIncident['severity'],
    title: '',
    description: '',
    location: '',
  });

  // Form states for new claim
  const [newClaimForm, setNewClaimForm] = useState({
    shipmentId: 'FLX-8829-JPR',
    claimantName: '',
    claimantEmail: '',
    claimantPhone: '',
    carrierId: 'CRR-VEXIVON-ROAD',
    claimType: 'transit_damage' as ProtectionClaim['claimType'],
    claimedAmountInr: 25000,
    policyReference: 'NIA-GIT-OPEN-904128 / VCS-2026',
  });

  // Action input
  const [resolutionNote, setResolutionNote] = useState('');
  const [contextualHelpKey, setContextualHelpKey] = useState<string | null>(null);

  // Sync listener
  useEffect(() => {
    const handleUpdate = () => {
      setIncidents(getTrustIncidents());
      setClaims(getProtectionClaims());
    };
    window.addEventListener('freightline_storage_update', handleUpdate);
    return () => window.removeEventListener('freightline_storage_update', handleUpdate);
  }, []);

  // Filtered Incidents
  const filteredIncidents = useMemo(() => {
    return incidents.filter((i) => {
      if (statusFilter !== 'all' && i.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          i.id.toLowerCase().includes(q) ||
          i.shipmentId.toLowerCase().includes(q) ||
          i.title.toLowerCase().includes(q) ||
          i.carrierName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [incidents, statusFilter, searchQuery]);

  // Filtered Claims
  const filteredClaims = useMemo(() => {
    return claims.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.claimReference.toLowerCase().includes(q) ||
          c.shipmentId.toLowerCase().includes(q) ||
          c.claimantName.toLowerCase().includes(q) ||
          c.carrierName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [claims, statusFilter, searchQuery]);

  // Submit New Incident
  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncForm.title || !newIncForm.description) return;

    const carrierObj = carriers.find((c) => c.id === newIncForm.carrierId);
    const incidentId = `INC-${Date.now().toString().slice(-4)}`;
    const newInc: TrustIncident = {
      id: incidentId,
      shipmentId: newIncForm.shipmentId.toUpperCase().trim(),
      carrierId: newIncForm.carrierId,
      carrierName: carrierObj?.name || 'Assigned Carrier',
      vehiclePlate: newIncForm.vehiclePlate,
      driverName: newIncForm.driverName,
      type: newIncForm.type,
      severity: newIncForm.severity,
      title: newIncForm.title,
      description: newIncForm.description,
      location: newIncForm.location || 'In-transit Corridor Checkpoint',
      occurredAt: new Date().toISOString(),
      reportedBy: 'Operations Desk Officer',
      reportedAt: new Date().toISOString(),
      status: 'under_review',
      evidenceFiles: [],
      investigationNotes: ['Incident logged by operations control desk.'],
      timeline: [
        {
          timestamp: new Date().toISOString(),
          actor: 'Fleet Ops Desk',
          action: 'Incident Created',
          note: newIncForm.description,
        },
      ],
    };

    saveTrustIncident(newInc);
    setShowNewIncidentModal(false);
    setNewIncForm({
      shipmentId: 'FLX-8829-JPR',
      carrierId: 'CRR-VEXIVON-ROAD',
      vehiclePlate: 'RJ-14-GA-8820',
      driverName: 'Mukesh Yadav',
      type: 'cargo_damage',
      severity: 'medium',
      title: '',
      description: '',
      location: '',
    });
  };

  // Submit New Claim
  const handleCreateClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClaimForm.claimantName || newClaimForm.claimedAmountInr <= 0) return;

    const carrierObj = carriers.find((c) => c.id === newClaimForm.carrierId);
    const claimRef = `CLM-VCS-${Date.now().toString().slice(-4)}`;
    const newClaim: ProtectionClaim = {
      id: `CLM-${Date.now().toString().slice(-4)}`,
      claimReference: claimRef,
      shipmentId: newClaimForm.shipmentId.toUpperCase().trim(),
      claimantName: newClaimForm.claimantName,
      claimantEmail: newClaimForm.claimantEmail || 'consignor@vexivon.in',
      claimantPhone: newClaimForm.claimantPhone || '+91 98110 00000',
      carrierId: newClaimForm.carrierId,
      carrierName: carrierObj?.name || 'VEXIVON Carrier',
      insurerName: 'The New India Assurance Company Limited',
      policyReference: newClaimForm.policyReference,
      claimType: newClaimForm.claimType,
      claimedAmountInr: Number(newClaimForm.claimedAmountInr),
      deductibleInr: 2000,
      submittedAt: new Date().toISOString(),
      status: 'submitted',
      assignedReviewer: 'Aditi Sharma (Chief Compliance Officer)',
      evidenceDocuments: [],
      timeline: [
        {
          timestamp: new Date().toISOString(),
          actor: newClaimForm.claimantName,
          action: 'Claim Lodged',
          note: `Claim registered for ₹${Number(newClaimForm.claimedAmountInr).toLocaleString()}`,
        },
      ],
    };

    saveProtectionClaim(newClaim);
    setShowNewClaimModal(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-heading font-bold text-slate-900 dark:text-white tracking-tight">
              Incident & Claims Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              Audit & Risk Resolution
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Investigate cargo damage, loss, breakdowns, and track freight protection claims with full legal traceability.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setContextualHelpKey('cargo_damage')}
            className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-orange-500 hover:text-orange-500 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <AppIcon name="help" size={14} />
            <span>Claims Guide FAQ</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewIncidentModal(true)}
            className="px-3.5 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-all flex items-center gap-2"
          >
            <AppIcon name="alert" size={14} />
            <span>Report Incident</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewClaimModal(true)}
            className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            <AppIcon name="plus" size={14} />
            <span>Lodge Cargo Claim</span>
          </button>
        </div>
      </div>

      {/* 2. Top Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="text-xs text-slate-400 font-semibold uppercase">Total Incidents</div>
          <div className="text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1">
            {incidents.length}
          </div>
          <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-semibold">
            {incidents.filter((i) => i.status !== 'resolved' && i.status !== 'closed').length} under investigation
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="text-xs text-slate-400 font-semibold uppercase">Protection Claims</div>
          <div className="text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1">
            {claims.length}
          </div>
          <div className="text-[11px] text-blue-600 dark:text-blue-400 mt-1 font-semibold">
            ₹{claims.reduce((acc, c) => acc + c.claimedAmountInr, 0).toLocaleString()} claimed value
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="text-xs text-slate-400 font-semibold uppercase">Claims Settled</div>
          <div className="text-2xl font-bold font-heading text-emerald-600 dark:text-emerald-400 mt-1">
            {claims.filter((c) => c.status === 'settled').length}
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
            Avg settlement time: 4.2 days
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="text-xs text-slate-400 font-semibold uppercase">Carrier Standing</div>
          <div className="text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1">
            99.2%
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Platform-wide claim-free rate
          </div>
        </div>
      </div>

      {/* 3. Tab Switcher & Filter Controls */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('incidents');
                setStatusFilter('all');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'incidents'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <AppIcon name="alert" size={14} />
              <span>Operational Incidents ({incidents.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('claims');
                setStatusFilter('all');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'claims'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <AppIcon name="shield" size={14} />
              <span>Protection Claims ({claims.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, consignment, carrier..."
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 flex-1 sm:w-64"
            />
          </div>
        </div>

        {/* 4. Incidents Table */}
        {activeTab === 'incidents' && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Incident ID & Title</th>
                  <th className="px-4 py-3">Consignment & Carrier</th>
                  <th className="px-4 py-3">Type & Severity</th>
                  <th className="px-4 py-3">Reported Timestamp</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filteredIncidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <AppIcon name="alert" size={13} className="text-amber-500 shrink-0" />
                        <span>{inc.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {inc.id} • {inc.location}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/manager/shipment/${inc.shipmentId}`}
                        className="font-mono font-bold text-orange-600 dark:text-orange-400 hover:underline block"
                      >
                        {inc.shipmentId}
                      </Link>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{inc.carrierName}</div>
                      {inc.vehiclePlate && (
                        <div className="text-[10px] text-slate-400 font-mono">{inc.vehiclePlate} ({inc.driverName})</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {inc.type.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`inline-block ml-1 px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${
                          inc.severity === 'critical'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : inc.severity === 'high'
                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {inc.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                      <div>{new Date(inc.occurredAt).toLocaleDateString()}</div>
                      <div className="text-[10px]">{new Date(inc.occurredAt).toLocaleTimeString()}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          inc.status === 'resolved' || inc.status === 'closed'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : inc.status === 'under_review'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                            : 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300'
                        }`}
                      >
                        {inc.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedIncident(inc)}
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. Claims Table */}
        {activeTab === 'claims' && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Claim Reference</th>
                  <th className="px-4 py-3">Consignment & Claimant</th>
                  <th className="px-4 py-3">Claim Type & Policy</th>
                  <th className="px-4 py-3">Amounts (INR)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filteredClaims.map((clm) => (
                  <tr key={clm.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">{clm.claimReference}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Submitted: {new Date(clm.submittedAt).toLocaleDateString()}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/manager/shipment/${clm.shipmentId}`}
                        className="font-mono font-bold text-orange-600 dark:text-orange-400 hover:underline block"
                      >
                        {clm.shipmentId}
                      </Link>
                      <div className="font-semibold text-slate-900 dark:text-white mt-0.5">{clm.claimantName}</div>
                      <div className="text-[10px] text-slate-400">{clm.carrierName}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {clm.claimType.replace(/_/g, ' ')}
                      </span>
                      <div className="text-[10px] text-slate-400 font-mono mt-1">{clm.policyReference}</div>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      <div className="font-bold text-slate-900 dark:text-white">
                        ₹{clm.claimedAmountInr.toLocaleString()}
                      </div>
                      {clm.approvedAmountInr && (
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                          Approved: ₹{clm.approvedAmountInr.toLocaleString()}
                        </div>
                      )}
                      <div className="text-[10px] text-slate-400">Deductible: ₹{clm.deductibleInr.toLocaleString()}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          clm.status === 'settled' || clm.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : clm.status === 'rejected'
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                        }`}
                      >
                        {clm.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedClaim(clm)}
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: REPORT NEW INCIDENT */}
      {showNewIncidentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <AppIcon name="alert" size={16} className="text-orange-500" />
                <span>Log Operational Incident</span>
              </h3>
              <button onClick={() => setShowNewIncidentModal(false)} className="text-slate-400 hover:text-white p-1">
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateIncident} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Consignment ID</label>
                  <input
                    type="text"
                    required
                    value={newIncForm.shipmentId}
                    onChange={(e) => setNewIncForm({ ...newIncForm, shipmentId: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Carrier</label>
                  <select
                    value={newIncForm.carrierId}
                    onChange={(e) => setNewIncForm({ ...newIncForm, carrierId: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {carriers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Incident Type</label>
                  <select
                    value={newIncForm.type}
                    onChange={(e) => setNewIncForm({ ...newIncForm, type: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="cargo_damage">Cargo Damage</option>
                    <option value="cargo_loss">Cargo Loss</option>
                    <option value="theft">Theft / Tampering</option>
                    <option value="vehicle_breakdown">Vehicle Breakdown</option>
                    <option value="delivery_failure">Delivery Failure</option>
                    <option value="safety_incident">Safety Incident</option>
                    <option value="document_fraud">Document Fraud Concern</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Severity</label>
                  <select
                    value={newIncForm.severity}
                    onChange={(e) => setNewIncForm({ ...newIncForm, severity: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Incident Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Minor carton dampness reported during transit"
                  value={newIncForm.title}
                  onChange={(e) => setNewIncForm({ ...newIncForm, title: e.target.value })}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Detailed Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe the circumstances, route checkpoint, affected items..."
                  value={newIncForm.description}
                  onChange={(e) => setNewIncForm({ ...newIncForm, description: e.target.value })}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowNewIncidentModal(false)}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md"
                >
                  Create Incident Dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LODGE CARGO CLAIM */}
      {showNewClaimModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <AppIcon name="shield" size={16} className="text-orange-500" />
                <span>Lodge Freight Protection Claim</span>
              </h3>
              <button onClick={() => setShowNewClaimModal(false)} className="text-slate-400 hover:text-white p-1">
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateClaim} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Consignment ID</label>
                  <input
                    type="text"
                    required
                    value={newClaimForm.shipmentId}
                    onChange={(e) => setNewClaimForm({ ...newClaimForm, shipmentId: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Claim Type</label>
                  <select
                    value={newClaimForm.claimType}
                    onChange={(e) => setNewClaimForm({ ...newClaimForm, claimType: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="transit_damage">Transit Damage</option>
                    <option value="total_loss">Total Cargo Loss</option>
                    <option value="theft_pilferage">Theft / Pilferage</option>
                    <option value="spoilage_temperature">Temperature Spoilage</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Claimant Name (Shipper / Consignee)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Modern Home Appliances Ltd"
                    value={newClaimForm.claimantName}
                    onChange={(e) => setNewClaimForm({ ...newClaimForm, claimantName: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Claim Amount (INR)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={newClaimForm.claimedAmountInr}
                    onChange={(e) => setNewClaimForm({ ...newClaimForm, claimedAmountInr: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono font-bold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold uppercase text-[10px] mb-1">Policy / Certificate Reference</label>
                <input
                  type="text"
                  required
                  value={newClaimForm.policyReference}
                  onChange={(e) => setNewClaimForm({ ...newClaimForm, policyReference: e.target.value })}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500">
                Notice: VEXIVON facilitates documentation and evidence forwarding to licensed insurers under policy agreements. Settlement decisions are made directly by the underwriter.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowNewClaimModal(false)}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md"
                >
                  Submit Claim Dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: INSPECT INCIDENT DETAIL & RESOLUTION */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">{selectedIncident.title}</h3>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  ID: {selectedIncident.id} • Consignment: {selectedIncident.shipmentId}
                </div>
              </div>
              <button onClick={() => setSelectedIncident(null)} className="text-slate-400 hover:text-white p-1">
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
              {selectedIncident.description}
            </p>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Resolution Summary / Note</label>
              <textarea
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Enter investigation outcome, surveyor conclusions, or corrective action..."
                rows={2}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  updateIncidentStatus(selectedIncident.id, 'investigation', resolutionNote);
                  setSelectedIncident(null);
                  setResolutionNote('');
                }}
                className="px-3 py-1.5 bg-amber-500 text-white rounded-xl text-xs font-bold"
              >
                Set Under Investigation
              </button>
              <button
                type="button"
                onClick={() => {
                  updateIncidentStatus(selectedIncident.id, 'resolved', resolutionNote || 'Incident closed with operational survey.');
                  setSelectedIncident(null);
                  setResolutionNote('');
                }}
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                Mark Resolved
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: INSPECT CLAIM DETAIL */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">
                  Claim: {selectedClaim.claimReference}
                </h3>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  Consignment: {selectedClaim.shipmentId} • Claimant: {selectedClaim.claimantName}
                </div>
              </div>
              <button onClick={() => setSelectedClaim(null)} className="text-slate-400 hover:text-white p-1">
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Claim Amount:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  ₹{selectedClaim.claimedAmountInr.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Insurer Partner:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedClaim.insurerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Policy Reference:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedClaim.policyReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Status:</span>
                <span className="font-bold uppercase text-amber-600 dark:text-amber-400">{selectedClaim.status}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  updateClaimStatus(selectedClaim.id, 'submitted_to_provider');
                  setSelectedClaim(null);
                }}
                className="px-3 py-1.5 bg-blue-500 text-white rounded-xl text-xs font-bold"
              >
                Forward to Insurer
              </button>
              <button
                type="button"
                onClick={() => {
                  updateClaimStatus(selectedClaim.id, 'settled', selectedClaim.claimedAmountInr, `SETTLE-TXN-${Date.now().toString().slice(-6)}`);
                  setSelectedClaim(null);
                }}
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                Record Settlement
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Contextual Knowledge Base Drawer */}
      <ContextualHelpDrawer
        isOpen={!!contextualHelpKey}
        onClose={() => setContextualHelpKey(null)}
        triggerKey={contextualHelpKey || undefined}
        title="Cargo Protection & Claims Resolution Guide"
      />
    </div>
  );
};
