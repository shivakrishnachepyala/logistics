import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppIcon, type IconName } from '../components/common/AppIcon';
import { useEnterprise } from '../context/EnterpriseContext';
import {
  getFleetVehicles,
  getFleetDrivers,
  getFleetDashboardStats,
  getFleetNotifications,
  saveFleetVehicle,
  saveFleetDriver,
  updateFleetVehicleStatus,
  updateFleetDriverStatus,
  updateFleetVehicleAvailability,
  updateFleetDriverAvailability,
} from '../data/mockFleet';
import type {
  FleetVehicle,
  FleetDriverFull,
} from '../types/fleet';
import { FleetOverviewSection } from '../components/fleet/FleetOverviewSection';
import { VehiclesSection } from '../components/fleet/VehiclesSection';
import { DriversSection } from '../components/fleet/DriversSection';
import { InsuranceSection } from '../components/fleet/InsuranceSection';
import { ComplianceDocsSection } from '../components/fleet/ComplianceDocsSection';
import { AssignmentsSection } from '../components/fleet/AssignmentsSection';
import { AdminVerificationDeskSection } from '../components/fleet/AdminVerificationDeskSection';

type FleetTab =
  | 'overview'
  | 'vehicles'
  | 'drivers'
  | 'insurance'
  | 'compliance'
  | 'assignments'
  | 'verification';

