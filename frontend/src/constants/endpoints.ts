export const API_BASE_URL = 'http://localhost:7001/api';

export const ENDPOINTS = {
  AUTH: {
    SIGNUP: '/auth/signup',
    VERIFY_OTP: '/auth/verify-otp',
    RESEND_OTP: '/auth/resend-otp',
    LOGIN: '/auth/login',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    ME: '/auth/me',
    LOGOUT: '/auth/logout',
  },
  COMPLAINTS: {
    BASE: '/complaints',
    PARSE: '/complaints/parse',
    SEARCH: '/complaints/search',
    REPORT: (id: number) => `/complaints/${id}/report`,
  },
  ADMIN: {
    USERS: '/admin/users',
    LIMITS: (id: number) => `/admin/users/${id}/limits`,
    ROLE: (id: number) => `/admin/users/${id}/role`,
    ANALYTICS: '/admin/analytics',
    ASSISTANT: '/admin/assistant',
    COMPLAINTS: '/admin/complaints',
    REOPEN: (id: number) => `/admin/complaints/${id}/reopen`,
    CLOSE: (id: number) => `/admin/complaints/${id}/close`,
    RESOLVE: (id: number) => `/admin/complaints/${id}/resolve`,
    DEPARTMENTS: '/admin/departments',
  },
};
