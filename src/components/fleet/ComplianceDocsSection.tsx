import React, { useState } from 'react';
import { AppIcon } from '../common/AppIcon';
import type {
  FleetDocument,
  FleetVehicle,
  FleetDriverFull,
} from '../../types/fleet';
import {
  getFleetDocuments,
  getFleetVehicles,
  getFleetDrivers,
  saveFleetDocument,
} from '../../data/mockFleet';

export const ComplianceDocsSection: React.FC = () => {
  const [documents, setDocuments] = useState<FleetDocument[]>(() => getFleetDocuments());
  const [vehicles] = useState<FleetVehicle[]>(() => getFleetVehicles());
  const [drivers] = useState<FleetDriverFull[]>(() => getFleetDrivers());
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'vehicle' | 'driver' | 'carrier'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<FleetDocument | null>(null);

  // Form State
  const [newDoc, setNewDoc] = useState<Partial<FleetDocument>>({
    category: 'fitness_certificate',
    entityType: 'vehicle',
    title: 'Road Fitness Certificate (Form 38)',
    documentNumber: '',
    issuingAuthority: 'State Transport Authority (RTO)',
    issueDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    entityId: '',
    entityName: '',
    secureFileRef: 'DOC-SCAN-CERT.pdf',
    status: 'verified',
    isMandatory: true,
  });

  const refreshDocuments = () => {
    setDocuments(getFleetDocuments());
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesCat = categoryFilter === 'all' || doc.entityType === categoryFilter;
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    const matchesQuery =
      doc.documentNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.issuingAuthority.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.entityName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesStatus && matchesQuery;
  });

  const getDaysRemaining = (expiryDateStr?: string) => {
    if (!expiryDateStr) return 999;
    const now = new Date();
    const expiry = new Date(expiryDateStr);
    return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getStatusBadge = (doc: FleetDocument) => {
    const days = getDaysRemaining(doc.expiryDate);
    if (doc.status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
          <AppIcon name="x-circle" size={13} /> Rejected
        </span>
      );
    }
    if (doc.status === 'pending') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
          <AppIcon name="clock" size={13} /> Pending Review
        </span>
      );
    }
    if (doc.status === 'expired' || days <= 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
          <AppIcon name="x-circle" size={13} /> Expired ({Math.abs(days)}d ago)
        </span>
      );
    }
    if (days <= 7) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 animate-pulse">
          <AppIcon name="alert" size={13} /> Expires in {days}d
        </span>
      );
    }
    if (days <= 30) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
          <AppIcon name="clock" size={13} /> Expiring ({days}d)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
        <AppIcon name="check-circle" size={13} /> Verified
      </span>
    );
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoc.documentNumber || !newDoc.issuingAuthority || !newDoc.entityId) {
      alert('Please fill out all required document fields.');
      return;
    }

    let resolvedName = newDoc.entityName || newDoc.entityId;
    if (newDoc.entityType === 'vehicle') {
      const v = vehicles.find((veh) => veh.plateNumber === newDoc.entityId || veh.id === newDoc.entityId);
      if (v) resolvedName = `${v.plateNumber} (${v.make} ${v.model})`;
    } else if (newDoc.entityType === 'driver') {
      const d = drivers.find((drv) => drv.id === newDoc.entityId);
      if (d) resolvedName = d.fullName;
    } else {
      resolvedName = 'VEXIVON Express Road Fleet';
    }

    const created: FleetDocument = {
      id: `DOC-${Date.now()}`,
      category: (newDoc.category as FleetDocument['category']) || 'fitness_certificate',
      title: newDoc.title || 'Official Statutory Document',
      entityType: (newDoc.entityType as 'vehicle' | 'driver' | 'carrier') || 'vehicle',
      entityId: newDoc.entityId,
      entityName: resolvedName,
      documentNumber: newDoc.documentNumber,
      issuingAuthority: newDoc.issuingAuthority,
      issueDate: newDoc.issueDate || '2025-01-01',
      expiryDate: newDoc.expiryDate,
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'Compliance Officer',
      fileSize: '2.4 MB',
      fileType: 'PDF',
      secureFileRef: newDoc.secureFileRef || `DOC_SCAN_${newDoc.documentNumber}.pdf`,
      status: 'verified',
      verifiedAt: new Date().toISOString(),
      verifiedBy: 'Senior Fleet Inspector',
      verificationMethod: 'gov_portal_api',
      isMandatory: true,
    };

    saveFleetDocument(created);
    refreshDocuments();
    setShowUploadModal(false);
    setSelectedDoc(created);
  };

  return (
    <div className="space-y-6">
      {/* Category Pills & Quick Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => setCategoryFilter('vehicle')}
          className={`cursor-pointer p-4 rounded-xl border transition-all ${
            categoryFilter === 'vehicle'
              ? 'bg-orange-50/50 border-orange-500/50 shadow-xs dark:bg-orange-950/20 dark:border-orange-700/50'
              : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-[#1E293B] dark:border-slate-700/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-orange-600 dark:text-orange-400 uppercase">
              Vehicle Compliance Vault
            </span>
            <AppIcon name="truck" size={20} className="text-orange-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {documents.filter((d) => d.entityType === 'vehicle').length} Documents
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            RC Books, Form 38 Fitness Certificates, All-India National Permits, PUCs.
          </p>
        </div>

        <div
          onClick={() => setCategoryFilter('driver')}
          className={`cursor-pointer p-4 rounded-xl border transition-all ${
            categoryFilter === 'driver'
              ? 'bg-blue-50/50 border-blue-500/50 shadow-xs dark:bg-blue-950/20 dark:border-blue-700/50'
              : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-[#1E293B] dark:border-slate-700/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400 uppercase">
              Driver Credentials Vault
            </span>
            <AppIcon name="user" size={20} className="text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {documents.filter((d) => d.entityType === 'driver').length} Credentials
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            SARATHI heavy commercial licenses, medical fitness, HazMat endorsements.
          </p>
        </div>

        <div
          onClick={() => setCategoryFilter('carrier')}
          className={`cursor-pointer p-4 rounded-xl border transition-all ${
            categoryFilter === 'carrier'
              ? 'bg-purple-50/50 border-purple-500/50 shadow-xs dark:bg-purple-950/20 dark:border-purple-700/50'
              : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-[#1E293B] dark:border-slate-700/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-purple-600 dark:text-purple-400 uppercase">
              Carrier Corporate Statutory
            </span>
            <AppIcon name="building" size={20} className="text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {documents.filter((d) => d.entityType === 'carrier').length} Filings
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            GST REG-06, MCA Certificate of Incorporation, Carriage by Road licenses.
          </p>
        </div>
      </div>

      {/* Control bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-[#1E293B] p-4 rounded-xl border border-slate-200 dark:border-slate-700/80">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              categoryFilter === 'all'
                ? 'bg-slate-900 text-white dark:bg-orange-500 dark:text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All Vaults ({documents.length})
          </button>
          <button
            onClick={() => setCategoryFilter('vehicle')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              categoryFilter === 'vehicle'
                ? 'bg-orange-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Vehicle Docs
          </button>
          <button
            onClick={() => setCategoryFilter('driver')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              categoryFilter === 'driver'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Driver Credentials
          </button>
          <button
            onClick={() => setCategoryFilter('carrier')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              categoryFilter === 'carrier'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Carrier Corporate
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <AppIcon name="search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search document #, authority..."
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
            <option value="all">All Statuses</option>
            <option value="verified">Verified Only</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="expired">Expired</option>
          </select>

          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-orange-500 hover:bg-orange-600 text-white rounded-lg shadow-xs transition-colors whitespace-nowrap"
          >
            <AppIcon name="plus" size={14} /> Upload Document
          </button>
        </div>
      </div>

      {/* Document Records Table */}
      <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Document Title & Number</th>
                <th className="py-3 px-4">Bound Entity</th>
                <th className="py-3 px-4">Issuing Authority</th>
                <th className="py-3 px-4">Validity Horizon</th>
                <th className="py-3 px-4">Audit Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No compliance documents match current filters.
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {doc.title}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px] mt-0.5">
                        {doc.documentNumber}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="capitalize font-medium text-slate-700 dark:text-slate-300">
                        {doc.entityType}
                      </span>
                      <div className="text-slate-400 font-mono text-[11px]">
                        {doc.entityName}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-700 dark:text-slate-300">
                        {doc.issuingAuthority}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-slate-700 dark:text-slate-300">
                        Exp: {doc.expiryDate || 'No Expiry (Permanent)'}
                      </div>
                      {doc.expiryDate && (
                        <div className="text-slate-400 text-[11px]">
                          {getDaysRemaining(doc.expiryDate) > 0
                            ? `${getDaysRemaining(doc.expiryDate)} days remaining`
                            : `Lapsed ${Math.abs(getDaysRemaining(doc.expiryDate))} days ago`}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">{getStatusBadge(doc)}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedDoc(doc)}
                        className="px-2.5 py-1 text-xs font-medium text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 rounded transition-colors"
                      >
                        Inspect Filing
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Detail Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400">
                  <AppIcon name="file-text" size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedDoc.title}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Ref: {selectedDoc.documentNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5"
              >
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="py-5 space-y-4 text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <div>
                  <div className="text-slate-400">Verification Status</div>
                  <div className="mt-1">{getStatusBadge(selectedDoc)}</div>
                </div>
                <div>
                  <div className="text-slate-400">Bound Entity</div>
                  <div className="font-semibold text-slate-900 dark:text-white capitalize mt-1">
                    {selectedDoc.entityType} ({selectedDoc.entityName})
                  </div>
                </div>
              </div>

              {selectedDoc.rejectionReason && (
                <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl text-red-700 dark:text-red-300">
                  <div className="font-bold flex items-center gap-1.5">
                    <AppIcon name="alert" size={14} /> Rejection Finding:
                  </div>
                  <p className="mt-1">{selectedDoc.rejectionReason}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400">Issuing Authority</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedDoc.issuingAuthority}
                  </div>
                </div>
                <div>
                  <label className="text-slate-400">Issue Date</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {selectedDoc.issueDate || 'N/A'}
                  </div>
                </div>
                <div>
                  <label className="text-slate-400">Expiry Date</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {selectedDoc.expiryDate || 'Permanent / No Expiry'}
                  </div>
                </div>
                <div>
                  <label className="text-slate-400">Verified By</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedDoc.verifiedBy || 'Pending Verification'}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-900/50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                  <AppIcon name="file-text" size={16} />
                  <span>File Scan: {selectedDoc.secureFileRef}</span>
                </div>
                <button
                  onClick={() => alert(`Simulated document viewer for: ${selectedDoc.secureFileRef}`)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 flex items-center gap-1"
                >
                  <AppIcon name="external-link" size={13} /> View Scan
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setSelectedDoc(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUploadSubmit}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <AppIcon name="plus" size={18} className="text-orange-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Upload Compliance Document
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Document Category *
                  </label>
                  <select
                    value={newDoc.entityType}
                    onChange={(e) => {
                      const et = e.target.value as 'vehicle' | 'driver' | 'carrier';
                      setNewDoc({
                        ...newDoc,
                        entityType: et,
                        entityId:
                          et === 'vehicle'
                            ? vehicles[0]?.plateNumber || ''
                            : et === 'driver'
                            ? drivers[0]?.id || ''
                            : 'CRR-VEXIVON-ROAD',
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="vehicle">Vehicle Document</option>
                    <option value="driver">Driver Credential</option>
                    <option value="carrier">Carrier Statutory</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newDoc.title}
                    onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                  Bind to Entity *
                </label>
                {newDoc.entityType === 'vehicle' ? (
                  <select
                    value={newDoc.entityId}
                    onChange={(e) => setNewDoc({ ...newDoc, entityId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.plateNumber}>
                        {v.plateNumber} ({v.make} {v.model})
                      </option>
                    ))}
                  </select>
                ) : newDoc.entityType === 'driver' ? (
                  <select
                    value={newDoc.entityId}
                    onChange={(e) => setNewDoc({ ...newDoc, entityId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.fullName} ({d.drivingLicenseNumber}) - {d.id}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    disabled
                    value="CRR-VEXIVON-ROAD (VEXIVON Express Road Fleet)"
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Document Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DL-MH04-2015-8829"
                    value={newDoc.documentNumber}
                    onChange={(e) => setNewDoc({ ...newDoc, documentNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Issuing Authority *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. RTO Delhi / Transport Dept"
                    value={newDoc.issuingAuthority}
                    onChange={(e) => setNewDoc({ ...newDoc, issuingAuthority: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newDoc.issueDate}
                    onChange={(e) => setNewDoc({ ...newDoc, issueDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Expiry Date (Leave blank if permanent)
                  </label>
                  <input
                    type="date"
                    value={newDoc.expiryDate}
                    onChange={(e) => setNewDoc({ ...newDoc, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-medium bg-orange-500 hover:bg-orange-600 text-white rounded-lg shadow-xs"
              >
                Submit for Verification
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
