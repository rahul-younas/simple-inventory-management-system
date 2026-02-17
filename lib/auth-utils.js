import { auth } from '../auth';

/**
 * Authentication and Authorization Helper Functions
 * Provides utilities for checking user roles and permissions
 */

/**
 * Get current session
 * @returns {Promise<Object|null>} Session object or null if not authenticated
 */
export async function getSession() {
    return await auth();
}

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>} True if authenticated, false otherwise
 */
export async function isAuthenticated() {
    const session = await getSession();
    return !!session?.user;
}

/**
 * Check if user has a specific role
 * @param {string} role - Role to check (Admin, Manager, Viewer)
 * @returns {Promise<boolean>} True if user has the role, false otherwise
 */
export async function hasRole(role) {
    const session = await getSession();
    return session?.user?.role === role;
}

/**
 * Check if user is an Admin
 * @returns {Promise<boolean>} True if user is Admin, false otherwise
 */
export async function isAdmin() {
    return await hasRole('Admin');
}

/**
 * Check if user is a Manager
 * @returns {Promise<boolean>} True if user is Manager, false otherwise
 */
export async function isManager() {
    return await hasRole('Manager');
}

/**
 * Check if user is a Viewer
 * @returns {Promise<boolean>} True if user is Viewer, false otherwise
 */
export async function isViewer() {
    return await hasRole('Viewer');
}

/**
 * Check if user can edit assets (Admin or Manager)
 * @returns {Promise<boolean>} True if user can edit, false otherwise
 */
export async function canEditAssets() {
    const session = await getSession();
    const role = session?.user?.role;
    return role === 'Admin' || role === 'Manager';
}

/**
 * Check if user can delete assets (Admin only)
 * @returns {Promise<boolean>} True if user can delete, false otherwise
 */
export async function canDeleteAssets() {
    return await isAdmin();
}

/**
 * Check if user can manage users (Admin only)
 * @returns {Promise<boolean>} True if user can manage users, false otherwise
 */
export async function canManageUsers() {
    return await isAdmin();
}

/**
 * Check if user can manage categories and locations (Admin only)
 * @returns {Promise<boolean>} True if user can manage, false otherwise
 */
export async function canManageSettings() {
    return await isAdmin();
}

/**
 * Get user from session
 * @returns {Promise<Object|null>} User object or null if not authenticated
 */
export async function getCurrentUser() {
    const session = await getSession();
    return session?.user || null;
}

/**
 * Require authentication - throws error if not authenticated
 * Use in API routes to ensure user is logged in
 * @throws {Error} If user is not authenticated
 * @returns {Promise<Object>} User object
 */
export async function requireAuth() {
    const user = await getCurrentUser();
    if (!user) {
        throw new Error('Authentication required');
    }
    return user;
}

/**
 * Require specific role - throws error if user doesn't have the role
 * Use in API routes to enforce role-based access
 * @param {string} role - Required role
 * @throws {Error} If user doesn't have the required role
 * @returns {Promise<Object>} User object
 */
export async function requireRole(role) {
    const user = await requireAuth();
    if (user.role !== role) {
        throw new Error(`${role} role required`);
    }
    return user;
}

/**
 * Require Admin role
 * @throws {Error} If user is not an Admin
 * @returns {Promise<Object>} User object
 */
export async function requireAdmin() {
    return await requireRole('Admin');
}
