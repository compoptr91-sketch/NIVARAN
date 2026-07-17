import api from '../lib/axios';
import { ENDPOINTS } from '../constants/endpoints';

export const adminApi = {
  getUsers: async (query = '') => {
    const response = await api.get(ENDPOINTS.ADMIN.USERS, { params: { query } });
    return response.data;
  },
  updateLimits: async (id: number, uploadLimit: number, searchLimit: number) => {
    const response = await api.patch(ENDPOINTS.ADMIN.LIMITS(id), { uploadLimit, searchLimit });
    return response.data;
  },
  updateRole: async (id: number, role: string, department?: string) => {
    const response = await api.patch(ENDPOINTS.ADMIN.ROLE(id), { role, department });
    return response.data;
  },
  getAnalytics: async () => {
    const response = await api.get(ENDPOINTS.ADMIN.ANALYTICS);
    return response.data;
  },
  officerAssistant: async (message: string) => {
    const response = await api.post(ENDPOINTS.ADMIN.ASSISTANT, { message });
    return response.data;
  },
  // Admin complaint management
  getAllComplaints: async () => {
    const response = await api.get(ENDPOINTS.ADMIN.COMPLAINTS);
    return response.data;
  },
  reopenComplaint: async (id: number) => {
    const response = await api.patch(ENDPOINTS.ADMIN.REOPEN(id));
    return response.data;
  },
  closeComplaint: async (id: number) => {
    const response = await api.patch(ENDPOINTS.ADMIN.CLOSE(id));
    return response.data;
  },
  resolveComplaint: async (id: number) => {
    const response = await api.patch(ENDPOINTS.ADMIN.RESOLVE(id));
    return response.data;
  },
  createDepartment: async (name: string, email: string, password: string) => {
    const response = await api.post(ENDPOINTS.ADMIN.DEPARTMENTS, { name, email, password });
    return response.data;
  },
  getDepartments: async () => {
    const response = await api.get(ENDPOINTS.ADMIN.DEPARTMENTS);
    return response.data;
  },
};
