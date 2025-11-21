/**
 * Utility Functions
 *
 * This module contains helper functions used across the application:
 * - DOM manipulation helpers
 * - Form handling
 * - Error display
 * - Loading states
 * - Date formatting
 */

// =============================================================================
// DOM HELPERS
// =============================================================================

/**
 * Get an element by ID with type safety
 */
export function getElementById<T extends HTMLElement>(id: string): T | null {
    return document.getElementById(id) as T | null;
}

/**
 * Get an element by selector with type safety
 */
export function querySelector<T extends HTMLElement>(
    selector: string,
): T | null {
    return document.querySelector(selector) as T | null;
}

/**
 * Get all elements by selector
 */
export function querySelectorAll<T extends HTMLElement>(
    selector: string,
): NodeListOf<T> {
    return document.querySelectorAll(selector) as NodeListOf<T>;
}

// =============================================================================
// ERROR HANDLING
// =============================================================================

/**
 * Display an error message in the specified container
 */
export function showError(containerId: string, message: string): void {
    const container = getElementById<HTMLElement>(containerId);
    if (container) {
        container.innerHTML = `<div class="alert alert-error">${
            escapeHtml(message)
        }</div>`;
        container.style.display = "block";
    }
}

/**
 * Display a success message in the specified container
 */
export function showSuccess(containerId: string, message: string): void {
    const container = getElementById<HTMLElement>(containerId);
    if (container) {
        container.innerHTML = `<div class="alert alert-success">${
            escapeHtml(message)
        }</div>`;
        container.style.display = "block";
    }
}

/**
 * Clear messages from a container
 */
export function clearMessages(containerId: string): void {
    const container = getElementById<HTMLElement>(containerId);
    if (container) {
        container.innerHTML = "";
        container.style.display = "none";
    }
}

/**
 * Extract error message from API error response
 */
export function getErrorMessage(error: unknown): string {
    if (typeof error === "string") {
        return error;
    }

    if (error && typeof error === "object") {
        // Check for common error properties
        const err = error as Record<string, unknown>;

        if (typeof err.detail === "string") {
            return err.detail;
        }

        if (typeof err.message === "string") {
            return err.message;
        }

        // Check for field-specific errors
        const fieldErrors: string[] = [];
        for (const [key, value] of Object.entries(err)) {
            if (Array.isArray(value)) {
                fieldErrors.push(`${key}: ${value.join(", ")}`);
            } else if (typeof value === "string") {
                fieldErrors.push(`${key}: ${value}`);
            }
        }

        if (fieldErrors.length > 0) {
            return fieldErrors.join("\n");
        }
    }

    return "An unexpected error occurred. Please try again.";
}

// =============================================================================
// LOADING STATES
// =============================================================================

/**
 * Show loading spinner in a container
 */
