/**
 * API utility for making authenticated requests to the backend.
 * Handles HTTP Basic Auth and common fetch patterns.
 */

const API_BASE = 'http://localhost:8000/api';

/**
 * Create Basic Auth header from username and password.
 */
export function createAuthHeader(username, password) {
  const credentials = btoa(`${username}:${password}`);
  return `Basic ${credentials}`;
}

/**
 * Generic fetch wrapper with Basic Auth.
 */
export async function apiFetch(endpoint, options = {}) {
  const { method = 'GET', body, auth } = options;

  const headers = {
    'Content-Type': 'application/json',
    ...(auth ? { 'Authorization': auth } : {}),
  };

  const config = {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

// ============= Members API =============

export async function createMember(data, auth) {
  return apiFetch('/socios', { method: 'POST', body: data, auth });
}

export async function getMembers(auth) {
  return apiFetch('/socios', { auth });
}

// ============= Books API =============

export async function createBook(data, auth) {
  return apiFetch('/libros', { method: 'POST', body: data, auth });
}

export async function getBooks(auth) {
  return apiFetch('/libros', { auth });
}

// ============= Loans API =============

export async function createLoan(data, auth) {
  return apiFetch('/prestamos', { method: 'POST', body: data, auth });
}

export async function getActiveLoans(auth) {
  return apiFetch('/prestamos/activos', { auth });
}

// ============= Returns API =============

export async function returnBook(data, auth) {
  return apiFetch('/devoluciones', { method: 'POST', body: data, auth });
}

// ============= Fines API =============

export async function getFines(auth) {
  return apiFetch('/multas', { auth });
}
