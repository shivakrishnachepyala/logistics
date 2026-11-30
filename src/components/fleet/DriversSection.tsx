import React, { useState, useMemo } from 'react';
import { AppIcon } from '../common/AppIcon';
import type { FleetDriverFull, DriverVerificationStatus, DriverAvailability } from '../../types/fleet';
import { evaluateDriverCompliance } from '../../services/fleetComplianceEngine';

interface DriversSectionProps {
  drivers: FleetDriverFull[];
  onSaveDriver: (driver: FleetDriverFull) => void;
  _onUpdateStatus?: (id: string, status: DriverVerificationStatus, reviewerName: string, reason?: string) => void;
  onUpdateStatus?: (id: string, status: DriverVerificationStatus, reviewerName: string, reason?: string) => void;
  onUpdateAvailability: (id: string, availability: DriverAvailability) => { success: boolean; message?: string };
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

export const DriversSection: React.FC<DriversSectionProps> = ({
  drivers,
  onSaveDriver,
  onUpdateStatus: _onUpdateStatus,
  onUpdateAvailability,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal,
}) => {
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  // Selected Driver for Profile
  const [selectedDriver, setSelectedDriver] = useState<FleetDriverFull | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'credentials' | 'compliance' | 'assignments' | 'audit'>('credentials');
  const [actionError, setActionError] = useState<string | null>(null);

  // New Driver Form State
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('+91 ');
  const [formEmail, setFormEmail] = useState('');
  const [formDob, _setFormDob] = useState('1990-01-01');
  const [formAadhaarMasked, _setFormAadhaarMasked] = useState('•••• •••• ');
  const [formDlNumber, setFormDlNumber] = useState('');
  const [formLicenseClass, setFormLicenseClass] = useState<'HMV Commercial Heavy Transport' | 'LMV Commercial Transport' | 'Hazardous Goods Transport Endorsement' | 'Multi-Axle Heavy Articulated'>('HMV Commercial Heavy Transport');
  const [formAuthority, setFormAuthority] = useState('RTO Delhi Central (DL-01)');
  const [formIssueDate, setFormIssueDate] = useState('2020-01-10');
  const [formExpiryDate, setFormExpiryDate] = useState('2032-01-09');
  const [formExpYears, setFormExpYears] = useState<number>(8);
  const [formMedExpiry, _setFormMedExpiry] = useState('2027-06-30');
  const [formEmergencyName, setFormEmergencyName] = useState('');
  const [formEmergencyRelation, setFormEmergencyRelation] = useState('Spouse');
  const [formEmergencyPhone, setFormEmergencyPhone] = useState('+91 ');

  // Filtered drivers list
  const filteredDrivers = useMemo(() => {
    return drivers.filter(d => {
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        d.fullName.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q) ||
        d.drivingLicenseNumber.toLowerCase().includes(q) ||
        (d.assignedVehiclePlate && d.assignedVehiclePlate.toLowerCase().includes(q));

      const matchClass = classFilter === 'all' || d.licenseClass === classFilter;
      const matchStatus = statusFilter === 'all' || d.verificationStatus === statusFilter;
      const matchAvail = availabilityFilter === 'all' || d.availability === availabilityFilter;

      return matchQuery && matchClass && matchStatus && matchAvail;
    });
  }, [drivers, searchQuery, classFilter, statusFilter, availabilityFilter]);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDlNumber.trim()) return;

    const newDriver: FleetDriverFull = {
      id: `DRV-${Date.now().toString().slice(-4)}`,
      carrierId: 'CRR-VEXIVON-ROAD',
      carrierName: 'VEXIVON Express Road Fleet',
      fullName: formName.trim(),
      phone: formPhone.trim(),
      email: formEmail.trim() || `${formName.toLowerCase().replace(/\s+/g, '.')}@vexivon.in`,
      dateOfBirth: formDob,
      age: 2026 - parseInt(formDob.split('-')[0]),
      identityType: 'Aadhaar Card',
      identityNumberMasked: formAadhaarMasked.trim() || '•••• •••• 9988',
      identityStatus: 'verified',
      drivingLicenseNumber: formDlNumber.toUpperCase().trim(),
      licenseClass: formLicenseClass,
      licenseIssuingAuthority: formAuthority,
      licenseIssueDate: formIssueDate,
      licenseExpiry: formExpiryDate,
      experienceYears: Number(formExpYears),
      emergencyContact: {
        name: formEmergencyName || 'Family Contact',
        relationship: formEmergencyRelation,
        phone: formEmergencyPhone,
      },
      medicalFitnessExpiry: formMedExpiry,
      backgroundCheckStatus: 'cleared',
      verificationStatus: 'pending',
      availability: 'available',
      currentLocation: 'Delhi Central Hub (DEL)',
      safetyRating: 5.0,
      incidentCount: 0,
      shiftHoursLogged: 0,
      assignmentHistory: [],
      incidentHistory: [],
      auditLog: [
        {
          id: `AUD-DRV-${Date.now()}`,
          timestamp: new Date().toISOString(),
          performedBy: 'HR Onboarding Officer',
          role: 'Staff',
          action: 'REGISTERED',
          newStatus: 'pending',
          notes: 'Driver enrolled on platform; awaiting driving license and background verification review.',
        },
      ],
    };

    onSaveDriver(newDriver);
    onCloseAddModal();
    // Reset form
    setFormName('');
    setFormDlNumber('');
  };

  const handleAvailabilityToggle = (driver: FleetDriverFull, targetAvail: DriverAvailability) => {
    setActionError(null);
    const res = onUpdateAvailability(driver.id, targetAvail);
    if (!res.success) {
      setActionError(res.message || 'Action prohibited');
    } else if (selectedDriver && selectedDriver.id === driver.id) {
      setSelectedDriver({ ...selectedDriver, availability: targetAvail });
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar & Filters */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading font-black text-lg text-slate-900 dark:text-white">
              Verified Commercial Drivers
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage driver licenses, commercial HMV endorsements, medical certifications, safety records, and shift duty states.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <AppIcon name="plus" size={15} />
              <span>Register New Driver</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-700/60 text-xs">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search driver, phone, license..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <span className="absolute left-2.5 top-2.5 text-slate-400 pointer-events-none">
              <AppIcon name="search" size={14} />
            </span>
          </div>

          {/* License Class Filter */}
          <div>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All License Classes</option>
              <option value="HMV Commercial Heavy Transport">HMV Heavy Commercial</option>
              <option value="Multi-Axle Heavy Articulated">Multi-Axle Heavy Articulated</option>
              <option value="Hazardous Goods Transport Endorsement">Hazardous Goods Endorsed</option>
              <option value="LMV Commercial Transport">LMV Commercial Transport</option>
            </select>
          </div>

          {/* Verification Status */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Verification Statuses</option>
              <option value="verified">Verified Driver</option>
              <option value="conditional">Conditional Approval</option>
              <option value="pending">Pending Verification</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          {/* Availability */}
          <div>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Availability States</option>
              <option value="available">Available for Run</option>
              <option value="on_duty">On Highway Duty</option>
              <option value="unavailable">Unavailable</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Drivers Table */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200/90 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Pilot Name & ID</th>
                <th className="py-3 px-4">Driving Licence & Class</th>
                <th className="py-3 px-4">Licence Validity</th>
                <th className="py-3 px-4">Experience & Rating</th>
                <th className="py-3 px-4">Assigned Truck</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-4">Duty State</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDrivers.map((d) => (
                <tr
                  key={d.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                >
                  {/* 1. Name & Contact */}
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-bold flex items-center justify-center shrink-0">
                        {d.fullName.charAt(0)}
                      </div>
                      <div>
                        <div>{d.fullName}</div>
                        <div className="font-mono text-[10px] text-slate-400 font-normal">
                          {d.id} • {d.phone}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* 2. License Number & Class */}
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {d.drivingLicenseNumber}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                      {d.licenseClass}
                    </div>
                  </td>

                  {/* 3. Validity */}
                  <td className="py-3.5 px-4 font-mono">
                    <div className={new Date(d.licenseExpiry) < new Date() ? 'text-rose-500 font-bold' : 'text-slate-900 dark:text-white font-medium'}>
                      Exp: {d.licenseExpiry}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Med: {d.medicalFitnessExpiry}
                    </div>
                  </td>

                  {/* 4. Experience & Safety */}
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {d.experienceYears} Years Exp
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      ★ {d.safetyRating.toFixed(1)} / 5.0
                    </div>
                  </td>

                  {/* 5. Assigned Truck */}
                  <td className="py-3.5 px-4 font-mono font-medium">
                    {d.assignedVehiclePlate ? (
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[10px] font-bold">
                        {d.assignedVehiclePlate}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">Unassigned</span>
                    )}
                  </td>

                  {/* 6. Verification Status */}
                  <td className="py-3.5 px-4">
                    {d.verificationStatus === 'verified' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                        <AppIcon name="check" size={11} /> VERIFIED
                      </span>
                    )}
                    {d.verificationStatus === 'conditional' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
                        <AppIcon name="alert" size={11} /> CONDITIONAL
                      </span>
                    )}
                    {d.verificationStatus === 'pending' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <AppIcon name="clock" size={11} /> PENDING
                      </span>
                    )}
                    {d.verificationStatus === 'suspended' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
                        <AppIcon name="lock" size={11} /> SUSPENDED
                      </span>
                    )}
                  </td>

                  {/* 7. Duty State */}
                  <td className="py-3.5 px-4">
                    {d.availability === 'available' && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/40">
                        Available
                      </span>
                    )}
                    {d.availability === 'on_duty' && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/40">
                        On Duty
                      </span>
                    )}
                    {d.availability === 'unavailable' && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        Off Duty
                      </span>
                    )}
                    {d.availability === 'suspended' && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/40">
                        Suspended
                      </span>
                    )}
                  </td>

                  {/* 8. Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDriver(d);
                        setActiveProfileTab('credentials');
                      }}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition-colors"
                    >
                      Profile & Audit →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. MODAL: DRIVER REGISTRATION (PHASE 4 COMPLETE SPEC) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <h3 className="text-lg font-heading font-black text-slate-900 dark:text-white">
                  Commercial Driver Onboarding
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Register commercial heavy vehicle pilot credentials for VEXIVON freight assignment eligibility.
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseAddModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <AppIcon name="x" size={18} />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
              {/* Row 1: Name, Phone, Email */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Staff Email
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="name@vexivon.in"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Row 2: Driving Licence Details */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 rounded-2xl space-y-3">
                <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                  Commercial Driving Licence (DL) Details
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-0.5">DL Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. DL-04201889201"
                      value={formDlNumber}
                      onChange={(e) => setFormDlNumber(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white font-mono uppercase font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-0.5">Licence Class *</label>
                    <select
                      value={formLicenseClass}
                      onChange={(e) => setFormLicenseClass(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white"
                    >
                      <option value="HMV Commercial Heavy Transport">HMV Commercial Heavy</option>
                      <option value="Multi-Axle Heavy Articulated">Multi-Axle Heavy Articulated</option>
                      <option value="Hazardous Goods Transport Endorsement">Hazardous Goods Endorsed</option>
                      <option value="LMV Commercial Transport">LMV Commercial Transport</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-0.5">Issuing Authority (RTO) *</label>
                    <input
                      type="text"
                      required
                      value={formAuthority}
                      onChange={(e) => setFormAuthority(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="block text-slate-500 mb-0.5">Issue Date</label>
                    <input
                      type="date"
                      value={formIssueDate}
                      onChange={(e) => setFormIssueDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-0.5">Expiry Date *</label>
                    <input
                      type="date"
                      required
                      value={formExpiryDate}
                      onChange={(e) => setFormExpiryDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-0.5">Experience (Years)</label>
                    <input
                      type="number"
                      value={formExpYears}
                      onChange={(e) => setFormExpYears(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Row 3: Emergency Contact & Medical */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Emergency Contact Name
                  </label>
                  <input
                    type="text"
                    value={formEmergencyName}
                    onChange={(e) => setFormEmergencyName(e.target.value)}
                    placeholder="e.g. Smt. Sunita Devi"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Relationship
                  </label>
                  <input
                    type="text"
                    value={formEmergencyRelation}
                    onChange={(e) => setFormEmergencyRelation(e.target.value)}
                    placeholder="e.g. Spouse / Brother"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Emergency Phone
                  </label>
                  <input
                    type="text"
                    value={formEmergencyPhone}
                    onChange={(e) => setFormEmergencyPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={onCloseAddModal}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shadow-sm"
                >
                  Submit Driver Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. MODAL: DRIVER PROFILE & AUDIT VIEWER */}
      {selectedDriver && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-6 my-8 text-xs">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-heading font-black text-base text-slate-900 dark:text-white">
                    {selectedDriver.fullName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-mono text-[11px] font-bold">
                    {selectedDriver.id}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Carrier: {selectedDriver.carrierName} • Experience: {selectedDriver.experienceYears} Years
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDriver(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <AppIcon name="x" size={18} />
                </button>
              </div>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
                <span>{actionError}</span>
                <button onClick={() => setActionError(null)} className="font-bold">✕</button>
              </div>
            )}

            {/* Profile Navigation Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-700 gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveProfileTab('credentials')}
                className={`pb-2 border-b-2 transition-colors ${
                  activeProfileTab === 'credentials'
                    ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Driving Credentials
              </button>
              <button
                type="button"
                onClick={() => setActiveProfileTab('compliance')}
                className={`pb-2 border-b-2 transition-colors ${
                  activeProfileTab === 'compliance'
                    ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Safety & Compliance
              </button>
              <button
                type="button"
                onClick={() => setActiveProfileTab('assignments')}
                className={`pb-2 border-b-2 transition-colors ${
                  activeProfileTab === 'assignments'
                    ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Assignments ({selectedDriver.assignmentHistory.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveProfileTab('audit')}
                className={`pb-2 border-b-2 transition-colors ${
                  activeProfileTab === 'audit'
                    ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Verification Audit Log
              </button>
            </div>

            {/* TAB 1: DRIVING CREDENTIALS */}
            {activeProfileTab === 'credentials' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Licence Number</div>
                      <div className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                        {selectedDriver.drivingLicenseNumber}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300">
                      {selectedDriver.licenseClass}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700/80">
                    <div>
                      <div className="text-slate-400">Issuing Authority</div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{selectedDriver.licenseIssuingAuthority}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Licence Expiry</div>
                      <div className="font-mono font-bold text-slate-800 dark:text-slate-200">{selectedDriver.licenseExpiry}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Medical Fitness Expiry</div>
                      <div className="font-mono font-bold text-slate-800 dark:text-slate-200">{selectedDriver.medicalFitnessExpiry}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                      Personal & Identity Protection
                    </div>
                    <div>Aadhaar / Gov ID: <strong className="font-mono">{selectedDriver.identityNumberMasked}</strong></div>
                    <div>Age: <strong>{selectedDriver.age} Years</strong> (DOB: {selectedDriver.dateOfBirth})</div>
                    <div>Emergency Contact: <strong>{selectedDriver.emergencyContact.name} ({selectedDriver.emergencyContact.relationship})</strong></div>
                    <div>Emergency Phone: <strong className="font-mono">{selectedDriver.emergencyContact.phone}</strong></div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                      Operational Assignment Status
                    </div>
                    <div>Duty Availability: <strong className="capitalize">{selectedDriver.availability}</strong></div>
                    <div>Assigned Truck: <strong>{selectedDriver.assignedVehiclePlate || 'None'}</strong></div>
                    <div>Current Consignment: <strong>{selectedDriver.currentShipmentId || 'None (Idle)'}</strong></div>
                    <div>Safety Rating: <strong className="text-emerald-600">★ {selectedDriver.safetyRating.toFixed(1)} / 5.0</strong></div>
                  </div>
                </div>

                {/* Duty State Changer */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Change Driver Duty Availability:
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAvailabilityToggle(selectedDriver, 'available')}
                      className={`px-3 py-1.5 rounded-lg font-bold text-xs ${
                        selectedDriver.availability === 'available'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white dark:bg-slate-800 border text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Set Available
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAvailabilityToggle(selectedDriver, 'unavailable')}
                      className={`px-3 py-1.5 rounded-lg font-bold text-xs ${
                        selectedDriver.availability === 'unavailable'
                          ? 'bg-slate-600 text-white'
                          : 'bg-white dark:bg-slate-800 border text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Off Duty / Leave
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: COMPLIANCE CHECKLIST */}
            {activeProfileTab === 'compliance' && (
              <div className="space-y-4">
                {(() => {
                  const comp = evaluateDriverCompliance(selectedDriver);
                  return (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div>
                          <div className="text-slate-400 font-semibold uppercase text-[10px]">
                            Driver Compliance Standing
                          </div>
                          <div className="text-base font-heading font-black text-slate-900 dark:text-white">
                            {comp.status}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-slate-400 text-[10px]">Compliance Score</div>
                          <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                            {comp.complianceScore}%
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {comp.checks.map((chk) => (
                          <div
                            key={chk.id}
                            className={`p-3 rounded-xl border flex items-start gap-3 ${
                              chk.passed
                                ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200'
                                : 'bg-rose-50/50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/40 text-rose-900 dark:text-rose-200'
                            }`}
                          >
                            <span className="mt-0.5">
                              <AppIcon name={chk.passed ? 'check-circle' : 'x-circle'} size={15} />
                            </span>
                            <div className="flex-1">
                              <div className="font-bold flex items-center justify-between">
                                <span>{chk.name}</span>
                                {chk.expiryDate && (
                                  <span className="font-mono text-[10px] font-normal">
                                    Exp: {chk.expiryDate}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] opacity-90 mt-0.5">{chk.message}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 3: ASSIGNMENT HISTORY */}
            {activeProfileTab === 'assignments' && (
              <div className="space-y-3">
                {selectedDriver.assignmentHistory.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    No completed freight runs recorded for this driver pilot.
                  </div>
                ) : (
                  selectedDriver.assignmentHistory.map((asn) => (
                    <div
                      key={asn.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-orange-600 dark:text-orange-400">
                          {asn.shipmentId}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">{asn.assignedAt}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>{asn.origin} ➔ {asn.destination}</div>
                        <div className="font-mono font-bold">Truck: {asn.assignedVehiclePlate}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 4: AUDIT LOG */}
            {activeProfileTab === 'audit' && (
              <div className="space-y-3">
                {selectedDriver.auditLog.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-slate-900 dark:text-white">{log.action}: {log.newStatus.toUpperCase()}</span>
                      <span className="font-mono text-[10px] text-slate-400">{log.timestamp}</span>
                    </div>
                    <div className="text-slate-500">By: {log.performedBy} ({log.role})</div>
                    {log.notes && <div className="text-slate-600 dark:text-slate-400">{log.notes}</div>}
                    {log.reason && <div className="text-rose-500 font-semibold">{log.reason}</div>}
                  </div>
                ))}
              </div>
            )}

            {/* Footer Close */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDriver(null)}
                className="px-4 py-2 bg-slate-900 text-white dark:bg-slate-700 rounded-xl font-bold"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
