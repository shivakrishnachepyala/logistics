import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AppIcon } from '../components/common/AppIcon';
import { useEnterprise, type BranchId } from '../context/EnterpriseContext';
import { getBranches } from '../data/mockCommercial';
import { setManagerSession, authenticateManagerCredentials } from '../utils/managerAuth';

export const ManagerLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const redirectUrl = redirectParam ? decodeURIComponent(redirectParam) : '/manager/dashboard';
  const isFaqDestination = redirectUrl.includes('/manager/help/manage') || redirectUrl.includes('/help/manage');

  const { setBranch, setRole } = useEnterprise();
  const [branches] = useState(() => getBranches());

  // Form State
  const [email, setEmail] = useState<string>('admin@vexivon.in');
  const [password, setPassword] = useState<string>('vexivon2026');
  const [selectedBranch, setSelectedBranch] = useState<string>('DEL-CENTRAL');
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    setTimeout(() => {
      const res = authenticateManagerCredentials(email, password, selectedBranch);
      if (!res.success || !res.session) {
        setError(res.error || 'Authentication failed. Please verify credentials.');
        setIsSubmitting(false);
        return;
      }

      setManagerSession(res.session);
      setBranch(selectedBranch as BranchId);
      setRole(res.session.role.toLowerCase().includes('dispatcher') ? 'dispatcher' : 'admin');
      setIsSubmitting(false);
      navigate(redirectUrl);
    }, 400);
  };

  const applyDemoPreset = (presetEmail: string, presetBranch: string, presetRole: 'admin' | 'dispatcher') => {
    setError(null);
    setEmail(presetEmail);
    setPassword('vexivon2026');
    setSelectedBranch(presetBranch);

    const res = authenticateManagerCredentials(presetEmail, 'vexivon2026', presetBranch);
    if (res.success && res.session) {
      setManagerSession(res.session);
      setBranch(presetBranch as BranchId);
      setRole(presetRole);
      navigate(redirectUrl);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-orange-500 selection:text-white">
      {/* Background Graphic Pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-5">
        <div className="w-full h-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      {/* Top Navigation Back to Public Portal */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-4 px-4 flex items-center justify-between z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50"
        >
          <AppIcon name="arrow-left" size={14} />
          <span>Return to Public Website</span>
        </Link>
        <span className="text-[11px] font-mono text-slate-500">
          Internal Terminal v2.4
        </span>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-orange-500 text-white font-black text-2xl shadow-lg mb-3">
            V
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
            VEXIVON
            <span className="w-2 h-2 rounded-full bg-orange-500 inline-block"></span>
          </h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-widest text-slate-400">
            Logistics Management System • Operations Console
          </p>
        </div>

        {/* Destination Context Notice */}
        {isFaqDestination && (
          <div className="mb-4 p-3.5 bg-orange-500/15 border border-orange-500/40 rounded-xl text-orange-200 text-xs leading-relaxed flex items-start gap-2.5 shadow-lg animate-in fade-in duration-200">
            <span className="p-1 rounded bg-orange-500/30 text-orange-400 shrink-0 mt-0.5">
              <AppIcon name="shield" size={15} />
            </span>
            <div>
              <strong className="font-semibold block text-white text-xs">
                Administrative Authentication Required
              </strong>
              Managing and publishing Help Center & FAQ knowledge base articles requires verified Operations Administrator credentials. Sign in below to proceed to FAQ Content Management.
            </div>
          </div>
        )}

        {/* Academic Simulation Banner */}
        <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-xs leading-relaxed flex items-start gap-2.5">
          <span className="p-1 rounded bg-amber-500/20 text-amber-300 shrink-0 mt-0.5">
            <AppIcon name="info" size={14} />
          </span>
          <div>
            <strong className="font-semibold block text-amber-200">Academic Demo Simulation</strong>
            This is an offline frontend demonstration. Authentication is simulated client-side using localStorage.
            Default access key is <code className="bg-amber-500/20 px-1 py-0.5 rounded font-mono text-amber-100">vexivon2026</code>.
          </div>
        </div>

        {/* Login Form Card */}
        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/80 py-8 px-6 shadow-2xl rounded-2xl sm:px-10">
          {/* Error Banner */}
          {error && (
            <div className="mb-5 p-3 bg-rose-500/15 border border-rose-500/40 rounded-xl text-rose-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
              <span className="p-0.5 rounded bg-rose-500/30 text-rose-300 shrink-0 mt-0.5">
                <AppIcon name="alert" size={14} />
              </span>
              <span className="flex-1 font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Staff Work Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@vexivon.in"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-900/90 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
                <span className="absolute left-3 top-3 text-slate-500 pointer-events-none">
                  <AppIcon name="user" size={16} />
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Terminal Access Key / Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-900/90 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono"
                />
                <span className="absolute left-3 top-3 text-slate-500 pointer-events-none">
                  <AppIcon name="shield" size={16} />
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Station Gateway / Branch Scope
              </label>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-900/90 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {branches.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-orange-500 focus:ring-orange-500"
                />
                <span>Remember session</span>
              </label>
              <span className="text-slate-500 font-mono">256-Bit SSL Mock</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-lg text-sm font-bold shadow-md hover:shadow-orange-500/20 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Authenticating Terminal...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Manager Console</span>
                  <AppIcon name="arrow-right" size={16} />
                </>
              )}
            </button>
          </form>

          {/* Quick 1-Click Demo Login Presets */}
          <div className="mt-6 pt-5 border-t border-slate-700/60">
            <span className="block text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-3 text-center">
              Quick 1-Click Demo Profiles
            </span>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => applyDemoPreset('admin@vexivon.in', 'DEL-CENTRAL', 'admin')}
                className="w-full flex items-center justify-between px-3 py-2 bg-slate-900/60 hover:bg-slate-900 border border-slate-700/60 hover:border-slate-600 rounded-lg text-left transition-colors text-xs text-slate-300 group"
              >
                <div>
                  <div className="font-semibold text-white group-hover:text-orange-400 transition-colors flex items-center gap-1.5">
                    <span>Operations Administrator</span>
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-mono font-medium">FAQ Admin</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">admin@vexivon.in • Full System Scope</div>
                </div>
                <span className="text-xs text-orange-400 font-medium">1-Click Launch →</span>
              </button>

              <button
                type="button"
                onClick={() => applyDemoPreset('dispatcher@vexivon.in', 'MH-MUMBAI', 'dispatcher')}
                className="w-full flex items-center justify-between px-3 py-2 bg-slate-900/60 hover:bg-slate-900 border border-slate-700/60 hover:border-slate-600 rounded-lg text-left transition-colors text-xs text-slate-300 group"
              >
                <div>
                  <div className="font-semibold text-white group-hover:text-orange-400 transition-colors flex items-center gap-1.5">
                    <span>Regional Dispatch Controller</span>
                    <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-mono font-medium">Non-Admin</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">dispatcher@vexivon.in • Hub Scope Only</div>
                </div>
                <span className="text-xs text-orange-400 font-medium">1-Click Launch →</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-6 text-center text-xs text-slate-500">
          VEXIVON Enterprise LMS • Academic Showcase • Safe Local Simulation
        </div>
      </div>
    </div>
  );
};

export default ManagerLoginPage;
