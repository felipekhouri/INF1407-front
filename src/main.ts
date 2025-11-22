/**
 * Main Application Entry Point
 *
 * This file initializes the application and handles global setup.
 * It's imported by HTML pages that need common functionality.
 */

import {
    getCurrentUser,
    isAuthenticated,
    isLibrarian,
    logout,
} from "./auth.js";
import { API_BASE_URL } from "./config.js";

/**
 * Initialize the application
 */
export function initApp(): void {
    console.log("Library Management System initialized");
    console.log("API URL:", API_BASE_URL);

    // Setup global error handler
    window.addEventListener("unhandledrejection", (event) => {
        console.error("Unhandled promise rejection:", event.reason);
    });
}

/**
 * Setup navigation bar with user info and logout
 */
export function setupNavbar(navbarId: string = "navbar"): void {
    const navbar = document.getElementById(navbarId);
    if (!navbar) return;

    const user = getCurrentUser();
    const dashboardUrl = isLibrarian()
        ? "/librarian-dashboard.html"
        : "/reader-dashboard.html";
    const roleLabel = isLibrarian() ? "Bibliotecário" : "Leitor";

    navbar.innerHTML = `
        <div class="container">
            <a href="${dashboardUrl}" class="navbar-brand">📚 Sistema de Biblioteca</a>
            <ul class="navbar-nav">
                <li><a href="${dashboardUrl}">Dashboard</a></li>
                ${
        isAuthenticated()
            ? `
                    <li class="user-info">
                        <span class="user-name">${
                user?.first_name || user?.username || "Usuário"
            }</span>
                        <span class="user-role">(${roleLabel})</span>
                    </li>
                    <li><a href="/change-password.html">Alterar Senha</a></li>
                    <li><a href="#" id="logout-link">Sair</a></li>
                `
            : `
                    <li><a href="/login.html">Entrar</a></li>
                    <li><a href="/register.html">Cadastrar</a></li>
                `
    }
            </ul>
        </div>
    `;

    // Setup logout handler
    const logoutLink = document.getElementById("logout-link");
    if (logoutLink) {
        logoutLink.addEventListener("click", async (e) => {
            e.preventDefault();
            await logout();
        });
    }
}

/**
 * Redirect to appropriate page based on auth status
 */
export function redirectBasedOnAuth(): void {
    if (!isAuthenticated()) {
        window.location.href = "/login.html";
    } else if (isLibrarian()) {
        window.location.href = "/librarian-dashboard.html";
    } else {
        window.location.href = "/reader-dashboard.html";
    }
}

// Auto-initialize when DOM is ready
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
} else {
    initApp();
}
