import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { TopBar } from '../components/layout/TopBar';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { getManagerSession } from '../utils/managerAuth';

const SIDEBAR_STORAGE_KEY = 'freightline_sidebar_collapsed';

export const ManagerLayout: React.FC = () => {
  const location = useLocation();
  const [managerSession, setManagerSession] = useState(() => getManagerSession());

  useEffect(() => {
    const handleAuthChange = () => {
      setManagerSession(getManagerSession());
    };
    window.addEventListener('vexivon_manager_auth_update', handleAuthChange);
    window.addEventListener('freightline_storage_update', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);
    return () => {
      window.removeEventListener('vexivon_manager_auth_update', handleAuthChange);
      window.removeEventListener('freightline_storage_update', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, []);

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      return saved === 'true';
    }
    return false;
  });

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isCollapsed));
    }
  }, [isCollapsed]);

  // Protected Route Check: Unauthenticated access redirects to Manager Login preserving target destination
  if (!managerSession || !managerSession.isAuthenticated) {
    const redirectUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/manager/login?redirect=${redirectUrl}`} replace />;
  }

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);
  const openMobile = () => setMobileOpen(true);
  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="h-screen w-full flex bg-slate-50 dark:bg-[#070D18] text-slate-900 dark:text-slate-100 font-sans antialiased overflow-hidden">
      {/* Enterprise Manager Sidebar */}
      <Sidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={closeMobile}
      />

      {/* Main Content Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-slate-50 dark:bg-[#070D18]">
        {/* Dedicated Manager TopBar */}
        <TopBar
          onToggleSidebar={toggleCollapse}
          onOpenMobileSidebar={openMobile}
          isSidebarCollapsed={isCollapsed}
        />

        {/* Scrollable Operations Workspace */}
        <main className="manager-workspace flex-1 overflow-y-auto px-3 sm:px-5 lg:px-6 py-4 bg-slate-50 dark:bg-[#070D18] focus:outline-none min-w-0 scroll-smooth">
          <div className="max-w-[1600px] w-full mx-auto space-y-4 min-w-0">
            <Breadcrumbs />
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default ManagerLayout;
