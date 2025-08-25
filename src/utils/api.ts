// API Configuration Utility
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:3037',
  VERSION: process.env.NEXT_PUBLIC_API_VERSION || 'v1',
  PREFIX: process.env.NEXT_PUBLIC_API_PREFIX || 'DocPOC',
};

export const ADMIN_ENDPOINTS = {
  CLINICS: process.env.NEXT_PUBLIC_ADMIN_CLINICS_ENDPOINT || '/admin/clinics',
  USERS: process.env.NEXT_PUBLIC_ADMIN_USERS_ENDPOINT || '/admin/users',
  PENDING_DOCUMENTS: process.env.NEXT_PUBLIC_ADMIN_PENDING_DOCUMENTS_ENDPOINT || '/admin/users/pending-documents',
};

// Helper function to build full API URL
export const buildApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}/${API_CONFIG.PREFIX}/${API_CONFIG.VERSION}${endpoint}`;
};

// Helper function to get admin API URL
export const getAdminApiUrl = (endpoint: keyof typeof ADMIN_ENDPOINTS): string => {
  return buildApiUrl(ADMIN_ENDPOINTS[endpoint]);
};
