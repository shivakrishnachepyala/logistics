import React, { useState } from 'react';
import { AppIcon } from '../common/AppIcon';
import type {
  FleetInsurancePolicy,
  InsuranceType,
  FleetVehicle,
} from '../../types/fleet';
import {
  getFleetInsurancePolicies,
  getFleetVehicles,
  saveFleetInsurancePolicy,
} from '../../data/mockFleet';

function formatINR(val: number): string {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} Lakh`;
  return `₹${val.toLocaleString('en-IN')}`;
}

export const InsuranceSection: React.FC = () => {
  const [policies, setPolicies] = useState<FleetInsurancePolicy[]>(() => getFleetInsurancePolicies());
  const [vehicles] = useState<FleetVehicle[]>(() => getFleetVehicles());
  const [activeTab, setActiveTab] = useState<'all' | InsuranceType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<FleetInsurancePolicy | null>(null);

  // Form state
  const [newPolicy, setNewPolicy] = useState<Partial<FleetInsurancePolicy>>({
    category: 'motor',
    policyNumber: '',
    policyTypeTitle: 'Commercial Vehicle Comprehensive & Third Party Package',
    insurerName: 'ICICI Lombard General Insurance',
    policyholder: 'VEXIVON Express Logistics Pvt Ltd',
    coverageLimitInr: 2500000,
    deductibleInr: 15000,
    startDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    entityType: 'vehicle',
    entityId: '',
    entityName: '',
    coverageScope: 'Standard Comprehensive Road Carrier Coverage',
    exclusions: ['Wilful damage', 'Driving under influence', 'Unlicensed operation'],
    policyDocumentRef: 'POL-COMM-ICICI-2026.pdf',
    verificationStatus: 'verified',
    verificationSource: 'irda_portal',
  });

  const refreshPolicies = () => {
    setPolicies(getFleetInsurancePolicies());
  };

  const filteredPolicies = policies.filter((policy) => {
    const matchesTab = activeTab === 'all' || policy.category === activeTab;
    const matchesQuery =
      policy.policyNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      policy.insurerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      policy.entityName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || policy.verificationStatus === statusFilter;
    return matchesTab && matchesQuery && matchesStatus;
  });

  const getDaysRemaining = (expiryDateStr: string) => {
    const now = new Date();
    const expiry = new Date(expiryDateStr);
    return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getStatusBadge = (policy: FleetInsurancePolicy) => {
    const days = getDaysRemaining(policy.expiryDate);
    if (policy.verificationStatus === 'expired' || days <= 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
          <AppIcon name="x-circle" size={13} /> Expired
        </span>
      );
    }
    if (days <= 7) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 animate-pulse">
          <AppIcon name="alert" size={13} /> Critical ({days}d left)
        </span>
      );
    }
    if (days <= 30) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
          <AppIcon name="clock" size={13} /> Expiring Soon ({days}d)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
        <AppIcon name="check-circle" size={13} /> Active ({days}d)
      </span>
    );
  };

  const getTypeName = (category: InsuranceType) => {
    switch (category) {
      case 'motor':
        return 'Motor / Road Vehicle Insurance';
      case 'cargo':
        return 'Transit Cargo Insurance';
      case 'carrier_liability':
        return 'Carrier Liability (Carriage by Road Act)';
      default:
        return category;
    }
  };

  const handleCreatePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPolicy.policyNumber || !newPolicy.insurerName || !newPolicy.expiryDate) {
      alert('Please fill out all mandatory policy fields.');
      return;
    }

    const assignedVeh = vehicles.find((v) => v.plateNumber === newPolicy.entityId || v.id === newPolicy.entityId);

    const created: FleetInsurancePolicy = {
      id: `POL-${Date.now()}`,
      category: newPolicy.category as InsuranceType,
      policyTypeTitle: newPolicy.policyTypeTitle || 'Comprehensive Commercial Freight Cover',
      insurerName: newPolicy.insurerName,
      policyNumber: newPolicy.policyNumber,
      entityType: newPolicy.category === 'motor' ? 'vehicle' : 'carrier',
      entityId: assignedVeh ? assignedVeh.plateNumber : 'CRR-VEXIVON-ROAD',
      entityName: assignedVeh ? `${assignedVeh.plateNumber} (${assignedVeh.make} ${assignedVeh.model})` : 'VEXIVON Express Road Fleet',
      policyholder: 'VEXIVON Express Logistics Pvt Ltd',
      coverageLimitInr: Number(newPolicy.coverageLimitInr) || 1000000,
      deductibleInr: Number(newPolicy.deductibleInr) || 0,
      startDate: newPolicy.startDate || new Date().toISOString().split('T')[0],
      expiryDate: newPolicy.expiryDate,
      coverageScope: newPolicy.coverageScope || 'General Cargo Transit & Carrier Liability',
      exclusions: ['Wilful negligence', 'Undeclared contraband'],
      policyDocumentRef: `POLICY-CERT-${newPolicy.policyNumber}.pdf`,
      verificationStatus: 'verified',
      verificationSource: 'irda_portal',
      verifiedAt: new Date().toISOString(),
      verifiedBy: 'Fleet Risk Auditor',
    };

    saveFleetInsurancePolicy(created);
    refreshPolicies();
    setShowAddModal(false);
    setSelectedPolicy(created);
  };

  return (
    <div className="space-y-6">
      {/* Policy Category Header & Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => setActiveTab('motor')}
          className={`cursor-pointer p-4 rounded-xl border transition-all ${
            activeTab === 'motor'
              ? 'bg-blue-50/50 border-blue-500/50 shadow-xs dark:bg-blue-950/20 dark:border-blue-700/50'
              : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-[#1E293B] dark:border-slate-700/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400 uppercase">
              Motor Vehicle Cover
            </span>
            <AppIcon name="shield" size={20} className="text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {policies.filter((p) => p.category === 'motor').length} Policies
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Third-party package, bumper-to-bumper, chassis & mechanical loss.
          </p>
        </div>

        <div
          onClick={() => setActiveTab('cargo')}
          className={`cursor-pointer p-4 rounded-xl border transition-all ${
            activeTab === 'cargo'
              ? 'bg-amber-50/50 border-amber-500/50 shadow-xs dark:bg-amber-950/20 dark:border-amber-700/50'
              : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-[#1E293B] dark:border-slate-700/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
              Transit Cargo Protection
            </span>
            <AppIcon name="shield" size={20} className="text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {policies.filter((p) => p.category === 'cargo').length} Policies
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            All-risk marine inland cargo policies covering freight value up to ₹5.0 Cr.
          </p>
        </div>

        <div
          onClick={() => setActiveTab('carrier_liability')}
          className={`cursor-pointer p-4 rounded-xl border transition-all ${
            activeTab === 'carrier_liability'
              ? 'bg-purple-50/50 border-purple-500/50 shadow-xs dark:bg-purple-950/20 dark:border-purple-700/50'
              : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-[#1E293B] dark:border-slate-700/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-purple-600 dark:text-purple-400 uppercase">
              Carrier Legal Liability (CLL)
            </span>
            <AppIcon name="shield" size={20} className="text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {policies.filter((p) => p.category === 'carrier_liability').length} Policies
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Statutory bailee liability compliance under Carriage by Road Act 2007.
          </p>
        </div>
      </div>

      {/* Control bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-[#1E293B] p-4 rounded-xl border border-slate-200 dark:border-slate-700/80">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'all'
                ? 'bg-slate-900 text-white dark:bg-orange-500 dark:text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All Policies ({policies.length})
          </button>
          <button
            onClick={() => setActiveTab('motor')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'motor'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Motor Insurance
          </button>
          <button
            onClick={() => setActiveTab('cargo')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'cargo'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Transit Cargo
          </button>
          <button
            onClick={() => setActiveTab('carrier_liability')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'carrier_liability'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Carrier Liability
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <AppIcon name="search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search policy #, insurer, vehicle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 w-52 sm:w-64"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Expiries</option>
            <option value="verified">Verified Only</option>
            <option value="pending">Pending</option>
            <option value="expired">Expired</option>
          </select>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-orange-500 hover:bg-orange-600 text-white rounded-lg shadow-xs transition-colors whitespace-nowrap"
          >
            <AppIcon name="plus" size={14} /> Register Policy
          </button>
        </div>
      </div>

      {/* Insurance Policies Table */}
      <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Policy & Underwriter</th>
                <th className="py-3 px-4">Classification</th>
                <th className="py-3 px-4">Coverage & Deductible</th>
                <th className="py-3 px-4">Bound Asset</th>
                <th className="py-3 px-4">Validity & Expiry</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredPolicies.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No insurance policies match current filters.
                  </td>
                </tr>
              ) : (
                filteredPolicies.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white font-mono">
                        {p.policyNumber}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <AppIcon name="building" size={13} />
                        {p.insurerName}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {getTypeName(p.category)}
                      </span>
                      <div className="text-slate-400 text-[11px] truncate max-w-xs">
                        {p.policyTypeTitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {formatINR(p.coverageLimitInr)}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                        Ded: {formatINR(p.deductibleInr)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2 py-0.5 rounded font-mono font-medium text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                        {p.entityName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-700 dark:text-slate-300 font-mono">
                        Exp: {p.expiryDate}
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        Start: {p.startDate}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">{getStatusBadge(p)}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedPolicy(p)}
                        className="px-2.5 py-1 text-xs font-medium text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 rounded transition-colors"
                      >
                        Inspect Policy
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Policy Details Modal */}
      {selectedPolicy && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400">
                  <AppIcon name="shield" size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Policy {selectedPolicy.policyNumber}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {getTypeName(selectedPolicy.category)} • {selectedPolicy.insurerName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPolicy(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5"
              >
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="py-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <div className="text-slate-400 font-medium">Cover Limit</div>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {formatINR(selectedPolicy.coverageLimitInr)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Deductible: {formatINR(selectedPolicy.deductibleInr)}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <div className="text-slate-400 font-medium">Policy Term & Validity</div>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {selectedPolicy.expiryDate}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Remaining: {getDaysRemaining(selectedPolicy.expiryDate)} days
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>Policy Scope & Stipulations</span>
                  {getStatusBadge(selectedPolicy)}
                </div>
                <p className="text-slate-600 dark:text-slate-300">
                  {selectedPolicy.coverageScope}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400">Assigned Asset</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedPolicy.entityName}
                  </div>
                </div>
                <div>
                  <label className="text-slate-400">Policyholder Entity</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedPolicy.policyholder}
                  </div>
                </div>
                <div>
                  <label className="text-slate-400">Verification Source</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5 uppercase">
                    {selectedPolicy.verificationSource.replace(/_/g, ' ')}
                  </div>
                </div>
                <div>
                  <label className="text-slate-400">Verified Timestamp</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {selectedPolicy.verifiedAt || '2026-02-15 10:30'}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-900/50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                  <AppIcon name="file-text" size={16} />
                  <span>Official Policy Schedule: {selectedPolicy.policyDocumentRef}</span>
                </div>
                <button
                  onClick={() => alert(`Certificate file reference: ${selectedPolicy.policyDocumentRef}`)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 flex items-center gap-1"
                >
                  <AppIcon name="external-link" size={13} /> View Certificate
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setSelectedPolicy(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Policy Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePolicy}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <AppIcon name="shield" size={20} className="text-orange-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Register New Fleet Insurance Policy
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Policy Classification *
                  </label>
                  <select
                    value={newPolicy.category}
                    onChange={(e) =>
                      setNewPolicy({ ...newPolicy, category: e.target.value as InsuranceType })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="motor">Motor / Vehicle Package Cover</option>
                    <option value="cargo">Transit Cargo Insurance</option>
                    <option value="carrier_liability">Carrier Legal Liability (CLL)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Policy Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. POL-MOT-99281-26"
                    value={newPolicy.policyNumber}
                    onChange={(e) => setNewPolicy({ ...newPolicy, policyNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Underwriting Insurer *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. HDFC ERGO General Insurance"
                    value={newPolicy.insurerName}
                    onChange={(e) => setNewPolicy({ ...newPolicy, insurerName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Coverage Limit (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={newPolicy.coverageLimitInr}
                    onChange={(e) =>
                      setNewPolicy({ ...newPolicy, coverageLimitInr: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newPolicy.startDate}
                    onChange={(e) => setNewPolicy({ ...newPolicy, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Expiry Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newPolicy.expiryDate}
                    onChange={(e) => setNewPolicy({ ...newPolicy, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                  Bind to Specific Vehicle (Optional)
                </label>
                <select
                  value={newPolicy.entityId}
                  onChange={(e) =>
                    setNewPolicy({ ...newPolicy, entityId: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="">Fleet-wide Master Policy (No Specific Truck)</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.plateNumber}>
                      {v.plateNumber} — {v.make} {v.model} ({v.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                  Coverage Scope & Endorsements
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Comprehensive commercial freight transit coverage with strike and civil commotion rider."
                  value={newPolicy.coverageScope}
                  onChange={(e) => setNewPolicy({ ...newPolicy, coverageScope: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-medium bg-orange-500 hover:bg-orange-600 text-white rounded-lg shadow-xs"
              >
                Register & Verify Policy
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