export function showLoading(containerId: string): void {
    const container = getElementById<HTMLElement>(containerId);
    if (container) {
        container.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>Carregando...</p>
            </div>
        `;
    }
}

/**
 * Hide loading and show content
 */
export function hideLoading(containerId: string): void {
    const container = getElementById<HTMLElement>(containerId);
    if (container) {
        const loading = container.querySelector(".loading");
        if (loading) {
            loading.remove();
        }
    }
}

/**
 * Set button loading state
 */
export function setButtonLoading(
    button: HTMLButtonElement,
    loading: boolean,
): void {
    if (loading) {
        button.disabled = true;
        button.dataset.originalText = button.textContent || "";
        button.innerHTML = '<span class="spinner-small"></span> Aguarde...';
    } else {
        button.disabled = false;
        button.textContent = button.dataset.originalText || "Submit";
    }
}

// =============================================================================
// FORM HELPERS
// =============================================================================

/**
 * Get form data as an object
 */
export function getFormData(formId: string): Record<string, string> {
    const form = getElementById<HTMLFormElement>(formId);
    if (!form) return {};

    const formData = new FormData(form);
    const data: Record<string, string> = {};

    formData.forEach((value, key) => {
        data[key] = value.toString();
    });

    return data;
}

/**
 * Reset form fields
 */
export function resetForm(formId: string): void {
    const form = getElementById<HTMLFormElement>(formId);
    if (form) {
        form.reset();
    }
}

/**
 * Validate required fields
 */
export function validateRequired(
    data: Record<string, string>,
    fields: string[],
): string | null {
    for (const field of fields) {
        if (!data[field] || data[field].trim() === "") {
            return `O campo ${field} é obrigatório.`;
        }
    }
    return null;
}

// =============================================================================
// DATE FORMATTING
// =============================================================================

/**
 * Format date for display (Brazilian format)
 */
export function formatDate(dateString: string | undefined | null): string {
    if (!dateString) return "N/A";

    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}

/**
 * Format date and time for display
 */
export function formatDateTime(dateString: string | undefined | null): string {
    if (!dateString) return "N/A";

    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

/**
 * Check if a date is in the past
 */
export function isPastDate(dateString: string): boolean {
    const date = new Date(dateString);
    return date < new Date();
}

// =============================================================================
// STRING HELPERS
// =============================================================================

/**
 * Escape HTML to prevent XSS
 */
export function escapeHtml(text: string): string {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + "...";
}

// =============================================================================
// URL HELPERS
// =============================================================================

/**
 * Get URL query parameter
 */
export function getQueryParam(name: string): string | null {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

/**
 * Update URL query parameter without reload
 */
export function setQueryParam(name: string, value: string): void {
    const url = new URL(window.location.href);
    url.searchParams.set(name, value);
    window.history.pushState({}, "", url.toString());
}

// =============================================================================
// MODAL HELPERS
// =============================================================================

/**
 * Open a modal
 */
export function openModal(modalId: string): void {
    const modal = getElementById<HTMLElement>(modalId);
    if (modal) {
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
    }
}

/**
 * Close a modal
 */
export function closeModal(modalId: string): void {
    const modal = getElementById<HTMLElement>(modalId);
    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = "";
    }
}

/**
 * Setup modal close handlers
 */
export function setupModalCloseHandlers(modalId: string): void {
    const modal = getElementById<HTMLElement>(modalId);
    if (!modal) return;

    // Close on backdrop click
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            closeModal(modalId);
        }
    });

    // Close on close button click
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) {
        closeBtn.addEventListener("click", () => closeModal(modalId));
    }

    // Close on cancel button click
    const cancelBtn = modal.querySelector(".btn-cancel");
    if (cancelBtn) {
        cancelBtn.addEventListener("click", () => closeModal(modalId));
    }
}

// =============================================================================
// CONFIRMATION DIALOG
// =============================================================================

/**
 * Show a confirmation dialog
 */
export function confirm(message: string): Promise<boolean> {
    return new Promise((resolve) => {
        const result = window.confirm(message);
        resolve(result);
    });
}

// =============================================================================
// TABLE HELPERS
// =============================================================================

/**
 * Create a table row from data
 */
export function createTableRow(cells: string[]): HTMLTableRowElement {
    const row = document.createElement("tr");
    cells.forEach((cell) => {
        const td = document.createElement("td");
        td.innerHTML = cell;
        row.appendChild(td);
    });
    return row;
}

/**
 * Clear table body
 */
export function clearTable(tableId: string): void {
    const table = getElementById<HTMLTableElement>(tableId);
    if (table) {
        const tbody = table.querySelector("tbody");
        if (tbody) {
            tbody.innerHTML = "";
        }
    }
}

/**
 * Show empty state in table
 */
export function showTableEmpty(
    tableId: string,
    colspan: number,
    message = "Nenhum registro encontrado.",
): void {
    const table = getElementById<HTMLTableElement>(tableId);
    if (table) {
        const tbody = table.querySelector("tbody");
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="${colspan}" class="text-center text-muted">
                        ${escapeHtml(message)}
                    </td>
                </tr>
            `;
        }
    }
}
