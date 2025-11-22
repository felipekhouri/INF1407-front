/**
 * Loans Module
 *
 * This module handles all loan-related API calls:
 * - List loans (readers see only their own, librarians see all)
 * - Get loan details
 * - Create loan request (reader)
 * - Approve/Reject/Return loan (librarian)
 * - Delete loan (librarian)
 */

import {
    ENDPOINTS,
    Loan,
    LoanListItem,
    LoanStatus,
    PaginatedResponse,
} from "./config.js";
import { buildUrl, del, get, post } from "./api.js";

// =============================================================================
// LOAN API FUNCTIONS
// =============================================================================

/**
 * List loans with optional filters
 *
 * Readers will only see their own loans (enforced by backend)
 * Librarians will see all loans
 *
 * @param params - Optional filter parameters
 * @returns Paginated list of loans
 */
export async function listLoans(params?: {
    page?: number;
    status?: LoanStatus;
    user_id?: number;
    book_id?: number;
}): Promise<PaginatedResponse<LoanListItem>> {
    const url = buildUrl(
        ENDPOINTS.LOANS.LIST,
        params as Record<string, string | number | boolean>,
    );
    return get<PaginatedResponse<LoanListItem>>(url);
}

/**
 * Get a single loan by ID
 *
 * @param id - Loan ID
 * @returns Loan details
 */
export async function getLoan(id: number): Promise<Loan> {
    return get<Loan>(ENDPOINTS.LOANS.DETAIL(id));
}

/**
 * Request a loan for a book (reader only)
 *
 * @param bookId - ID of the book to borrow
 * @returns Created loan (with PENDING status)
 */
export async function requestLoan(bookId: number): Promise<Loan> {
    return post<Loan>(ENDPOINTS.LOANS.LIST, { book_id: bookId });
}

/**
 * Approve a pending loan (librarian only)
 *
 * @param loanId - Loan ID
 * @returns Updated loan
 */
export async function approveLoan(loanId: number): Promise<Loan> {
    return post<Loan>(ENDPOINTS.LOANS.ACTION(loanId), { action: "approve" });
}

/**
 * Reject a pending loan (librarian only)
 *
 * @param loanId - Loan ID
 * @param notes - Optional rejection reason
 * @returns Updated loan
 */
export async function rejectLoan(
    loanId: number,
    notes?: string,
): Promise<Loan> {
    return post<Loan>(ENDPOINTS.LOANS.ACTION(loanId), {
        action: "reject",
        notes: notes || "",
    });
}

/**
 * Mark a loan as returned (librarian only)
 *
 * @param loanId - Loan ID
 * @returns Updated loan
 */
export async function returnLoan(loanId: number): Promise<Loan> {
    return post<Loan>(ENDPOINTS.LOANS.ACTION(loanId), { action: "return" });
}

/**
 * Delete a loan (librarian only)
 *
 * @param loanId - Loan ID
 */
export async function deleteLoan(loanId: number): Promise<void> {
    await del(ENDPOINTS.LOANS.DETAIL(loanId));
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get loans by status
 */
export async function getLoansByStatus(
    status: LoanStatus,
): Promise<LoanListItem[]> {
    const response = await listLoans({ status });
    return response.results;
}

/**
 * Get all pending loans (for librarian dashboard)
 */
export async function getPendingLoans(): Promise<LoanListItem[]> {
    return getLoansByStatus("PENDING");
}

/**
 * Get all active loans (for librarian dashboard)
 */
export async function getActiveLoans(): Promise<LoanListItem[]> {
    return getLoansByStatus("ACTIVE");
}

/**
 * Get all overdue loans (for librarian dashboard)
 */
export async function getOverdueLoans(): Promise<LoanListItem[]> {
    return getLoansByStatus("OVERDUE");
}

/**
 * Get user's active loans (for reader dashboard)
 */
export async function getMyActiveLoans(): Promise<LoanListItem[]> {
    const response = await listLoans({ status: "ACTIVE" });
    return response.results;
}

/**
 * Get user's pending loans (for reader dashboard)
 */
export async function getMyPendingLoans(): Promise<LoanListItem[]> {
    const response = await listLoans({ status: "PENDING" });
    return response.results;
}

/**
 * Format due date with overdue indicator
 */
export function formatDueDate(
    dueDate: string | undefined,
    isOverdue: boolean,
): string {
    if (!dueDate) return "N/A";

    const date = new Date(dueDate);
    const formatted = date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });

    if (isOverdue) {
        return `${formatted} (ATRASADO)`;
    }

    return formatted;
}

/**
 * Get status badge class for styling
 */
export function getStatusBadgeClass(status: LoanStatus): string {
    const classes: Record<LoanStatus, string> = {
        PENDING: "badge-pending",
        ACTIVE: "badge-active",
        RETURNED: "badge-returned",
        OVERDUE: "badge-overdue",
        REJECTED: "badge-rejected",
    };
    return classes[status] || "badge-default";
}
