/**
 * Users Module
 *
 * This module handles user management API calls:
 * - List users (librarian sees all, reader sees only self)
 * - Get user details
 * - Update user
 * - Delete user (librarian only)
 */

import { ENDPOINTS, PaginatedResponse, User } from "./config.js";
import { buildUrl, del, get, patch, put } from "./api.js";

// =============================================================================
// USER API FUNCTIONS
// =============================================================================

/**
 * List users
 *
 * Readers will only see themselves (enforced by backend)
 * Librarians will see all users
 *
 * @param params - Optional filter parameters
 * @returns Paginated list of users
 */
export async function listUsers(params?: {
    page?: number;
}): Promise<PaginatedResponse<User>> {
    const url = buildUrl(
        ENDPOINTS.USERS.LIST,
        params as Record<string, string | number | boolean>,
    );
    return get<PaginatedResponse<User>>(url);
}

/**
 * Get a single user by ID
 *
 * @param id - User ID
 * @returns User details
 */
export async function getUser(id: number): Promise<User> {
    return get<User>(ENDPOINTS.USERS.DETAIL(id));
}

/**
 * Update user information
 *
 * @param id - User ID
 * @param userData - Updated user data
 * @returns Updated user
 */
export async function updateUser(
    id: number,
    userData: Partial<{
        email: string;
        first_name: string;
        last_name: string;
        phone: string;
        address: string;
        role: string;
        is_active: boolean;
    }>,
): Promise<User> {
    return patch<User>(ENDPOINTS.USERS.DETAIL(id), userData);
}

/**
 * Delete a user (librarian only)
 *
 * @param id - User ID
 */
export async function deleteUser(id: number): Promise<void> {
    await del(ENDPOINTS.USERS.DETAIL(id));
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get all users (handles pagination)
 * For librarians only
 */
export async function getAllUsers(): Promise<User[]> {
    const users: User[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
        const response = await listUsers({ page });
        users.push(...response.results);
        hasMore = response.next !== null;
        page++;

        // Safety limit
        if (page > 20) break;
    }

    return users;
}

/**
 * Format user's full name
 */
export function formatUserName(user: User): string {
    if (user.first_name || user.last_name) {
        return `${user.first_name || ""} ${user.last_name || ""}`.trim();
    }
    return user.username;
}

/**
 * Format user's role for display
 */
export function formatUserRole(role: string): string {
    const roles: Record<string, string> = {
        LIBRARIAN: "Bibliotecário",
        READER: "Leitor",
    };
    return roles[role] || role;
}
