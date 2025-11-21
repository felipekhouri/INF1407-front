/**
 * API Configuration File
 *
 * This file contains all configuration for connecting to the backend API.
 * Change the API_BASE_URL when deploying to production.
 */

// =============================================================================
// API BASE URL
// =============================================================================

/**
 * Base URL for the backend API
 *
 * Development: http://localhost:8000/api
 * Production: Replace with your deployed backend URL
 */
export const API_BASE_URL = "http://localhost:8000/api";

// =============================================================================
// API ENDPOINTS
// =============================================================================

/**
 * All API endpoint paths
 * These are appended to API_BASE_URL
 */
export const ENDPOINTS = {
    // Authentication
    AUTH: {
        LOGIN: "/auth/login/",
        REGISTER: "/auth/register/",
        LOGOUT: "/auth/logout/",
        REFRESH: "/auth/refresh/",
        ME: "/auth/me/",
        CHANGE_PASSWORD: "/auth/change-password/",
        FORGOT_PASSWORD: "/auth/forgot-password/",
        RESET_PASSWORD: "/auth/reset-password/",
    },

    // Users
    USERS: {
        LIST: "/users/",
        DETAIL: (id: number) => `/users/${id}/`,
    },

    // Books
    BOOKS: {
        LIST: "/books/",
        DETAIL: (id: number) => `/books/${id}/`,
    },

    // Loans
    LOANS: {
        LIST: "/loans/",
        DETAIL: (id: number) => `/loans/${id}/`,
        ACTION: (id: number) => `/loans/${id}/loan_action/`,
    },

    // Statistics
    STATS: "/stats/",
};

// =============================================================================
// STORAGE KEYS
// =============================================================================

/**
 * Keys used for localStorage
 */
export const STORAGE_KEYS = {
    ACCESS_TOKEN: "library_access_token",
    REFRESH_TOKEN: "library_refresh_token",
    USER: "library_user",
};

// =============================================================================
// USER ROLES
// =============================================================================

/**
 * User role constants
 */
export const ROLES = {
    LIBRARIAN: "LIBRARIAN",
    READER: "READER",
} as const;

export type UserRole = typeof ROLES[keyof typeof ROLES];

// =============================================================================
// LOAN STATUSES
// =============================================================================

/**
 * Loan status constants
 */
export const LOAN_STATUS = {
    PENDING: "PENDING",
    ACTIVE: "ACTIVE",
    RETURNED: "RETURNED",
    OVERDUE: "OVERDUE",
    REJECTED: "REJECTED",
} as const;

export type LoanStatus = typeof LOAN_STATUS[keyof typeof LOAN_STATUS];

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

/**
 * User interface
 */
export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    role: UserRole;
    role_display: string;
    phone?: string;
    address?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

/**
 * Book interface
 */
export interface Book {
    id: number;
    title: string;
    author: string;
    isbn: string;
    publisher?: string;
    year: number;
    description?: string;
    category?: string;
    quantity: number;
    available: number;
    is_available: boolean;
    created_at: string;
    updated_at: string;
}

/**
 * Loan interface
 */
export interface Loan {
    id: number;
    user: User;
    book: Book;
    status: LoanStatus;
    status_display: string;
    loan_date: string;
    due_date?: string;
    return_date?: string;
    notes?: string;
    is_overdue: boolean;
    created_at: string;
    updated_at: string;
}

/**
 * Loan list item (simplified)
 */
export interface LoanListItem {
    id: number;
    user_id: number;
    username: string;
    book_id: number;
    book_title: string;
    status: LoanStatus;
    status_display: string;
    loan_date: string;
    due_date?: string;
    return_date?: string;
    is_overdue: boolean;
}

/**
 * Login response
 */
export interface LoginResponse {
    access: string;
    refresh: string;
    user: User;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

/**
 * API Error response
 */
export interface ApiError {
    detail?: string;
    [key: string]: string | string[] | undefined;
}

/**
 * Dashboard statistics for librarian
 */
export interface LibrarianStats {
    total_books: number;
    available_books: number;
    total_users: number;
    total_readers: number;
    total_librarians: number;
    total_loans: number;
    pending_loans: number;
    active_loans: number;
    overdue_loans: number;
    returned_loans: number;
}

/**
 * Dashboard statistics for reader
 */
export interface ReaderStats {
    my_pending_loans: number;
    my_active_loans: number;
    my_overdue_loans: number;
    my_total_loans: number;
    available_books: number;
}
