import React, { useState, useMemo } from 'react';
import { AppIcon } from '../common/AppIcon';
import type { FleetVehicle, VehicleCategory, FleetVehicleType, VehicleVerificationStatus, VehicleAvailability } from '../../types/fleet';
import { evaluateVehicleCompliance } from '../../services/fleetComplianceEngine';

interface VehiclesSectionProps {
  vehicles: FleetVehicle[];
  onSaveVehicle: (vehicle: FleetVehicle) => void;
  _onUpdateStatus?: (id: string, status: VehicleVerificationStatus, reviewerName: string, reason?: string) => void;
  onUpdateStatus?: (id: string, status: VehicleVerificationStatus, reviewerName: string, reason?: string) => void;
  onUpdateAvailability: (id: string, availability: VehicleAvailability) => { success: boolean; message?: string };
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

export const VehiclesSection: React.FC<VehiclesSectionProps> = ({
  vehicles,
  onSaveVehicle,
  onUpdateStatus: _onUpdateStatus,
  onUpdateAvailability,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal,
}) => {
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, _setCategoryFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');

  // Viewing & Editing Modals
  const [selectedVehicle, setSelectedVehicle] = useState<FleetVehicle | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'specs' | 'compliance' | 'insurance' | 'assignments' | 'audit'>('specs');
  const [actionError, setActionError] = useState<string | null>(null);

  // New/Edit Vehicle Form State
  const [formPlate, setFormPlate] = useState('');
  const [formCategory, setFormCategory] = useState<VehicleCategory>('Heavy Commercial Vehicle (HCV)');
  const [formType, setFormType] = useState<FleetVehicleType>('Heavy Trucks');
  const [formMake, setFormMake] = useState('Tata Motors');
  const [formModel, setFormModel] = useState('Signa 4825.TK');
  const [formYear, setFormYear] = useState<number>(2023);
  const [formCapacityKg, setFormCapacityKg] = useState<number>(25000);
  const [formCapacityCbm, setFormCapacityCbm] = useState<number>(60);
  const [formLength, _setFormLength] = useState<number>(10.5);
  const [formWidth, _setFormWidth] = useState<number>(2.4);
  const [formHeight, _setFormHeight] = useState<number>(2.8);
  const [formAxles, setFormAxles] = useState<number>(4);
  const [formFuel, setFormFuel] = useState<'Diesel' | 'CNG' | 'Electric' | 'LNG'>('Diesel');
  const [formOwnership, _setFormOwnership] = useState<'owned' | 'leased' | 'authorized_attached'>('owned');
  const [formOwnerName, _setFormOwnerName] = useState('VEXIVON Express Logistics Pvt Ltd');
  const [formOwnerPhone, _setFormOwnerPhone] = useState('+91 1800-266-8829');
  const [formRcNumber, _setFormRcNumber] = useState('');
  const [formRcExpiry, _setFormRcExpiry] = useState('2038-04-10');
  const [formFitnessNumber, _setFormFitnessNumber] = useState('');
  const [formFitnessExpiry, setFormFitnessExpiry] = useState('2027-04-10');
  const [formPermitNumber, _setFormPermitNumber] = useState('');
  const [formPermitType, _setFormPermitType] = useState<'National Permit (All India)' | 'State Goods Carriage Permit' | 'Interstate Green Corridor Permit'>('National Permit (All India)');
  const [formPermitExpiry, setFormPermitExpiry] = useState('2028-06-30');
  const [formPucNumber, _setFormPucNumber] = useState('');
  const [formPucExpiry, _setFormPucExpiry] = useState('2027-02-28');
  const [formInsuranceNumber, _setFormInsuranceNumber] = useState('');
  const [formInsuranceProvider, _setFormInsuranceProvider] = useState('The New India Assurance Company Ltd.');
  const [formInsuranceExpiry, setFormInsuranceExpiry] = useState('2027-05-30');
  const [formLocation, setFormLocation] = useState('Delhi Central Hub (DEL)');
  const [formNotes, setFormNotes] = useState('');

  // Filtered List
  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => {
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        v.plateNumber.toLowerCase().includes(q) ||
        v.make.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.currentLocation.toLowerCase().includes(q) ||
        (v.assignedDriverName && v.assignedDriverName.toLowerCase().includes(q));

      const matchCategory = categoryFilter === 'all' || v.category === categoryFilter;
      const matchType = typeFilter === 'all' || v.type === typeFilter;
      const matchStatus = statusFilter === 'all' || v.verificationStatus === statusFilter;
      const matchAvail = availabilityFilter === 'all' || v.availability === availabilityFilter;

      return matchQuery && matchCategory && matchType && matchStatus && matchAvail;
    });
  }, [vehicles, searchQuery, categoryFilter, typeFilter, statusFilter, availabilityFilter]);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPlate.trim()) return;

    const newVehicle: FleetVehicle = {
      id: `VEH-${Date.now().toString().slice(-4)}`,
      carrierId: 'CRR-VEXIVON-ROAD',
      carrierName: 'VEXIVON Express Road Fleet',
      plateNumber: formPlate.toUpperCase().trim(),
      category: formCategory,
      type: formType,
      make: formMake,
      model: formModel,
      manufacturingYear: Number(formYear),
      capacityKg: Number(formCapacityKg),
      capacityCbm: Number(formCapacityCbm),
      dimensions: {
        lengthMeters: Number(formLength),
        widthMeters: Number(formWidth),
        heightMeters: Number(formHeight),
      },
      axleCount: Number(formAxles),
      fuelType: formFuel,
      ownershipType: formOwnership,
      ownerDetails: {
        name: formOwnerName,
        contactPhone: formOwnerPhone,
      },
      chassisNumberMasked: `••••••••••${Math.floor(1000 + Math.random() * 9000)}`,
      engineNumberMasked: `••••••••••${Math.floor(1000 + Math.random() * 9000)}`,
      rcNumber: formRcNumber || `RC-${formPlate.replace(/[^a-zA-Z0-9]/g, '')}`,
      rcIssueDate: '2023-01-01',
      rcExpiry: formRcExpiry,
      fitnessCertNumber: formFitnessNumber || `FIT-${formPlate.replace(/[^a-zA-Z0-9]/g, '')}`,
      fitnessExpiry: formFitnessExpiry,
      permitNumber: formPermitNumber || `NP-${formPlate.replace(/[^a-zA-Z0-9]/g, '')}`,
      permitType: formPermitType,
      permitExpiry: formPermitExpiry,
      pucCertNumber: formPucNumber || `PUC-${Math.floor(10000 + Math.random() * 90000)}`,
      pucExpiry: formPucExpiry,
      motorInsurancePolicyNumber: formInsuranceNumber || `POL-MOT-${Math.floor(100000 + Math.random() * 900000)}`,
      motorInsuranceProvider: formInsuranceProvider,
      motorInsuranceExpiry: formInsuranceExpiry,
      verificationStatus: 'pending', // Requires admin verification
      availability: 'unavailable',
      currentLocation: formLocation,
      odometerKm: 15000,
      fuelLevelPercent: 85,
      lastServiceDate: new Date().toISOString().split('T')[0],
      nextServiceDue: '2027-02-15',
      notes: formNotes,
      assignmentHistory: [],
      incidentHistory: [],
      auditLog: [
        {
          id: `AUD-${Date.now()}`,
          timestamp: new Date().toISOString(),
          performedBy: 'Fleet Manager',
          role: 'Carrier User',
          action: 'REGISTERED',
          newStatus: 'pending',
          notes: 'Vehicle registered; queued for compliance document review.',
        },
      ],
    };

    onSaveVehicle(newVehicle);
    onCloseAddModal();
    // Reset form
    setFormPlate('');
  };

  const handleAvailabilityToggle = (vehicle: FleetVehicle, targetAvail: VehicleAvailability) => {
    setActionError(null);
    const res = onUpdateAvailability(vehicle.id, targetAvail);
    if (!res.success) {
      setActionError(res.message || 'Action prohibited');
    } else if (selectedVehicle && selectedVehicle.id === vehicle.id) {
      setSelectedVehicle({ ...selectedVehicle, availability: targetAvail });
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar & Filters */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading font-black text-lg text-slate-900 dark:text-white">
              Commercial Freight Vehicles
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage truck registration, statutory certificates (RC, Fitness, Permit), insurance links, and live telematics.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <AppIcon name="plus" size={15} />
              <span>Register New Vehicle</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100 dark:border-slate-700/60 text-xs">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search plate, model, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <span className="absolute left-2.5 top-2.5 text-slate-400 pointer-events-none">
              <AppIcon name="search" size={14} />
            </span>
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Vehicle Types</option>
              <option value="Heavy Trucks">Heavy Trucks (Multi-Axle)</option>
              <option value="Container Trucks">Container Trucks</option>
              <option value="Refrigerated Trucks">Refrigerated Trucks (Reefer)</option>
              <option value="Trailers">Articulated Trailers</option>
              <option value="Light Commercial Vehicles">Light Commercial (LCV)</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Verification Statuses</option>
              <option value="verified">Verified (CMV Compliant)</option>
              <option value="conditional">Conditional Approval</option>
              <option value="pending">Pending Verification</option>
              <option value="suspended">Suspended (Locked)</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Availability Filter */}
          <div>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Availability States</option>
              <option value="available">Available for Dispatch</option>
              <option value="in_transit">In Transit (Active Run)</option>
              <option value="maintenance">Under Maintenance</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          {/* Results Counter */}
          <div className="flex items-center justify-between sm:justify-end px-1 text-slate-500 dark:text-slate-400">
            <span>Showing <strong>{filteredVehicles.length}</strong> of {vehicles.length} trucks</span>
          </div>
        </div>
      </div>

      {/* 2. Vehicles Table */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200/90 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Vehicle / Reg No</th>
                <th className="py-3 px-4">Make & Type</th>
                <th className="py-3 px-4">Payload Capacity</th>
                <th className="py-3 px-4">Assigned Pilot</th>
                <th className="py-3 px-4">Statutory Expiries</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredVehicles.map((v) => {
                return (
                  <tr
                    key={v.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    {/* 1. Plate & Location */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-400 font-bold tracking-wider text-[11px] border border-amber-500/30">
                          {v.plateNumber}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-normal mt-1 flex items-center gap-1">
                        <AppIcon name="map-pin" size={11} />
                        <span className="truncate max-w-[160px]">{v.currentLocation}</span>
                      </div>
                    </td>

                    {/* 2. Make & Category */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {v.make} {v.model}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {v.type} • {v.fuelType} ({v.axleCount} Axles)
                      </div>
                    </td>

                    {/* 3. Capacity */}
                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {(v.capacityKg / 1000).toFixed(1)} MT ({v.capacityKg.toLocaleString()} KG)
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Vol: {v.capacityCbm} CBM
                      </div>
                    </td>

                    {/* 4. Assigned Driver */}
                    <td className="py-3.5 px-4">
                      {v.assignedDriverName ? (
                        <div>
                          <div className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            {v.assignedDriverName}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">ID: {v.assignedDriverId}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>

                    {/* 5. Statutory Expiries Indicator */}
                    <td className="py-3.5 px-4 font-mono text-[10px]">
                      <div className="flex flex-col gap-0.5">
                        <span className={new Date(v.fitnessExpiry) < new Date() ? 'text-rose-500 font-bold' : 'text-slate-500'}>
                          Fit: {v.fitnessExpiry}
                        </span>
                        <span className={new Date(v.motorInsuranceExpiry) < new Date() ? 'text-rose-500 font-bold' : 'text-slate-500'}>
                          Ins: {v.motorInsuranceExpiry}
                        </span>
                        <span className="text-slate-400">
                          Prm: {v.permitExpiry}
                        </span>
                      </div>
                    </td>

                    {/* 6. Verification Status */}
                    <td className="py-3.5 px-4">
                      {v.verificationStatus === 'verified' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                          <AppIcon name="check" size={11} /> VERIFIED
                        </span>
                      )}
                      {v.verificationStatus === 'conditional' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
                          <AppIcon name="alert" size={11} /> CONDITIONAL
                        </span>
                      )}
                      {v.verificationStatus === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <AppIcon name="clock" size={11} /> PENDING
                        </span>
                      )}
                      {v.verificationStatus === 'suspended' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
                          <AppIcon name="lock" size={11} /> SUSPENDED
                        </span>
                      )}
                    </td>

                    {/* 7. Availability */}
                    <td className="py-3.5 px-4">
                      {v.availability === 'available' && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/40">
                          Available
                        </span>
                      )}
                      {v.availability === 'in_transit' && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/40">
                          In Transit
                        </span>
                      )}
                      {v.availability === 'maintenance' && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/40">
                          Maintenance
                        </span>
                      )}
                      {v.availability === 'suspended' && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/40">
                          Suspended
                        </span>
                      )}
                      {v.availability === 'unavailable' && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          Unavailable
                        </span>
                      )}
                    </td>

                    {/* 8. Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVehicle(v);
                          setActiveProfileTab('specs');
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition-colors"
                      >
                        Profile & Audit →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. MODAL: VEHICLE REGISTRATION (PHASE 3 COMPLETE SPEC) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <h3 className="text-lg font-heading font-black text-slate-900 dark:text-white">
                  Commercial Vehicle Registration
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Register carrier transport assets for VEXIVON freight corridors and compliance onboarding.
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

            <form onSubmit={handleRegisterSubmit} className="space-y-5 text-xs">
              {/* Row 1: Registration Plate & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Registration Plate *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DL-01-AB-1234"
                    value={formPlate}
                    onChange={(e) => setFormPlate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-white uppercase font-bold focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Vehicle Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="Heavy Commercial Vehicle (HCV)">Heavy Commercial (HCV)</option>
                    <option value="Medium Commercial Vehicle (MCV)">Medium Commercial (MCV)</option>
                    <option value="Light Commercial Vehicle (LCV)">Light Commercial (LCV)</option>
                    <option value="Multi-Axle Trailer">Multi-Axle Trailer</option>
                    <option value="Refrigerated Container">Refrigerated Container</option>
                    <option value="Specialized Tanker">Specialized Tanker</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Body Type *
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="Heavy Trucks">Heavy Trucks</option>
                    <option value="Container Trucks">Container Trucks</option>
                    <option value="Refrigerated Trucks">Refrigerated Trucks</option>
                    <option value="Trailers">Trailers</option>
                    <option value="Light Commercial Vehicles">Light Commercial Vehicles</option>
                    <option value="Tankers">Tankers</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Make, Model & Year */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Make / Manufacturer *
                  </label>
                  <input
                    type="text"
                    required
                    value={formMake}
                    onChange={(e) => setFormMake(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Model Variant *
                  </label>
                  <input
                    type="text"
                    required
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Manufacturing Year
                  </label>
                  <input
                    type="number"
                    value={formYear}
                    onChange={(e) => setFormYear(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Row 3: Capacities & Fuel */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Payload Capacity (KG) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formCapacityKg}
                    onChange={(e) => setFormCapacityKg(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Volume Capacity (CBM)
                  </label>
                  <input
                    type="number"
                    value={formCapacityCbm}
                    onChange={(e) => setFormCapacityCbm(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Number of Axles
                  </label>
                  <input
                    type="number"
                    value={formAxles}
                    onChange={(e) => setFormAxles(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Fuel Type
                  </label>
                  <select
                    value={formFuel}
                    onChange={(e) => setFormFuel(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  >
                    <option value="Diesel">Diesel</option>
                    <option value="CNG">CNG</option>
                    <option value="Electric">Electric</option>
                    <option value="LNG">LNG</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Statutory Expiries (Fitness, Permit, Insurance) */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 rounded-2xl space-y-3">
                <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                  Statutory CMV Credentials & Expiries
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-0.5">Fitness Expiry *</label>
                    <input
                      type="date"
                      required
                      value={formFitnessExpiry}
                      onChange={(e) => setFormFitnessExpiry(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-0.5">Permit Expiry *</label>
                    <input
                      type="date"
                      required
                      value={formPermitExpiry}
                      onChange={(e) => setFormPermitExpiry(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-0.5">Motor Insurance Expiry *</label>
                    <input
                      type="date"
                      required
                      value={formInsuranceExpiry}
                      onChange={(e) => setFormInsuranceExpiry(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Row 5: Operating Base & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Operating Base / Hub
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="e.g. Delhi Central Hub (DEL)"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Special Equipment / Notes
                  </label>
                  <input
                    type="text"
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="e.g. GPS AIS-140, Fastag, Side-loaders"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Form Actions */}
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
                  Register Vehicle Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. MODAL: DETAILED VEHICLE PROFILE & AUDIT VIEWER */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-6 my-8 text-xs">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-slate-900 text-amber-400 font-mono font-bold text-sm border border-amber-500/40">
                    {selectedVehicle.plateNumber}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {selectedVehicle.make} {selectedVehicle.model} ({selectedVehicle.manufacturingYear})
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Carrier: {selectedVehicle.carrierName} • Category: {selectedVehicle.category}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedVehicle(null)}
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
                onClick={() => setActiveProfileTab('specs')}
                className={`pb-2 border-b-2 transition-colors ${
                  activeProfileTab === 'specs'
                    ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Specifications & RC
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
                Statutory Compliance
              </button>
              <button
                type="button"
                onClick={() => setActiveProfileTab('insurance')}
                className={`pb-2 border-b-2 transition-colors ${
                  activeProfileTab === 'insurance'
                    ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Motor Insurance Policy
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
                Shipment History ({selectedVehicle.assignmentHistory.length})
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

            {/* TAB 1: SPECIFICATIONS & OWNER */}
            {activeProfileTab === 'specs' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                  <div>
                    <div className="text-slate-400">Payload Capacity</div>
                    <div className="font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                      {selectedVehicle.capacityKg.toLocaleString()} KG
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Volumetric Size</div>
                    <div className="font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                      {selectedVehicle.capacityCbm} CBM
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Dimensions (L×W×H)</div>
                    <div className="font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                      {selectedVehicle.dimensions.lengthMeters}m × {selectedVehicle.dimensions.widthMeters}m × {selectedVehicle.dimensions.heightMeters}m
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Axles & Fuel</div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {selectedVehicle.axleCount} Axles • {selectedVehicle.fuelType}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                      Ownership & Title Details
                    </div>
                    <div>Ownership: <strong className="capitalize">{selectedVehicle.ownershipType.replace('_', ' ')}</strong></div>
                    <div>Registered Owner: <strong>{selectedVehicle.ownerDetails.name}</strong></div>
                    <div>Owner Contact: <strong>{selectedVehicle.ownerDetails.contactPhone}</strong></div>
                    <div className="font-mono text-slate-400">Chassis No: {selectedVehicle.chassisNumberMasked}</div>
                    <div className="font-mono text-slate-400">Engine No: {selectedVehicle.engineNumberMasked}</div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                      Operational State
                    </div>
                    <div>Availability: <strong className="capitalize">{selectedVehicle.availability}</strong></div>
                    <div>Current Terminal: <strong>{selectedVehicle.currentLocation}</strong></div>
                    <div>Odometer: <strong className="font-mono">{selectedVehicle.odometerKm.toLocaleString()} KM</strong></div>
                    <div>Assigned Driver: <strong>{selectedVehicle.assignedDriverName || 'None'}</strong></div>
                    <div>Current Consignment: <strong>{selectedVehicle.currentShipmentId || 'None (Idle)'}</strong></div>
                  </div>
                </div>

                {/* Availability State Quick Changer */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Change Vehicle Availability Status:
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAvailabilityToggle(selectedVehicle, 'available')}
                      className={`px-3 py-1.5 rounded-lg font-bold text-xs ${
                        selectedVehicle.availability === 'available'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white dark:bg-slate-800 border text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Set Available
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAvailabilityToggle(selectedVehicle, 'maintenance')}
                      className={`px-3 py-1.5 rounded-lg font-bold text-xs ${
                        selectedVehicle.availability === 'maintenance'
                          ? 'bg-amber-600 text-white'
                          : 'bg-white dark:bg-slate-800 border text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Depot Maintenance
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAvailabilityToggle(selectedVehicle, 'unavailable')}
                      className={`px-3 py-1.5 rounded-lg font-bold text-xs ${
                        selectedVehicle.availability === 'unavailable'
                          ? 'bg-slate-600 text-white'
                          : 'bg-white dark:bg-slate-800 border text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Unavailable
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: COMPLIANCE CHECKLIST */}
            {activeProfileTab === 'compliance' && (
              <div className="space-y-4">
                {(() => {
                  const comp = evaluateVehicleCompliance(selectedVehicle);
                  return (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div>
                          <div className="text-slate-400 font-semibold uppercase text-[10px]">
                            Centralized Compliance Outcome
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
                              {chk.correctiveAction && (
                                <div className="text-[10px] font-semibold mt-1 opacity-80">
                                  Action: {chk.correctiveAction}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 3: INSURANCE DETAILS */}
            {activeProfileTab === 'insurance' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Policy Number</div>
                      <div className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                        {selectedVehicle.motorInsurancePolicyNumber}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                      MOTOR INSURANCE ACTIVE
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700/80">
                    <div>
                      <div className="text-slate-400">Insurance Underwriter</div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {selectedVehicle.motorInsuranceProvider}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Coverage Validity Date</div>
                      <div className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {selectedVehicle.motorInsuranceExpiry}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-700/80">
                    Covers commercial vehicle chassis, overturning, flood damage, and statutory third-party road liability under Motor Vehicles Act 1988.
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ASSIGNMENT HISTORY */}
            {activeProfileTab === 'assignments' && (
              <div className="space-y-3">
                {selectedVehicle.assignmentHistory.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    No completed freight runs recorded for this vehicle.
                  </div>
                ) : (
                  selectedVehicle.assignmentHistory.map((asn) => (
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
                        <div className="font-mono font-bold">{(asn.cargoWeightKg / 1000).toFixed(1)} MT</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 5: AUDIT LOG */}
            {activeProfileTab === 'audit' && (
              <div className="space-y-3">
                {selectedVehicle.auditLog.map((log) => (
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
                onClick={() => setSelectedVehicle(null)}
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
