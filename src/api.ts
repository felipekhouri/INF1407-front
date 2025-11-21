/**
 * API Client Module
 *
 * This module provides a wrapper around fetch() for making API calls.
 * It handles:
 * - Authorization headers (JWT tokens)
 * - Token refresh when access token expires
 * - Error handling
 * - JSON parsing
 */

import {API_BASE_URL,ApiError, ENDPOINTS,STORAGE_KEYS } from "./config.js";

// =============================================================================
// TOKEN MANAGEMENT
// =============================================================================

/**
 * Get the stored access token
 */
export function getAccessToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
}

/**
 * Get the stored refresh token
 */
export function getRefreshToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
}

/**
 * Store tokens in localStorage
 */
export function setTokens(access: string, refresh: string): void {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh);
}

/**
 * Clear all tokens and user data from localStorage
 */
export function clearTokens(): void {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
}

/**
 * Check if user is authenticated (has access token)
 */
export function isAuthenticated(): boolean {
    return getAccessToken() !== null;
}

// =============================================================================
// TOKEN REFRESH
// =============================================================================

/**
 * Attempt to refresh the access token using the refresh token
 * Returns true if successful, false otherwise
 */
async function refreshAccessToken(): Promise<boolean> {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
        return false;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}${ENDPOINTS.AUTH.REFRESH}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ refresh: refreshToken }),
            },
);

        if (response.ok) {
            const data = await response.json();
            // Store the new access token
            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access);
            // If a new refresh token is provided, store it too
            if (data.refresh) {
                localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh);
            }
            return true;
        }

        // Refresh failed - clear tokens and redirect to login
        clearTokens();
        return false;
    } catch (error) {
        console.error("Token refresh failed:", error);
        clearTokens();
        return false;
    }
}

// =============================================================================
// API CLIENT
// =============================================================================

/**
 * Options for API requests
 */
interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: Record<string, unknown>;
    requiresAuth?: boolean;
}

/**
 * Make an API request
 *
 * @param endpoint - The API endpoint (relative to API_BASE_URL)
 * @param options - Request options
 * @returns The response data
 * @throws ApiError if the request fails
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {},
): Promise<T> {
    const {
        method = "GET",
        body,
        requiresAuth = true,
    } = options;

    // Build headers
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };

    // Add authorization header if required
    if (requiresAuth) {
        const token = getAccessToken();
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }
    }

    // Build request config
    const config: RequestInit = {
        method,
        headers,
    };

    // Add body for non-GET requests
    if (body && method !== "GET") {
        config.body = JSON.stringify(body);
    }

    // Make the request
    let response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // If unauthorized, try to refresh the token and retry
    if (response.status === 401 && requiresAuth) {
        const refreshed = await refreshAccessToken();

        if (refreshed) {
            // Update the authorization header with new token
            headers["Authorization"] = `Bearer ${getAccessToken()}`;
            config.headers = headers;

            // Retry the request
            response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        } else {
            // Refresh failed - redirect to login
            window.location.href = "/login.html";
            throw new Error("Session expired. Please login again.");
        }
    }

    // Handle response
    if (response.ok) {
        // Handle 204 No Content
        if (response.status === 204) {
            return {} as T;
        }
        return response.json();
    }

    // Handle errors
    let errorData: ApiError;
    try {
        errorData = await response.json();
    } catch {
        errorData = {
            detail: `HTTP ${response.status}: ${response.statusText}`,
        };
}

    throw errorData;
}

// =============================================================================
// CONVENIENCE METHODS
// =============================================================================

/**
 * GET request
 */
export async function get<T>(
    endpoint: string,
    requiresAuth = true,
): Promise<T> {
    return apiRequest<T>(endpoint, { method: "GET", requiresAuth });
}

/**
 * POST request
 */
export async function post<T>(
    endpoint: string,
    body: Record<string, unknown>,
    requiresAuth = true,
): Promise<T> {
    return apiRequest<T>(endpoint, { method: "POST", body, requiresAuth });
}

/**
 * PUT request
 */
export async function put<T>(
    endpoint: string,
    body: Record<string, unknown>,
    requiresAuth = true,
): Promise<T> {
    return apiRequest<T>(endpoint, { method: "PUT", body, requiresAuth });
}

/**
 * PATCH request
 */
export async function patch<T>(
    endpoint: string,
    body: Record<string, unknown>,
    requiresAuth = true,
): Promise<T> {
    return apiRequest<T>(endpoint, { method: "PATCH", body, requiresAuth });
}

/**
 * DELETE request
 */
export async function del<T>(
    endpoint: string,
    requiresAuth = true,
): Promise<T> {
    return apiRequest<T>(endpoint, { method: "DELETE", requiresAuth });
}

// =============================================================================
// URL HELPER
// =============================================================================

/**
 * Build a URL with query parameters
 */
export function buildUrl(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
): string {
    if (!params) return endpoint;

    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "") {
            searchParams.append(key, String(value));
        }
    }

    const queryString = searchParams.toString();
    return queryString ? `${endpoint}?${queryString}` : endpoint;
}
