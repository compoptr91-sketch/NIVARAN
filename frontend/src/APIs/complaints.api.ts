import api from '../lib/axios';
import { ENDPOINTS } from '../constants/endpoints';

export const complaintsApi = {
  parseComplaint: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(ENDPOINTS.COMPLAINTS.PARSE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  createComplaint: async (complaintData: any) => {
    const response = await api.post(ENDPOINTS.COMPLAINTS.BASE, complaintData);
    return response.data;
  },
  listComplaints: async () => {
    const response = await api.get(ENDPOINTS.COMPLAINTS.BASE);
    return response.data;
  },
  getComplaintById: async (id: number) => {
    const response = await api.get(`${ENDPOINTS.COMPLAINTS.BASE}/${id}`);
    return response.data;
  },
  updateComplaint: async (id: number, data: any) => {
    const response = await api.patch(`${ENDPOINTS.COMPLAINTS.BASE}/${id}`, data);
    return response.data;
  },
  deleteComplaint: async (id: number) => {
    const response = await api.delete(`${ENDPOINTS.COMPLAINTS.BASE}/${id}`);
    return response.data;
  },
  searchComplaints: async (query: string, ai: boolean) => {
    const response = await api.get(ENDPOINTS.COMPLAINTS.SEARCH, {
      params: { q: query, ai },
    });
    return response.data;
  },
  // Department enquiry report submission (text + optional files)
  submitReport: async (id: number, reportText: string, files?: File[]) => {
    const formData = new FormData();
    formData.append('reportText', reportText);
    if (files) {
      files.forEach(f => formData.append('files', f));
    }
    const response = await api.post(ENDPOINTS.COMPLAINTS.REPORT(id), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
