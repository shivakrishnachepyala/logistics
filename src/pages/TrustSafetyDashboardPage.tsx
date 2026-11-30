import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  getCarriers,
  getVerifiedDrivers,
  getVerifiedVehicles,
  getComplianceDocuments,
  getInsurancePolicies,
  getComplianceExpiryAlerts,
  getTrustDashboardStats,
  updateCarrierStatus,
  updateDriverStatus,
  updateVehicleStatus,
  updateDocumentStatus,
  updateInsuranceStatus,
} from '../data/mockTrust';
import type {
  Carrier,
  VerifiedDriver,
  VerifiedVehicle,
  ComplianceDocument,
  InsurancePolicy,
  CarrierVerificationStatus,
  DriverVerificationStatus,
  VehicleVerificationStatus,
  DocumentStatus,
  InsuranceVerificationStatus,
} from '../types/trust';
import { AppIcon } from '../components/common/AppIcon';
import { TrustBadge } from '../components/trust/TrustBadge';
import { useEnterprise } from '../context/EnterpriseContext';

type TabKey = 'carriers' | 'drivers' | 'vehicles' | 'documents' | 'insurance' | 'expiry_alerts';

export const TrustSafetyDashboardPage: React.FC = () => {
  const { branchLabel } = useEnterprise();

  // Reactive state
  const [carriers, setCarriers] = useState<Carrier[]>(() => getCarriers());
  const [drivers, setDrivers] = useState<VerifiedDriver[]>(() => getVerifiedDrivers());
  const [vehicles, setVehicles] = useState<VerifiedVehicle[]>(() => getVerifiedVehicles());
  const [documents, setDocuments] = useState<ComplianceDocument[]>(() => getComplianceDocuments());
  const [insurance, setInsurance] = useState<InsurancePolicy[]>(() => getInsurancePolicies());
  const [alerts, setAlerts] = useState(() => getComplianceExpiryAlerts());
  const [stats, setStats] = useState(() => getTrustDashboardStats());

  const [activeTab, setActiveTab] = useState<TabKey>('carriers');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal States
  const [selectedCarrier, setSelectedCarrier] = useState<Carrier | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<VerifiedDriver | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<VerifiedVehicle | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<ComplianceDocument | null>(null);
  const [selectedPolicy, setSelectedPolicy] = useState<InsurancePolicy | null>(null);

  const [actionReason, setActionReason] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync state on updates
  useEffect(() => {
    const handleUpdate = () => {
      setCarriers(getCarriers());
      setDrivers(getVerifiedDrivers());
      setVehicles(getVerifiedVehicles());
      setDocuments(getComplianceDocuments());
      setInsurance(getInsurancePolicies());
      setAlerts(getComplianceExpiryAlerts());
      setStats(getTrustDashboardStats());
    };
    window.addEventListener('freightline_storage_update', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('freightline_storage_update', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Filtered Carriers
  const filteredCarriers = useMemo(() => {
    return carriers.filter((c) => {
      if (statusFilter !== 'all' && c.verificationStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.gstin.toLowerCase().includes(q) ||
          c.legalEntityName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [carriers, statusFilter, searchQuery]);

  // Filtered Drivers
  const filteredDrivers = useMemo(() => {
    return drivers.filter((d) => {
      if (statusFilter !== 'all' && d.verificationStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          d.fullName.toLowerCase().includes(q) ||
          d.id.toLowerCase().includes(q) ||
          d.drivingLicenseNumber.toLowerCase().includes(q) ||
          d.carrierName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [drivers, statusFilter, searchQuery]);

  // Filtered Vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (statusFilter !== 'all' && v.verificationStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          v.plateNumber.toLowerCase().includes(q) ||
          v.id.toLowerCase().includes(q) ||
          v.makeModel.toLowerCase().includes(q) ||
          v.carrierName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vehicles, statusFilter, searchQuery]);

  // Filtered Documents
  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      if (statusFilter !== 'all' && doc.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          doc.title.toLowerCase().includes(q) ||
          doc.documentNumber.toLowerCase().includes(q) ||
          doc.entityName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [documents, statusFilter, searchQuery]);

  // Filtered Insurance
  const filteredInsurance = useMemo(() => {
    return insurance.filter((p) => {
      if (statusFilter !== 'all' && p.verificationStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.policyNumber.toLowerCase().includes(q) ||
          p.insurerName.toLowerCase().includes(q) ||
          p.entityName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [insurance, statusFilter, searchQuery]);

  // Action Handlers
  const handleCarrierAction = (carrierId: string, status: CarrierVerificationStatus) => {
    updateCarrierStatus(carrierId, status, actionReason || 'Compliance action by Trust & Safety Administrator');
    setSelectedCarrier(null);
    setActionReason('');
    showToast(`Carrier ${carrierId} updated to ${status.toUpperCase()}`);
  };

  const handleDriverAction = (driverId: string, status: DriverVerificationStatus) => {
    updateDriverStatus(driverId, status, actionReason || 'Driver compliance review updated');
    setSelectedDriver(null);
    setActionReason('');
    showToast(`Driver ${driverId} status updated to ${status.toUpperCase()}`);
  };

  const handleVehicleAction = (vehicleId: string, status: VehicleVerificationStatus) => {
    updateVehicleStatus(vehicleId, status, actionReason || 'Vehicle registry action updated');
    setSelectedVehicle(null);
    setActionReason('');
    showToast(`Vehicle ${vehicleId} status updated to ${status.toUpperCase()}`);
  };

  const handleDocAction = (docId: string, status: DocumentStatus) => {
    updateDocumentStatus(docId, status, actionReason);
    setSelectedDoc(null);
    setActionReason('');
    showToast(`Document ${docId} marked as ${status.toUpperCase()}`);
  };

  const handlePolicyAction = (policyId: string, status: InsuranceVerificationStatus) => {
    updateInsuranceStatus(policyId, status, actionReason);
    setSelectedPolicy(null);
    setActionReason('');
    showToast(`Insurance policy ${policyId} marked as ${status.toUpperCase()}`);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-navy-900 text-white p-6 rounded-2xl border border-navy-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center font-heading font-black text-lg shadow-sm shrink-0">
              <AppIcon name="shield" size={20} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-heading font-bold tracking-tight text-white">
                  Trust & Safety Command Center
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-500/30">
                  Trust Before Transport
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                Real-time carrier onboarding verification, driver credential vaults, vehicle fitness compliance, and mandatory insurance enforcement across <strong className="text-white">{branchLabel}</strong>.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <Link
            to="/manager/transport-assignment"
            className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            <AppIcon name="transport" size={15} />
            <span>Dispatch Eligibility Check</span>
          </Link>
          <Link
            to="/manager/shipments"
            className="px-4 py-2.5 bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-semibold rounded-xl border border-navy-700 transition-all flex items-center gap-2"
          >
            <AppIcon name="shipments" size={15} />
            <span>Protected Consignments</span>
          </Link>
        </div>
      </div>

      {/* 2. Toast Notification */}
      {toastMessage && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3.5 text-emerald-900 dark:text-emerald-200 shadow-sm flex items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <AppIcon name="check-circle" size={16} className="text-emerald-500" />
            <span className="font-semibold">{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-700 hover:text-emerald-900">
            <AppIcon name="x" size={14} />
          </button>
        </div>
      )}

      {/* 3. Live Compliance Telemetry KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Verified Carriers</span>
            <AppIcon name="shield" size={14} className="text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1.5">
            {stats.verifiedCarriers}
            <span className="text-xs text-slate-400 font-normal ml-1">/ {stats.totalCarriers}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{stats.pendingCarriers} pending onboarding</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Verified Fleet</span>
            <AppIcon name="truck" size={14} className="text-teal-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1.5">
            {stats.verifiedVehicles}
            <span className="text-xs text-slate-400 font-normal ml-1">/ {stats.totalVehicles}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-teal-500"></span>
            <span>{stats.unverifiedVehicles} unverified/held</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Verified Drivers</span>
            <AppIcon name="user" size={14} className="text-sky-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1.5">
            {stats.verifiedDrivers}
            <span className="text-xs text-slate-400 font-normal ml-1">/ {stats.totalDrivers}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-500"></span>
            <span>Parivahan API Validated</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Document Alerts</span>
            <AppIcon name="file-text" size={14} className="text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-amber-600 dark:text-amber-400 mt-1.5">
            {stats.documentsExpiringSoon}
            <span className="text-xs text-rose-500 font-semibold ml-1">({stats.documentsExpired} exp)</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Vault Compliance</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Active Insurance</span>
            <AppIcon name="shield" size={14} className="text-indigo-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1.5">
            {insurance.filter((p) => p.verificationStatus === 'verified').length}
            <span className="text-xs text-slate-400 font-normal ml-1">policies</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            <span>₹7.5 Cr Total Cover</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Blocked Freight</span>
            <AppIcon name="alert" size={14} className="text-rose-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-rose-600 dark:text-rose-400 mt-1.5">
            {stats.freightBlockedDueToCompliance}
          </div>
          <div className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-semibold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>Trust Before Transport</span>
          </div>
        </div>
      </div>

      {/* 4. Tab Navigation and Search Bar */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-700 pb-3">
          {/* Tab buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
            {[
              { key: 'carriers' as TabKey, label: 'Carrier Directory', count: carriers.length, icon: 'shield' as const },
              { key: 'drivers' as TabKey, label: 'Driver Verification', count: drivers.length, icon: 'user' as const },
              { key: 'vehicles' as TabKey, label: 'Vehicle Registry', count: vehicles.length, icon: 'truck' as const },
              { key: 'documents' as TabKey, label: 'Document Vault', count: documents.length, icon: 'file-text' as const },
              { key: 'insurance' as TabKey, label: 'Insurance Verification', count: insurance.length, icon: 'credit-card' as const },
              { key: 'expiry_alerts' as TabKey, label: 'Expiry Alerts', count: alerts.length, icon: 'clock' as const, alertBadge: true },
            ].map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    setStatusFilter('all');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <AppIcon name={tab.icon} size={14} className={isActive ? 'text-white' : 'text-slate-400'} />
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : tab.alertBadge && alerts.length > 0
                        ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/manager/help"
              className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-orange-500 hover:underline flex items-center gap-1"
            >
              <AppIcon name="help" size={13} />
              <span>Trust Knowledge Base</span>
            </Link>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <Link
              to="/manager/carriers"
              className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
            >
              <span>Carrier Trust Profiles</span>
              <AppIcon name="external-link" size={13} />
            </Link>
          </div>
        </div>

        {/* Filters and search */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <AppIcon name="search" size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab.replace('_', ' ')} by ID, name, registration...`}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-400 whitespace-nowrap">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Statuses</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="conditional_approval">Conditional Approval</option>
              <option value="suspended">Suspended</option>
              <option value="expiring_soon">Expiring Soon</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>

        {/* 5. TAB A: CARRIER DIRECTORY TABLE */}
        {activeTab === 'carriers' && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Carrier ID & Entity</th>
                  <th className="px-4 py-3">Sourcing Type</th>
                  <th className="px-4 py-3">Modes & Fleet</th>
                  <th className="px-4 py-3">Risk & Safety</th>
                  <th className="px-4 py-3">Trust Standing</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filteredCarriers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>{c.name}</span>
                        {c.verificationStatus === 'verified' && (
                          <AppIcon name="check-circle" size={13} className="text-emerald-500" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {c.id} • {c.gstin}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 truncate max-w-xs">
                        {c.legalEntityName}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          c.carrierType === 'in_house'
                            ? 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 border border-orange-200 dark:border-orange-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {c.carrierType === 'in_house' ? 'In-House Fleet' : '3PL Partner'}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-1">{c.businessType}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {c.serviceModes.map((m) => (
                          <span
                            key={m}
                            className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-semibold uppercase"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {c.fleetSize} vehicles • {c.driverCount} drivers
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="font-bold text-slate-900 dark:text-white font-mono">{c.riskScore}/100</div>
                        <div className="w-16 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              c.riskScore >= 90
                                ? 'bg-emerald-500'
                                : c.riskScore >= 70
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${c.riskScore}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        ★ {c.safetyRating.toFixed(2)} • {c.onTimeRate}% On-Time
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          c.verificationStatus === 'verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : c.verificationStatus === 'conditional_approval'
                            ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800'
                            : c.verificationStatus === 'suspended'
                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            c.verificationStatus === 'verified'
                              ? 'bg-emerald-500'
                              : c.verificationStatus === 'suspended'
                              ? 'bg-rose-500'
                              : 'bg-amber-500'
                          }`}
                        />
                        {c.verificationStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedCarrier(c)}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold transition-colors"
                        >
                          Review
                        </button>
                        {c.verificationStatus !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => handleCarrierAction(c.id, 'verified')}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold shadow-2xs"
                          >
                            Verify
                          </button>
                        )}
                        {c.verificationStatus !== 'suspended' && (
                          <button
                            type="button"
                            onClick={() => handleCarrierAction(c.id, 'suspended')}
                            className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-lg text-xs font-semibold"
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
        )}

        {/* 6. TAB B: DRIVERS VERIFICATION TABLE */}
        {activeTab === 'drivers' && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Driver Name & ID</th>
                  <th className="px-4 py-3">Carrier Association</th>
                  <th className="px-4 py-3">Commercial DL & Validity</th>
                  <th className="px-4 py-3">Background Status</th>
                  <th className="px-4 py-3">Verification State</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filteredDrivers.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white">{d.fullName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {d.id} • {d.phone}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Gov ID: <span className="font-mono">{d.identityNumberMasked}</span> ({d.identityStatus})
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{d.carrierName}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Assigned Vehicle: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{d.assignedVehiclePlate || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-slate-800 dark:text-slate-200">{d.drivingLicenseNumber}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{d.licenseCategory}</div>
                      <div className="text-[11px] mt-0.5">
                        Valid till:{' '}
                        <span
                          className={`font-semibold ${
                            new Date(d.licenseValidity) < new Date()
                              ? 'text-rose-600 dark:text-rose-400 font-bold'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {d.licenseValidity}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          d.backgroundCheckStatus === 'cleared'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                        }`}
                      >
                        {d.backgroundCheckStatus}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-1 truncate max-w-xs">
                        {d.licenseVerificationSource}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          d.verificationStatus === 'verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : d.verificationStatus === 'expired'
                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        {d.verificationStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDriver(d)}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                        >
                          Details
                        </button>
                        {d.verificationStatus !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => handleDriverAction(d.id, 'verified')}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold"
                          >
                            Verify
                          </button>
                        )}
                        {d.verificationStatus !== 'suspended' && (
                          <button
                            type="button"
                            onClick={() => handleDriverAction(d.id, 'suspended')}
                            className="px-2.5 py-1 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300 rounded-lg text-xs font-semibold"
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
        )}

        {/* 7. TAB C: VEHICLES REGISTRY TABLE */}
        {activeTab === 'vehicles' && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Vehicle Plate & Model</th>
                  <th className="px-4 py-3">Carrier</th>
                  <th className="px-4 py-3">Capacity & Spec</th>
                  <th className="px-4 py-3">Statutory Expiries</th>
                  <th className="px-4 py-3">Verification State</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filteredVehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">{v.plateNumber}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{v.makeModel}</div>
                      <div className="text-[10px] text-slate-400">RC Status: {v.rcStatus}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{v.carrierName}</div>
                      <div className="text-[11px] text-slate-400">Driver: {v.assignedDriverName || 'None'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{v.capacityKg.toLocaleString()} kg</div>
                      <div className="text-[11px] text-slate-400">{v.capacityCbm} CBM • {v.type}</div>
                    </td>
                    <td className="px-4 py-3 space-y-0.5 text-[11px]">
                      <div>
                        Fitness: <span className="font-mono">{v.fitnessExpiry}</span>
                      </div>
                      <div>
                        Insurance:{' '}
                        <span
                          className={`font-mono ${
                            new Date(v.motorInsuranceExpiry) < new Date()
                              ? 'text-rose-600 dark:text-rose-400 font-bold'
                              : ''
                          }`}
                        >
                          {v.motorInsuranceExpiry}
                        </span>
                      </div>
                      <div>
                        PUC: <span className="font-mono">{v.pucExpiry}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          v.verificationStatus === 'verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : v.verificationStatus === 'expired'
                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        {v.verificationStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedVehicle(v)}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                        >
                          Audit
                        </button>
                        {v.verificationStatus !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => handleVehicleAction(v.id, 'verified')}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold"
                          >
                            Verify
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 8. TAB D: DOCUMENT COMPLIANCE VAULT */}
        {activeTab === 'documents' && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Document Title & Number</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Associated Entity</th>
                  <th className="px-4 py-3">Validity & Dates</th>
                  <th className="px-4 py-3">Vault Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <AppIcon name="file-text" size={13} className="text-orange-500 shrink-0" />
                        <span>{doc.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        Doc No: {doc.documentNumber} • {doc.fileSize}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate max-w-xs">
                        Ref: {doc.secureFileRef}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {doc.category.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{doc.entityName}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-mono">{doc.entityType} • {doc.entityId}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[11px]">Issued: {doc.issueDate}</div>
                      {doc.expiryDate && (
                        <div
                          className={`text-[11px] font-semibold ${
                            new Date(doc.expiryDate) < new Date()
                              ? 'text-rose-600 dark:text-rose-400 font-bold'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          Expires: {doc.expiryDate}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          doc.status === 'verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : doc.status === 'expired'
                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : doc.status === 'expiring_soon'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                            : 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                        }`}
                      >
                        {doc.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDoc(doc)}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                        >
                          Inspect
                        </button>
                        {doc.status !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => handleDocAction(doc.id, 'verified')}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold"
                          >
                            Validate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 9. TAB E: INSURANCE POLICIES TABLE */}
        {activeTab === 'insurance' && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Policy Number & Insurer</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Associated Entity</th>
                  <th className="px-4 py-3">Coverage Limit & Excess</th>
                  <th className="px-4 py-3">Validity</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filteredInsurance.map((pol) => (
                  <tr key={pol.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">{pol.policyNumber}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">{pol.insurerName}</div>
                      <div className="text-[10px] text-slate-400">ID: {pol.id}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
                        {pol.category.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{pol.entityName}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-mono">{pol.entityType} • {pol.entityId}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white font-mono">
                        ₹{(pol.coverageLimitInr / 100000).toFixed(1)} Lakhs
                      </div>
                      <div className="text-[10px] text-slate-400">Deductible: ₹{pol.deductibleInr.toLocaleString()}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[11px]">Start: {pol.startDate}</div>
                      <div
                        className={`text-[11px] font-semibold ${
                          new Date(pol.expiryDate) < new Date()
                            ? 'text-rose-600 dark:text-rose-400 font-bold'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Exp: {pol.expiryDate}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          pol.verificationStatus === 'verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : pol.verificationStatus === 'expired'
                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        {pol.verificationStatus}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-0.5">{pol.verificationSource}</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedPolicy(pol)}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                        >
                          Audit
                        </button>
                        {pol.verificationStatus !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => handlePolicyAction(pol.id, 'verified')}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold"
                          >
                            Verify
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 10. TAB F: AUTOMATED COMPLIANCE EXPIRY ALERTS */}
        {activeTab === 'expiry_alerts' && (
          <div className="space-y-3">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <AppIcon name="clock" size={16} className="text-amber-600 shrink-0" />
              <span>
                <strong>Automated Monitoring Cadence:</strong> Documents and policies are checked at 30, 15, 7, 3 days and on expiry. Documents marked with <strong>Blocks Freight</strong> will instantly prevent new consignments from being dispatched to that carrier or vehicle.
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-4 py-3">Alert Scope & Entity</th>
                    <th className="px-4 py-3">Document / Credential</th>
                    <th className="px-4 py-3">Expiry Date</th>
                    <th className="px-4 py-3">Remaining Time</th>
                    <th className="px-4 py-3">Assignment Impact</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                  {alerts.map((alt) => (
                    <tr
                      key={alt.id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                        alt.daysRemaining <= 0 ? 'bg-rose-50/40 dark:bg-rose-950/20' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">{alt.entityName}</div>
                        <div className="text-[10px] text-slate-400 font-mono uppercase">
                          {alt.entityType} • {alt.entityId}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{alt.documentTitle}</div>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold">{alt.expiryDate}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                            alt.daysRemaining <= 0
                              ? 'bg-rose-500 text-white'
                              : alt.daysRemaining <= 3
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                              : alt.daysRemaining <= 15
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                              : 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                          }`}
                        >
                          {alt.daysRemaining <= 0 ? 'EXPIRED' : `${alt.daysRemaining} days remaining`}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {alt.blocksAssignment ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                            <AppIcon name="alert" size={13} />
                            <span>Freight Assignment BLOCKED</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-medium">Eligible (Monitoring)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to="/manager/transport-assignment"
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                        >
                          Check Roster
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: CARRIER AUDIT & COMPLIANCE REVIEW */}
      {selectedCarrier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-white">
                    {selectedCarrier.name}
                  </h3>
                  <TrustBadge
                    type={
                      selectedCarrier.verificationStatus === 'verified'
                        ? 'verified_carrier'
                        : selectedCarrier.verificationStatus === 'conditional_approval'
                        ? 'conditional_approval'
                        : 'eligibility_blocked'
                    }
                    size="sm"
                  />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  ID: {selectedCarrier.id} • CIN: {selectedCarrier.registrationNumber}
                </div>
              </div>
              <button
                onClick={() => setSelectedCarrier(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1"
              >
                <AppIcon name="x" size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Legal Entity</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedCarrier.legalEntityName}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">GSTIN & PAN</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {selectedCarrier.gstin} ({selectedCarrier.panNumber})
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Authorized Rep</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedCarrier.authorizedRepresentative}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Contact Details</span>
                <span className="text-slate-700 dark:text-slate-300">{selectedCarrier.contactPhone}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Fleet & Drivers</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedCarrier.fleetSize} vehicles • {selectedCarrier.driverCount} drivers
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Trust & Risk Score</span>
                <span className="font-bold text-orange-600 dark:text-orange-400 font-mono text-sm">
                  {selectedCarrier.riskScore}/100 (★ {selectedCarrier.safetyRating.toFixed(2)})
                </span>
              </div>
            </div>

            {/* Audit notes input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Audit Review Notes / Reason
              </label>
              <textarea
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="Enter verification notes, justification for approval/suspension, or evidence reference..."
                rows={2}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Audit trail */}
            {selectedCarrier.auditLog && selectedCarrier.auditLog.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Historical Audit Trail
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {selectedCarrier.auditLog.map((log) => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                          {log.performedBy} ({log.role})
                        </span>
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200 mt-1">{log.action}</div>
                      {log.notes && <div className="text-slate-500 dark:text-slate-400 mt-0.5">{log.notes}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              <Link
                to={`/manager/carriers?id=${selectedCarrier.id}`}
                className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
              >
                <span>View Full Trust Profile</span>
                <AppIcon name="external-link" size={13} />
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCarrierAction(selectedCarrier.id, 'suspended')}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold"
                >
                  Suspend Carrier
                </button>
                <button
                  type="button"
                  onClick={() => handleCarrierAction(selectedCarrier.id, 'conditional_approval')}
                  className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 border border-orange-200 dark:border-orange-800 rounded-xl text-xs font-bold"
                >
                  Conditional Approval
                </button>
                <button
                  type="button"
                  onClick={() => handleCarrierAction(selectedCarrier.id, 'verified')}
                  className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md"
                >
                  Approve Verification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DOCUMENT VAULT INSPECTION */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">{selectedDoc.title}</h3>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  ID: {selectedDoc.id} • Doc No: {selectedDoc.documentNumber}
                </div>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="text-slate-400 hover:text-white p-1">
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Associated Entity:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedDoc.entityName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Category:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedDoc.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Validity Period:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {selectedDoc.issueDate} {selectedDoc.expiryDate ? `to ${selectedDoc.expiryDate}` : '(Permanent)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Verification Engine:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedDoc.verificationMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Vault Token:</span>
                <span className="font-mono text-[11px] text-orange-500">{selectedDoc.secureFileRef}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleDocAction(selectedDoc.id, 'rejected')}
                className="px-3 py-1.5 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300 rounded-xl text-xs font-bold"
              >
                Reject Document
              </button>
              <button
                type="button"
                onClick={() => handleDocAction(selectedDoc.id, 'verified')}
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Verify & Seal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DRIVER INSPECTION */}
      {selectedDriver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">{selectedDriver.fullName}</h3>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  ID: {selectedDriver.id} • Carrier: {selectedDriver.carrierName}
                </div>
              </div>
              <button onClick={() => setSelectedDriver(null)} className="text-slate-400 hover:text-white p-1">
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">License Number:</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{selectedDriver.drivingLicenseNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">DL Category:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedDriver.licenseCategory}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">DL Validity:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedDriver.licenseValidity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Aadhaar (Masked):</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedDriver.identityNumberMasked}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Background Check:</span>
                <span className="font-semibold uppercase text-emerald-600 dark:text-emerald-400">{selectedDriver.backgroundCheckStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Verification Source:</span>
                <span className="text-slate-700 dark:text-slate-300">{selectedDriver.licenseVerificationSource}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleDriverAction(selectedDriver.id, 'suspended')}
                className="px-3 py-1.5 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300 rounded-xl text-xs font-bold"
              >
                Suspend
              </button>
              <button
                type="button"
                onClick={() => handleDriverAction(selectedDriver.id, 'verified')}
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Verify Driver
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VEHICLE INSPECTION */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white font-mono">{selectedVehicle.plateNumber}</h3>
                <div className="text-xs text-slate-400 mt-0.5">
                  ID: {selectedVehicle.id} • {selectedVehicle.makeModel} ({selectedVehicle.carrierName})
                </div>
              </div>
              <button onClick={() => setSelectedVehicle(null)} className="text-slate-400 hover:text-white p-1">
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Vehicle Type:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedVehicle.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payload Capacity:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedVehicle.capacityKg.toLocaleString()} kg / {selectedVehicle.capacityCbm} CBM
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Fitness Expiry:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedVehicle.fitnessExpiry}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">PUC Expiry:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedVehicle.pucExpiry}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Motor Insurance Expiry:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedVehicle.motorInsuranceExpiry}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">National Permit:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedVehicle.nationalPermitExpiry || 'N/A'}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleVehicleAction(selectedVehicle.id, 'suspended')}
                className="px-3 py-1.5 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300 rounded-xl text-xs font-bold"
              >
                Suspend
              </button>
              <button
                type="button"
                onClick={() => handleVehicleAction(selectedVehicle.id, 'verified')}
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Verify Vehicle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: POLICY INSPECTION */}
      {selectedPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">{selectedPolicy.insurerName}</h3>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  Policy No: {selectedPolicy.policyNumber} • ID: {selectedPolicy.id}
                </div>
              </div>
              <button onClick={() => setSelectedPolicy(null)} className="text-slate-400 hover:text-white p-1">
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Category:</span>
                <span className="font-semibold text-slate-900 dark:text-white uppercase">{selectedPolicy.category.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Insured Entity:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedPolicy.entityName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Coverage Limit:</span>
                <span className="font-semibold text-slate-900 dark:text-white">₹{(selectedPolicy.coverageLimitInr / 100000).toFixed(1)} Lakh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Deductible:</span>
                <span className="font-semibold text-slate-900 dark:text-white">₹{selectedPolicy.deductibleInr.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Validity:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {selectedPolicy.startDate} to {selectedPolicy.expiryDate}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Verification Source:</span>
                <span className="text-slate-700 dark:text-slate-300">{selectedPolicy.verificationSource}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handlePolicyAction(selectedPolicy.id, 'expired')}
                className="px-3 py-1.5 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300 rounded-xl text-xs font-bold"
              >
                Mark Expired
              </button>
              <button
                type="button"
                onClick={() => handlePolicyAction(selectedPolicy.id, 'verified')}
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Verify Policy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
