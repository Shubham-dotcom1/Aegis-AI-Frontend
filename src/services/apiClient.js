/**
 * Real API Client
 * Connects the React frontend to the Express backend.
 */

export const BASE_URL = import.meta.env.PROD 
  ? 'https://aegis-ai-d4h1.onrender.com/api/v1' 
  : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1');
const DEFAULT_ORG_ID = import.meta.env.VITE_DEFAULT_ORG_ID;

// Helper to construct URLs with org_id query param
const buildUrl = (endpoint) => {
  const url = new URL(`${BASE_URL}${endpoint}`);
  // Automatically append org_id if not already present in the path or query
  if (!url.searchParams.has('org_id') && !endpoint.includes('org_id')) {
    url.searchParams.append('org_id', DEFAULT_ORG_ID);
  }
  return url.toString();
};

export const apiClient = {
  get: async (endpoint) => {
    try {
      const response = await fetch(buildUrl(endpoint), {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`[API GET ERROR] ${endpoint}:`, error);
      return { data: [] }; // Graceful degradation for UI
    }
  },

  post: async (endpoint, payload) => {
    try {
      const response = await fetch(buildUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, org_id: payload.org_id || DEFAULT_ORG_ID })
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`[API POST ERROR] ${endpoint}:`, error);
      return { error: error.message };
    }
  },

  put: async (endpoint, payload) => {
    try {
      const response = await fetch(buildUrl(endpoint), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, org_id: payload.org_id || DEFAULT_ORG_ID })
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`[API PUT ERROR] ${endpoint}:`, error);
      return { error: error.message };
    }
  },

  delete: async (endpoint) => {
    try {
      const response = await fetch(buildUrl(endpoint), {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return { success: true };
    } catch (error) {
      console.error(`[API DELETE ERROR] ${endpoint}:`, error);
      return { error: error.message };
    }
  }
};
