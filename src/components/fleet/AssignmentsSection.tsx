import React, { useState } from 'react';
import { AppIcon } from '../common/AppIcon';

interface ShipmentAssignmentRecord {
  id: string;
  shipmentCode: string;
  vehiclePlate: string;
  vehicleType: string;
  driverName: string;
  driverContact: string;
  origin: string;
  destination: string;
  consignor: string;
  consignee: string;
  payloadKg: number;
  capacityKg: number;
  assignedAt: string;
  dispatchedAt?: string;
  expectedDelivery: string;
  status: 'assigned' | 'in_transit' | 'completed';
  complianceCheckPassed: boolean;
  transitRiskScore: number;
}

const INITIAL_ASSIGNMENTS: ShipmentAssignmentRecord[] = [
  {
    id: 'ASG-901',
    shipmentCode: 'FLX-8829-JPR',
    vehiclePlate: 'MH-04-GP-8821',
    vehicleType: 'Tata Prima 4028.S (Heavy 28T)',
    driverName: 'Rajesh Kumar Verma',
    driverContact: '+91 98201 12345',
    origin: 'BOM — Mumbai Hub (JNPT Port Gate 4)',
    destination: 'DEL — Delhi NCR Gateway',
    consignor: 'Tata Motors Precision Components',
    consignee: 'Maruti Suzuki Assembly Plant 2',
    payloadKg: 18500,
    capacityKg: 28000,
    assignedAt: '2026-02-28 08:30',
    dispatchedAt: '2026-02-28 10:15',
    expectedDelivery: '2026-03-02 14:00',
    status: 'in_transit',
    complianceCheckPassed: true,
    transitRiskScore: 94,
  },
  {
    id: 'ASG-902',
    shipmentCode: 'FLX-2041-BOM',
    vehiclePlate: 'GJ-01-AX-9901',
    vehicleType: 'Volvo FMX 460 (Tipper 32T)',
    driverName: 'Gurpreet Singh Gill',
    driverContact: '+91 98722 55667',
    origin: 'AMD — Ahmedabad Industrial Hub',
    destination: 'HYD — Hyderabad Gateway',
    consignor: 'Adani Solar EPC Warehouse',
    consignee: 'Telangana Power Transmission Substation',
    payloadKg: 24000,
    capacityKg: 32000,
    assignedAt: '2026-02-27 14:20',
    dispatchedAt: '2026-02-27 16:45',
    expectedDelivery: '2026-03-01 18:30',
    status: 'in_transit',
    complianceCheckPassed: true,
    transitRiskScore: 98,
  },
  {
    id: 'ASG-903',
    shipmentCode: 'FLX-5519-HYD',
    vehiclePlate: 'MH-12-PQ-4411',
    vehicleType: 'Mahindra Blazo X 35 (Containerized)',
    driverName: 'Mahesh Babu Reddy',
    driverContact: '+91 94401 77889',
    origin: 'HYD — Hyderabad Gateway',
    destination: 'MAA — Chennai Port Corridor',
    consignor: 'Dr. Reddy Laboratories Special API Div',
    consignee: 'Medanta Pharmaceuticals Export Depot',
    payloadKg: 14200,
    capacityKg: 22000,
    assignedAt: '2026-02-28 11:00',
    dispatchedAt: '2026-02-28 12:30',
    expectedDelivery: '2026-03-01 06:00',
    status: 'in_transit',
    complianceCheckPassed: true,
    transitRiskScore: 96,
  },
  {
    id: 'ASG-904',
    shipmentCode: 'FLX-1092-BLR',
    vehiclePlate: 'DL-01-AA-4019',
    vehicleType: 'BharatBenz 2823R (Multi-Axle 24T)',
    driverName: 'Sukhwinder Singh Dhillon',
    driverContact: '+91 98140 98765',
    origin: 'DEL — Delhi NCR Gateway',
    destination: 'BLR — Bengaluru Logistics Park',
    consignor: 'Amazon India Fulfillment Center (DEL4)',
    consignee: 'Amazon Sortation Center BLR2',
    payloadKg: 19800,
    capacityKg: 24000,
    assignedAt: '2026-02-24 09:00',
    dispatchedAt: '2026-02-24 11:15',
    expectedDelivery: '2026-02-26 19:00',
    status: 'completed',
    complianceCheckPassed: true,
    transitRiskScore: 92,
  },
  {
    id: 'ASG-905',
    shipmentCode: 'FLX-7734-CCU',
    vehiclePlate: 'KA-01-MJ-5520',
    vehicleType: 'Tata Signa 4825.TK (Multi-Axle 35T)',
    driverName: 'Manoj Kumar Panda',
    driverContact: '+91 99370 12399',
    origin: 'CCU — Kolkata Port Logistics Center',
    destination: 'BOM — Mumbai Hub',
    consignor: 'Steel Authority of India (Durgapur)',
    consignee: 'Godrej Industrial Heavy Fabrication',
    payloadKg: 28000,
    capacityKg: 35000,
    assignedAt: '2026-02-22 14:00',
    dispatchedAt: '2026-02-22 16:30',
    expectedDelivery: '2026-02-25 10:00',
    status: 'completed',
    complianceCheckPassed: true,
    transitRiskScore: 89,
  },
];

