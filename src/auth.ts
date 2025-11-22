/**
 * Authentication Module
 *
 * This module handles all authentication-related functionality:
 * - Login / Logout
 * - Registration
 * - Token management
 * - User session management
 * - Password management (change, forgot, reset)
 */

import {
    ENDPOINTS,
    LoginResponse,
    ROLES,
    STORAGE_KEYS,
    User,
    UserRole,
} from "./config.js";
import {
    clearTokens,
    get,
    getRefreshToken,
    isAuthenticated as checkAuth,
    post,
    setTokens,
} from "./api.js";

// Re-export isAuthenticated for convenience
export function isAuthenticated(): boolean {
    return checkAuth();
}

// =============================================================================
// USER SESSION MANAGEMENT
// =============================================================================

/**
 * Get the current user from localStorage
 */
export function getCurrentUser(): User | null {
    const userJson = localStorage.getItem(STORAGE_KEYS.USER);
    if (!userJson) return null;

    try {
        return JSON.parse(userJson);
    } catch {
        return null;
    }
}

/**
 * Store user data in localStorage
 */
function setCurrentUser(user: User): void {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

/**
 * Check if the current user is a librarian
 */
export function isLibrarian(): boolean {
    const user = getCurrentUser();
    return user?.role === ROLES.LIBRARIAN;
}

/**
 * Check if the current user is a reader
 */
export function isReader(): boolean {
    const user = getCurrentUser();
    return user?.role === ROLES.READER;
}

/**
 * Get the user's role
 */
export function getUserRole(): UserRole | null {
    const user = getCurrentUser();
    return user?.role ?? null;
}

// =============================================================================
// AUTHENTICATION FUNCTIONS
// =============================================================================

/**
 * Login with username and password
 *
 * @param username - User's username
 * @param password - User's password
 * @returns The logged in user
 */
export async function login(username: string, password: string): Promise<User> {
    const response = await post<LoginResponse>(
        ENDPOINTS.AUTH.LOGIN,
        { username, password },
        false, // No auth required for login
    );

    // Store tokens
    setTokens(response.access, response.refresh);

    // Store user data
    setCurrentUser(response.user);

    return response.user;
}

/**
 * Register a new user
 *
 * @param userData - Registration data
 * @returns The created user
 */
export async function register(userData: {
    username: string;
    email: string;
    password: string;
    password_confirm: string;
    first_name?: string;
    last_name?: string;
}): Promise<User> {
    const response = await post<LoginResponse & { message: string }>(
        ENDPOINTS.AUTH.REGISTER,
        userData,
        false, // No auth required for registration
    );

    // Store tokens
    setTokens(response.access, response.refresh);

    // Store user data
    setCurrentUser(response.user);

    return response.user;
}

/**
 * Logout the current user
 */
export async function logout(): Promise<void> {
    const refreshToken = getRefreshToken();

    if (refreshToken) {
        try {
            // Tell the server to blacklist the refresh token
            await post(ENDPOINTS.AUTH.LOGOUT, { refresh: refreshToken });
        } catch (error) {
            // Even if logout fails on server, clear local data
            console.error("Logout request failed:", error);
        }
    }

    // Clear all local data
    clearTokens();

    // Redirect to login page
    window.location.href = "/login.html";
}

/**
 * Fetch current user data from the API
 * Updates the stored user data
 */
export async function fetchCurrentUser(): Promise<User> {
    const user = await get<User>(ENDPOINTS.AUTH.ME);
    setCurrentUser(user);
    return user;
}

// =============================================================================
// PASSWORD MANAGEMENT
// =============================================================================

/**
 * Change password for the current user
 *
 * @param currentPassword - Current password
 * @param newPassword - New password
 * @param newPasswordConfirm - Confirm new password
 */
export async function changePassword(
    currentPassword: string,
    newPassword: string,
    newPasswordConfirm: string,
): Promise<void> {
    await post<{ message: string }>(
        ENDPOINTS.AUTH.CHANGE_PASSWORD,
        {
            current_password: currentPassword,
            new_password: newPassword,
            new_password_confirm: newPasswordConfirm,
        },
    );
}

/**
 * Request a password reset email
 *
 * @param email - User's email address
 */
export async function forgotPassword(email: string): Promise<void> {
    await post<{ message: string }>(
        ENDPOINTS.AUTH.FORGOT_PASSWORD,
        { email },
        false, // No auth required
    );
}

/**
 * Reset password using token from email
 *
 * @param token - Reset token from email
 * @param newPassword - New password
 * @param newPasswordConfirm - Confirm new password
 */
export async function resetPassword(
    token: string,
    newPassword: string,
    newPasswordConfirm: string,
): Promise<void> {
    await post<{ message: string }>(
        ENDPOINTS.AUTH.RESET_PASSWORD,
        {
            token,
            new_password: newPassword,
            new_password_confirm: newPasswordConfirm,
        },
        false, // No auth required
    );
}

// =============================================================================
// ROUTE PROTECTION
// =============================================================================

/**
 * Check if user has access to a page
 * Redirects if not authenticated or wrong role
 *
 * @param requiredRole - Optional required role
 */
export function requireAuth(requiredRole?: UserRole): void {
    // Check if authenticated
    if (!isAuthenticated()) {
        window.location.href = "/login.html";
        return;
    }

    // Check if user data exists
    const user = getCurrentUser();
    if (!user) {
        // Try to fetch user data
        fetchCurrentUser().catch(() => {
            window.location.href = "/login.html";
        });
        return;
    }

    // Check role if required
    if (requiredRole && user.role !== requiredRole) {
        // Redirect to appropriate dashboard
        if (user.role === ROLES.LIBRARIAN) {
            window.location.href = "/librarian-dashboard.html";
        } else {
            window.location.href = "/reader-dashboard.html";
        }
        return;
    }
}

/**
 * Redirect authenticated users away from public pages (login, register)
 */
export function redirectIfAuthenticated(): void {
    if (isAuthenticated()) {
        const user = getCurrentUser();
        if (user?.role === ROLES.LIBRARIAN) {
            window.location.href = "/librarian-dashboard.html";
        } else {
            window.location.href = "/reader-dashboard.html";
        }
    }
}

/**
 * Redirect user to their appropriate dashboard based on role
 */
export function redirectToDashboard(): void {
    const user = getCurrentUser();
    if (user?.role === ROLES.LIBRARIAN) {
        window.location.href = "/librarian-dashboard.html";
    } else {
        window.location.href = "/reader-dashboard.html";
    }
}
