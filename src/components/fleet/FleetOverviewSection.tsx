import React from 'react';
import { AppIcon } from '../common/AppIcon';
import type { FleetDashboardOverviewStats, FleetNotificationItem } from '../../types/fleet';

interface FleetOverviewSectionProps {
  stats: FleetDashboardOverviewStats;
  notifications: FleetNotificationItem[];
  onNavigateTab: (tab: 'vehicles' | 'drivers' | 'insurance' | 'compliance' | 'assignments' | 'verification') => void;
  onOpenAddVehicle: () => void;
  onOpenAddDriver: () => void;
  onOpenUploadDoc: () => void;
  onOpenAddInsurance: () => void;
}

export const FleetOverviewSection: React.FC<FleetOverviewSectionProps> = ({
  stats,
  notifications,
  onNavigateTab,
  onOpenAddVehicle,
  onOpenAddDriver,
  onOpenUploadDoc,
  onOpenAddInsurance,
}) => {
  const unreadNotifications = notifications.filter(n => !n.isRead);

  return (
    <div className="space-y-6">
      {/* 1. Top Quick Action Bar */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fleet Operations & Compliance Network
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-heading font-black text-slate-900 dark:text-white mt-1">
            Carrier Fleet Operations Center
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time telemetry, statutory compliance audits, driver duty rosters, and multi-modal shipment assignment readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenAddVehicle}
            className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <AppIcon name="plus" size={15} />
            <span>Add Vehicle</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddDriver}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <AppIcon name="user" size={15} />
            <span>Register Driver</span>
          </button>
          <button
            type="button"
            onClick={onOpenUploadDoc}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <AppIcon name="file-text" size={15} />
            <span>Upload Document</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddInsurance}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <AppIcon name="shield" size={15} />
            <span>Add Policy</span>
          </button>
        </div>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Metric 1: Total Fleet */}
        <div
          onClick={() => onNavigateTab('vehicles')}
          className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs hover:border-orange-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-orange-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Fleet</span>
            <AppIcon name="truck" size={18} />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-black text-slate-900 dark:text-white mt-2">
            {stats.totalVehicles}
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
            {stats.verifiedVehicles} verified • {stats.pendingVehicles} pending
          </div>
        </div>

        {/* Metric 2: Available Vehicles */}
        <div
          onClick={() => onNavigateTab('vehicles')}
          className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs hover:border-emerald-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-emerald-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Available Trucks</span>
            <AppIcon name="check-circle" size={18} />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {stats.availableVehicles}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">
            {stats.inTransitVehicles} in-transit • {stats.maintenanceVehicles} in depot
          </div>
        </div>

        {/* Metric 3: Total Drivers */}
        <div
          onClick={() => onNavigateTab('drivers')}
          className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs hover:border-blue-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-blue-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Driver Roster</span>
            <AppIcon name="user" size={18} />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-black text-slate-900 dark:text-white mt-2">
            {stats.totalDrivers}
          </div>
          <div className="text-[11px] text-blue-600 dark:text-blue-400 font-medium mt-1">
            {stats.availableDrivers} ready • {stats.onDutyDrivers} on active duty
          </div>
        </div>

        {/* Metric 4: Expiring Documents */}
        <div
          onClick={() => onNavigateTab('compliance')}
          className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs hover:border-amber-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-amber-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Expiring Docs</span>
            <AppIcon name="calendar" size={18} />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-black text-amber-600 dark:text-amber-400 mt-2">
            {stats.expiringDocuments30Days}
          </div>
          <div className="text-[11px] text-rose-500 font-medium mt-1">
            {stats.expiredDocuments} expired (locked)
          </div>
        </div>

        {/* Metric 5: Active Policies */}
        <div
          onClick={() => onNavigateTab('insurance')}
          className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs hover:border-indigo-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-indigo-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Insurance Policies</span>
            <AppIcon name="shield" size={18} />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-black text-slate-900 dark:text-white mt-2">
            {stats.expiringInsurance30Days > 0 ? stats.expiringInsurance30Days : 'All Safe'}
          </div>
          <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-1">
            Motor, Cargo & Liability
          </div>
        </div>

        {/* Metric 6: Compliance Rate */}
        <div
          onClick={() => onNavigateTab('verification')}
          className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs hover:border-emerald-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-emerald-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Compliance Rate</span>
            <AppIcon name="check" size={18} />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {stats.complianceRatePercent}%
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">
            Trust Before Transport
          </div>
        </div>
      </div>

      {/* 3. Operational Readiness & Distribution Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel A: Vehicle Fleet Status Breakdown */}
        <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700/80 pb-3">
            <div className="flex items-center gap-2">
              <AppIcon name="truck" size={18} className="text-orange-500" />
              <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                Vehicle Fleet Status
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('vehicles')}
              className="text-xs font-semibold text-orange-500 hover:underline"
            >
              View All ({stats.totalVehicles}) →
            </button>
          </div>

          <div className="space-y-3">
            {/* Progress Bars */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Available for Dispatch</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{stats.availableVehicles}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${stats.totalVehicles > 0 ? (stats.availableVehicles / stats.totalVehicles) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">In Transit on Consignments</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">{stats.inTransitVehicles}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${stats.totalVehicles > 0 ? (stats.inTransitVehicles / stats.totalVehicles) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Under Depot Maintenance</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">{stats.maintenanceVehicles}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-2 rounded-full"
                  style={{ width: `${stats.totalVehicles > 0 ? (stats.maintenanceVehicles / stats.totalVehicles) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Suspended / Inactive</span>
                <span className="font-bold text-rose-500">{stats.suspendedVehicles}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-rose-500 h-2 rounded-full"
                  style={{ width: `${stats.totalVehicles > 0 ? (stats.suspendedVehicles / stats.totalVehicles) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Panel B: Driver Readiness & Safety */}
        <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700/80 pb-3">
            <div className="flex items-center gap-2">
              <AppIcon name="user" size={18} className="text-blue-500" />
              <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                Driver Crew Readiness
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('drivers')}
              className="text-xs font-semibold text-blue-500 hover:underline"
            >
              View Roster ({stats.totalDrivers}) →
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Available Duty Pilots</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{stats.availableDrivers}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${stats.totalDrivers > 0 ? (stats.availableDrivers / stats.totalDrivers) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">On Active Highway Duty</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">{stats.onDutyDrivers}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${stats.totalDrivers > 0 ? (stats.onDutyDrivers / stats.totalDrivers) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Pending Onboarding Review</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">{stats.pendingDrivers}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-2 rounded-full"
                  style={{ width: `${stats.totalDrivers > 0 ? (stats.pendingDrivers / stats.totalDrivers) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Suspended / Hold</span>
                <span className="font-bold text-rose-500">{stats.suspendedDrivers}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-rose-500 h-2 rounded-full"
                  style={{ width: `${stats.totalDrivers > 0 ? (stats.suspendedDrivers / stats.totalDrivers) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Panel C: Live Compliance Alerts Feed */}
        <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700/80 pb-3">
              <div className="flex items-center gap-2">
                <AppIcon name="alert" size={18} className="text-amber-500" />
                <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                  Compliance & Expiry Alerts
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                {unreadNotifications.length} Action Items
              </span>
            </div>

            <div className="space-y-2.5 mt-3 max-h-56 overflow-y-auto pr-1">
              {notifications.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  onClick={() => n.actionTab && onNavigateTab(n.actionTab as any)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    n.severity === 'critical'
                      ? 'bg-rose-50/70 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/40 text-rose-900 dark:text-rose-200'
                      : n.severity === 'warning'
                      ? 'bg-amber-50/70 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/40 text-amber-900 dark:text-amber-200'
                      : 'bg-slate-50 border-slate-200 dark:bg-slate-800/60 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{n.title}</span>
                    <span className="text-[10px] opacity-70">
                      {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-90 mt-1 line-clamp-2">
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Automated CMV Rules Checker</span>
            <button
              onClick={() => onNavigateTab('compliance')}
              className="font-bold text-orange-500 hover:underline"
            >
              Open Audit Vault →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
