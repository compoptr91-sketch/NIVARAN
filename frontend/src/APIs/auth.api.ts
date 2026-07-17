import api from '../lib/axios';
import { ENDPOINTS } from '../constants/endpoints';

export const authApi = {
  signup: async (name: string, email: string, password: string) => {
    const response = await api.post(ENDPOINTS.AUTH.SIGNUP, { name, email, password });
    return response.data;
  },
  verifyOtp: async (email: string, otp: string, purpose: 'signup' | 'reset') => {
    const response = await api.post(ENDPOINTS.AUTH.VERIFY_OTP, { email, otp, purpose });
    return response.data;
  },
  resendOtp: async (email: string, purpose: 'signup' | 'reset') => {
    const response = await api.post(ENDPOINTS.AUTH.RESEND_OTP, { email, purpose });
    return response.data;
  },
  login: async (email: string, password: string, loginType?: string) => {
    const response = await api.post(ENDPOINTS.AUTH.LOGIN, { email, password, loginType });
    return response.data;
  },
  forgotPassword: async (email: string) => {
    const response = await api.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
    return response.data;
  },
  resetPassword: async (email: string, otp: string, newPassword: string) => {
    const response = await api.post(ENDPOINTS.AUTH.RESET_PASSWORD, { email, otp, newPassword });
    return response.data;
  },
  getMe: async () => {
    const response = await api.get(ENDPOINTS.AUTH.ME);
    return response.data;
  },
  logout: async () => {
    const response = await api.post(ENDPOINTS.AUTH.LOGOUT);
    return response.data;
  },
};
