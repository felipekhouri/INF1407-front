/**
 * Statistics Module
 *
 * This module handles dashboard statistics API calls
 */

import { ENDPOINTS, LibrarianStats, ReaderStats } from "./config.js";
import { get } from "./api.js";

// =============================================================================
// STATISTICS API FUNCTIONS
// =============================================================================

/**
 * Get dashboard statistics
 *
 * Returns different data based on user role:
 * - Librarian: System-wide statistics
 * - Reader: Personal loan statistics
 */
export async function getStats(): Promise<LibrarianStats | ReaderStats> {
    return get<LibrarianStats | ReaderStats>(ENDPOINTS.STATS);
}

/**
 * Get librarian statistics
 */
export async function getLibrarianStats(): Promise<LibrarianStats> {
    return get<LibrarianStats>(ENDPOINTS.STATS);
}

/**
 * Get reader statistics
 */
export async function getReaderStats(): Promise<ReaderStats> {
    return get<ReaderStats>(ENDPOINTS.STATS);
}