export const AssignmentsSection: React.FC = () => {
  const [assignments] = useState<ShipmentAssignmentRecord[]>(INITIAL_ASSIGNMENTS);
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_transit' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState<ShipmentAssignmentRecord | null>(null);

  const filteredAssignments = assignments.filter((a) => {
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchesQuery =
      a.shipmentCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.vehiclePlate.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.destination.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const getStatusBadge = (status: ShipmentAssignmentRecord['status']) => {
    switch (status) {
      case 'in_transit':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 animate-pulse">
            <AppIcon name="truck" size={13} /> In Transit
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            <AppIcon name="check-circle" size={13} /> Trip Completed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
            <AppIcon name="clock" size={13} /> Assigned
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-slate-700/80">
          <div className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
            Active Freight Movements
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2 flex items-center gap-2">
            <span>{assignments.filter((a) => a.status === 'in_transit').length} In Transit</span>
            <span className="text-xs font-medium px-2 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 rounded-full">
              GPS Verified
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            All pilot vehicles currently under active satellite geofence monitoring.
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-slate-700/80">
          <div className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
            Average Payload Utilization
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            74.8% Capacity
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Strict axle-load limits enforced under Central Motor Vehicles Rules 1989.
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-slate-700/80">
          <div className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
            Pre-Dispatch Verification Rate
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2 flex items-center gap-1.5">
            <AppIcon name="shield" size={22} className="text-emerald-600 dark:text-emerald-400" /> 100% Verified
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Zero dispatches occurred without valid insurance and SARATHI DL checks.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-[#1E293B] p-4 rounded-xl border border-slate-200 dark:border-slate-700/80">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white dark:bg-orange-500 dark:text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All Trips ({assignments.length})
          </button>
          <button
            onClick={() => setStatusFilter('in_transit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === 'in_transit'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            In Transit ({assignments.filter((a) => a.status === 'in_transit').length})
          </button>
          <button
            onClick={() => setStatusFilter('completed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === 'completed'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Completed ({assignments.filter((a) => a.status === 'completed').length})
          </button>
        </div>

        <div className="relative">
          <AppIcon name="search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search consignment, truck, driver, hub..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 w-64 sm:w-80"
          />
        </div>
      </div>

      {/* Assignment Records Cards / Table */}
      <div className="space-y-4">
        {filteredAssignments.map((a) => (
          <div
            key={a.id}
            className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-slate-700/80 p-5 shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400">
                  <AppIcon name="box" size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white font-mono text-sm">
                      {a.shipmentCode}
                    </span>
                    {getStatusBadge(a.status)}
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <AppIcon name="shield" size={12} /> Trust Score {a.transitRiskScore}%
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {a.consignor} <AppIcon name="arrow-right" size={12} className="inline mx-1 text-slate-400" /> {a.consignee}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <div>
                  <span className="text-slate-400 block text-[11px]">Dispatched</span>
                  <span className="font-mono font-medium">{a.dispatchedAt || a.assignedAt}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">ETA Delivery</span>
                  <span className="font-mono font-medium">{a.expectedDelivery}</span>
                </div>
                <button
                  onClick={() => setSelectedAssignment(a)}
                  className="px-3 py-1.5 text-xs font-medium text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 rounded-lg transition-colors border border-orange-200 dark:border-orange-800/40"
                >
                  View Manifest
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div className="text-slate-400 flex items-center gap-1 mb-1 font-medium">
                  <AppIcon name="truck" size={13} className="text-slate-500" /> Assigned Truck
                </div>
                <div className="font-semibold text-slate-900 dark:text-white font-mono">
                  {a.vehiclePlate}
                </div>
                <div className="text-slate-500 text-[11px] truncate">{a.vehicleType}</div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div className="text-slate-400 flex items-center gap-1 mb-1 font-medium">
                  <AppIcon name="user" size={13} className="text-slate-500" /> Commercial Pilot
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  {a.driverName}
                </div>
                <div className="text-slate-500 text-[11px] font-mono">{a.driverContact}</div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div className="text-slate-400 flex items-center gap-1 mb-1 font-medium">
                  <AppIcon name="map-pin" size={13} className="text-slate-500" /> Route Corridor
                </div>
                <div className="font-semibold text-slate-900 dark:text-white truncate">
                  {a.origin.split('—')[0].trim()} → {a.destination.split('—')[0].trim()}
                </div>
                <div className="text-slate-500 text-[11px] truncate">National Highway Transit</div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div className="text-slate-400 flex items-center gap-1 mb-1 font-medium">
                  <AppIcon name="box" size={13} className="text-slate-500" /> Axle & Payload
                </div>
                <div className="font-semibold text-slate-900 dark:text-white font-mono">
                  {(a.payloadKg / 1000).toFixed(1)}T / {(a.capacityKg / 1000).toFixed(1)}T
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-orange-500 h-full rounded-full"
                    style={{ width: `${(a.payloadKg / a.capacityKg) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Assignment Manifest Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400">
                  <AppIcon name="box" size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Shipment Assignment Manifest: {selectedAssignment.shipmentCode}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Assignment Reference: {selectedAssignment.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5"
              >
                <AppIcon name="x" size={16} />
              </button>
            </div>

            <div className="py-6 space-y-4 text-xs">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AppIcon name="shield" size={24} className="text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <div className="font-bold text-emerald-900 dark:text-emerald-200">
                      VEXIVON Automated Trust Clearance: APPROVED
                    </div>
                    <div className="text-emerald-700 dark:text-emerald-400 text-[11px]">
                      Vehicle fitness valid • SARATHI DL verified • Transit cargo policy in force
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg text-emerald-700 dark:text-emerald-400 font-mono">
                    {selectedAssignment.transitRiskScore}%
                  </div>
                  <div className="text-[10px] text-emerald-600 uppercase font-semibold">Integrity</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <label className="text-slate-400 font-medium">Origin Terminal</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-1">
                    {selectedAssignment.origin}
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <label className="text-slate-400 font-medium">Destination Hub</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-1">
                    {selectedAssignment.destination}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <label className="text-slate-400 font-medium">Assigned Vehicle</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-1 font-mono">
                    {selectedAssignment.vehiclePlate}
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">{selectedAssignment.vehicleType}</div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <label className="text-slate-400 font-medium">Authorized Pilot</label>
                  <div className="font-semibold text-slate-900 dark:text-white mt-1">
                    {selectedAssignment.driverName}
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5 font-mono">
                    Contact: {selectedAssignment.driverContact}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <div className="font-semibold text-slate-900 dark:text-white mb-2">
                  Consignment & Payload Parameters
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Net Payload Weight</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {(selectedAssignment.payloadKg / 1000).toFixed(2)} MT
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Max Authorized GVW</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {(selectedAssignment.capacityKg / 1000).toFixed(2)} MT
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Payload Load Factor</span>
                    <span className="font-mono font-bold text-orange-600 dark:text-orange-400">
                      {((selectedAssignment.payloadKg / selectedAssignment.capacityKg) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setSelectedAssignment(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-lg"
              >
                Close Manifest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
