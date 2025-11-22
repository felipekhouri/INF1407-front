/**
 * Books Module
 *
 * This module handles all book-related API calls:
 * - List books (with search and filters)
 * - Get book details
 * - Create book (librarian only)
 * - Update book (librarian only)
 * - Delete book (librarian only)
 */

import { Book, ENDPOINTS, PaginatedResponse } from "./config.js";
import { buildUrl, del, get, post, put } from "./api.js";

// =============================================================================
// BOOK API FUNCTIONS
// =============================================================================

/**
 * List books with optional filters
 *
 * @param params - Optional filter parameters
 * @returns Paginated list of books
 */
export async function listBooks(params?: {
    page?: number;
    search?: string;
    category?: string;
    available?: boolean;
}): Promise<PaginatedResponse<Book>> {
    const url = buildUrl(
        ENDPOINTS.BOOKS.LIST,
        params as Record<string, string | number | boolean>,
    );
    return get<PaginatedResponse<Book>>(url);
}

/**
 * Get a single book by ID
 *
 * @param id - Book ID
 * @returns Book details
 */
export async function getBook(id: number): Promise<Book> {
    return get<Book>(ENDPOINTS.BOOKS.DETAIL(id));
}

/**
 * Create a new book (librarian only)
 *
 * @param bookData - Book data
 * @returns Created book
 */
export async function createBook(bookData: {
    title: string;
    author: string;
    isbn: string;
    publisher?: string;
    year: number;
    description?: string;
    category?: string;
    quantity: number;
    available?: number;
}): Promise<Book> {
    return post<Book>(ENDPOINTS.BOOKS.LIST, bookData);
}

/**
 * Update an existing book (librarian only)
 *
 * @param id - Book ID
 * @param bookData - Updated book data
 * @returns Updated book
 */
export async function updateBook(
    id: number,
    bookData: Partial<{
        title: string;
        author: string;
        isbn: string;
        publisher: string;
        year: number;
        description: string;
        category: string;
        quantity: number;
        available: number;
    }>,
): Promise<Book> {
    return put<Book>(ENDPOINTS.BOOKS.DETAIL(id), bookData);
}

/**
 * Delete a book (librarian only)
 *
 * @param id - Book ID
 */
export async function deleteBook(id: number): Promise<void> {
    await del(ENDPOINTS.BOOKS.DETAIL(id));
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get all unique categories from books
 * (For category filter dropdown)
 */
export async function getCategories(): Promise<string[]> {
    // Fetch all books and extract unique categories
    // In a real app, you might have a dedicated endpoint for this
    const categories = new Set<string>();
    let page = 1;
    let hasMore = true;

    while (hasMore) {
        const response = await listBooks({ page });
        response.results.forEach((book) => {
            if (book.category) {
                categories.add(book.category);
            }
        });
        hasMore = response.next !== null;
        page++;

        // Safety limit
        if (page > 10) break;
    }

    return Array.from(categories).sort();
}

/**
 * Search books by query
 * Convenience function for search
 */
export async function searchBooks(query: string): Promise<Book[]> {
    const response = await listBooks({ search: query });
    return response.results;
}

/**
 * Get available books only
 */
export async function getAvailableBooks(): Promise<Book[]> {
    const response = await listBooks({ available: true });
    return response.results;
}
