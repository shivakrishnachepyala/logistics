/**
 * VEXIVON Intelligent Logistics - Manager Authentication & Access Control
 * Centralized manager session management, role verification, and permission validation.
 */

export interface ManagerAuthSession {
  isAuthenticated: boolean;
  email: string;
  role: string;
  branch: string;
  loginTime: string;
  token: string;
  isSimulated?: boolean;
}

export const VEXIVON_MANAGER_AUTH_KEY = 'vexivon_manager_auth';
export const LEGACY_MANAGER_AUTH_KEY = 'freightline_manager_auth';

export const FAQ_ALLOWED_ROLES = [
  'System Administrator',
  'Operations Administrator',
  'Operations Manager',
  'Fleet Admin',
  'Fleet Administrator',
  'Knowledge Base Manager',
  'Content Manager',
  'admin',
];

/**
 * Reads and validates the current manager session from storage.
 */
export const getManagerSession = (): ManagerAuthSession | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      localStorage.getItem(VEXIVON_MANAGER_AUTH_KEY) ||
      localStorage.getItem(LEGACY_MANAGER_AUTH_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as ManagerAuthSession;
    if (session && session.isAuthenticated === true && session.email) {
      return session;
    }
    return null;
  } catch (err) {
    console.warn('Error reading manager session:', err);
    return null;
  }
};

/**
 * Persists an active manager session and dispatches updates.
 */
export const setManagerSession = (session: ManagerAuthSession): void => {
  if (typeof window === 'undefined') return;
  try {
    const json = JSON.stringify(session);
    localStorage.setItem(VEXIVON_MANAGER_AUTH_KEY, json);
    localStorage.setItem(LEGACY_MANAGER_AUTH_KEY, json);
    window.dispatchEvent(new Event('vexivon_manager_auth_update'));
    window.dispatchEvent(new Event('freightline_storage_update'));
    window.dispatchEvent(new Event('storage'));
  } catch (err) {
    console.error('Error saving manager session:', err);
  }
};

/**
 * Clears the active manager session and terminates credentials.
 */
export const clearManagerSession = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(VEXIVON_MANAGER_AUTH_KEY);
    localStorage.removeItem(LEGACY_MANAGER_AUTH_KEY);
    window.dispatchEvent(new Event('vexivon_manager_auth_update'));
    window.dispatchEvent(new Event('freightline_storage_update'));
    window.dispatchEvent(new Event('storage'));
  } catch (err) {
    console.error('Error clearing manager session:', err);
  }
};

/**
 * Checks if the caller is currently authenticated as any manager.
 */
export const isManagerAuthenticated = (): boolean => {
  return !!getManagerSession()?.isAuthenticated;
};

/**
 * Checks if the manager session possesses sufficient permissions to manage FAQs.
 */
export const canManageFaqs = (session?: ManagerAuthSession | null): boolean => {
  const active = session || getManagerSession();
  if (!active || !active.isAuthenticated) return false;

  const roleNormalized = (active.role || '').toLowerCase().trim();
  const emailNormalized = (active.email || '').toLowerCase().trim();

  // Root admin override
  if (emailNormalized === 'admin@vexivon.in' || emailNormalized === 'superadmin@vexivon.in') {
    return true;
  }

  // Explicitly disallow operational or field non-manager roles
  if (
    roleNormalized.includes('dispatcher') ||
    roleNormalized.includes('supervisor') ||
    roleNormalized.includes('driver') ||
    roleNormalized.includes('customer')
  ) {
    return false;
  }

  // Check allowed role list
  return FAQ_ALLOWED_ROLES.some(
    (allowed) => allowed.toLowerCase() === roleNormalized || roleNormalized.includes('admin') || roleNormalized.includes('manager')
  );
};

/**
 * Validates manager authentication and authorization for backend/service-layer operations.
 * Throws or returns an error object if unauthenticated or unauthorized.
 */
export const validateManagerAuth = (
  requiredCheck?: (session: ManagerAuthSession) => boolean
): { success: boolean; error?: string; session?: ManagerAuthSession } => {
  const session = getManagerSession();
  if (!session || !session.isAuthenticated) {
    return {
      success: false,
      error: '401 Unauthorized: Valid manager authentication session required.',
    };
  }

  if (requiredCheck && !requiredCheck(session)) {
    return {
      success: false,
      error: `403 Forbidden: Insufficient permissions for role '${session.role}'. Administrative privileges required.`,
      session,
    };
  }

  return { success: true, session };
};

/**
 * Validates staff credentials and generates a secure session object.
 */
export const authenticateManagerCredentials = (
  email: string,
  password: string,
  branch: string
): { success: boolean; session?: ManagerAuthSession; error?: string } => {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPass = password.trim();

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Please enter a valid staff email address.' };
  }

  if (!cleanPass) {
    return { success: false, error: 'Terminal access key / password is required.' };
  }

  // Standard demo password is 'vexivon2026'
  const isAcceptedPass = cleanPass === 'vexivon2026' || cleanPass === 'admin123' || cleanPass === 'manager2026';
  if (!isAcceptedPass) {
    return {
      success: false,
      error: 'Invalid terminal access key / password. The default demonstration password is "vexivon2026".',
    };
  }

  // Derive role
  let role = 'Operations Administrator';
  if (cleanEmail.includes('dispatcher')) {
    role = 'Regional Dispatcher';
  } else if (cleanEmail.includes('supervisor')) {
    role = 'Warehouse Supervisor';
  } else if (cleanEmail.includes('fleet')) {
    role = 'Fleet Manager';
  } else if (cleanEmail.includes('admin')) {
    role = 'System Administrator';
  }

  const token = `vx_mgr_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;

  const session: ManagerAuthSession = {
    isAuthenticated: true,
    email: cleanEmail,
    role,
    branch: branch || 'DEL-CENTRAL',
    loginTime: new Date().toISOString(),
    token,
    isSimulated: true,
  };

  return { success: true, session };
};