export const FleetManagementPage: React.FC = () => {
  const { branchLabel } = useEnterprise();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial tab from URL param or default to 'overview'
  const initialTab = (searchParams.get('tab') as FleetTab) || 'overview';
  const [activeTab, setActiveTab] = useState<FleetTab>(initialTab);

  // Live state
  const [vehicles, setVehicles] = useState<FleetVehicle[]>(() => getFleetVehicles());
  const [drivers, setDrivers] = useState<FleetDriverFull[]>(() => getFleetDrivers());
  const [stats, setStats] = useState(() => getFleetDashboardStats());
  const [notifications, setNotifications] = useState(() => getFleetNotifications());

  // Modal triggers from overview or shortcuts
  const [isVehicleAddOpen, setIsVehicleAddOpen] = useState(false);
  const [isDriverAddOpen, setIsDriverAddOpen] = useState(false);

  // Sync tab with URL
  const handleTabChange = (tab: FleetTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Sync state on external or local storage updates
  const reloadData = () => {
    setVehicles(getFleetVehicles());
    setDrivers(getFleetDrivers());
    setStats(getFleetDashboardStats());
    setNotifications(getFleetNotifications());
  };

  useEffect(() => {
    const handleStorageChange = () => {
      reloadData();
    };

    window.addEventListener('vexivon_fleet_storage_update', handleStorageChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('vexivon_fleet_storage_update', handleStorageChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Update tab if URL param changes
  useEffect(() => {
    const tabParam = searchParams.get('tab') as FleetTab;
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [searchParams, activeTab]);

  const tabsConfig: Array<{
    id: FleetTab;
    label: string;
    icon: IconName;
    badge: string | number | null;
    badgeColor?: string;
  }> = [
    {
      id: 'overview',
      label: 'Fleet Overview',
      icon: 'dashboard',
      badge: null,
    },
    {
      id: 'vehicles',
      label: 'Vehicles',
      icon: 'truck',
      badge: vehicles.length,
    },
    {
      id: 'drivers',
      label: 'Drivers',
      icon: 'user',
      badge: drivers.length,
    },
    {
      id: 'insurance',
      label: 'Insurance & Policies',
      icon: 'shield',
      badge: stats.expiringInsurance30Days > 0 ? `${stats.expiringInsurance30Days} Expiring` : null,
      badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    },
    {
      id: 'compliance',
      label: 'Compliance & Docs',
      icon: 'file-text',
      badge: stats.expiredDocuments > 0 ? `${stats.expiredDocuments} Expired` : null,
      badgeColor: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    },
    {
      id: 'assignments',
      label: 'Shipment Assignments',
      icon: 'box',
      badge: 'Live',
    },
    {
      id: 'verification',
      label: 'Verification Desk',
      icon: 'alert',
      badge:
        stats.pendingVehicles + stats.pendingDrivers > 0
          ? `${stats.pendingVehicles + stats.pendingDrivers} Pending`
          : null,
      badgeColor: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              VEXIVON • Commercial Transportation & Compliance
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
            Fleet & Driver Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Fleet telemetry, driver SARATHI credentials, motor & transit insurance, statutory document audits, and shipment assignment governance for{' '}
            <strong className="text-slate-700 dark:text-slate-300">{branchLabel}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              reloadData();
            }}
            title="Refresh fleet data"
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <AppIcon name="refresh" size={16} />
          </button>

          <button
            onClick={() => {
              setActiveTab('vehicles');
              setIsVehicleAddOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-xs transition-all"
          >
            <AppIcon name="plus" size={14} /> Add Vehicle
          </button>

          <button
            onClick={() => {
              setActiveTab('drivers');
              setIsDriverAddOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl shadow-xs transition-all"
          >
            <AppIcon name="plus" size={14} /> Add Driver
          </button>
        </div>
      </div>

      {/* 2. Top Navigation Tabs */}
      <div className="bg-white dark:bg-[#1E293B] p-1.5 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 shadow-xs flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {tabsConfig.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => handleTabChange(t.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <AppIcon name={t.icon} size={15} />
              <span>{t.label}</span>
              {t.badge !== null && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : t.badgeColor || 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Tab Section Renderers */}
      <div>
        {activeTab === 'overview' && (
          <FleetOverviewSection
            stats={stats}
            notifications={notifications}
            onNavigateTab={(tab) => handleTabChange(tab)}
            onOpenAddVehicle={() => {
              setActiveTab('vehicles');
              setIsVehicleAddOpen(true);
            }}
            onOpenAddDriver={() => {
              setActiveTab('drivers');
              setIsDriverAddOpen(true);
            }}
            onOpenUploadDoc={() => handleTabChange('compliance')}
            onOpenAddInsurance={() => handleTabChange('insurance')}
          />
        )}

        {activeTab === 'vehicles' && (
          <VehiclesSection
            vehicles={vehicles}
            onSaveVehicle={(veh) => {
              saveFleetVehicle(veh);
              reloadData();
            }}
            onUpdateStatus={(id, status, reviewer, reason) => {
              updateFleetVehicleStatus(id, status, reviewer, reason);
              reloadData();
            }}
            onUpdateAvailability={(id, avail) => {
              const res = updateFleetVehicleAvailability(id, avail);
              reloadData();
              return res;
            }}
            isAddModalOpen={isVehicleAddOpen}
            onOpenAddModal={() => setIsVehicleAddOpen(true)}
            onCloseAddModal={() => setIsVehicleAddOpen(false)}
          />
        )}

        {activeTab === 'drivers' && (
          <DriversSection
            drivers={drivers}
            onSaveDriver={(drv) => {
              saveFleetDriver(drv);
              reloadData();
            }}
            onUpdateStatus={(id, status, reviewer, reason) => {
              updateFleetDriverStatus(id, status, reviewer, reason);
              reloadData();
            }}
            onUpdateAvailability={(id, avail) => {
              const res = updateFleetDriverAvailability(id, avail);
              reloadData();
              return res;
            }}
            isAddModalOpen={isDriverAddOpen}
            onOpenAddModal={() => setIsDriverAddOpen(true)}
            onCloseAddModal={() => setIsDriverAddOpen(false)}
          />
        )}

        {activeTab === 'insurance' && <InsuranceSection />}

        {activeTab === 'compliance' && <ComplianceDocsSection />}

        {activeTab === 'assignments' && <AssignmentsSection />}

        {activeTab === 'verification' && <AdminVerificationDeskSection />}
      </div>
    </div>
  );
};
