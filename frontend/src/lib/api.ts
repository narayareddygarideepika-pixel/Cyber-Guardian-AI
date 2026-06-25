import apiClient from "@/lib/api-client";
import Cookies from "js-cookie";
import { AuthResponse, LoginRequest, RegisterRequest } from "@/types";

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post("/auth/login", data);
    const authData = response.data;
    Cookies.set("access_token", authData.access_token, { expires: 7, secure: true, sameSite: "strict" });
    Cookies.set("refresh_token", authData.refresh_token, { expires: 30, secure: true, sameSite: "strict" });
    return authData;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post("/auth/register", data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      Cookies.remove("access_token");
      Cookies.remove("refresh_token");
    }
  },

  getProfile: async () => {
    const response = await apiClient.get("/auth/me");
    return response.data;
  },

  forgotPassword: async (email: string) => {
    const response = await apiClient.post("/auth/forgot-password", { email });
    return response.data;
  },

  resetPassword: async (token: string, password: string) => {
    const response = await apiClient.post("/auth/reset-password", { token, password });
    return response.data;
  },

  verifyEmail: async (token: string) => {
    const response = await apiClient.post("/auth/verify-email", { token });
    return response.data;
  },
};

export const dashboardApi = {
  getStats: async () => {
    const response = await apiClient.get("/dashboard/stats");
    return response.data;
  },

  getSecurityScore: async () => {
    const response = await apiClient.get("/dashboard/security-score");
    return response.data;
  },

  getRecentActivity: async () => {
    const response = await apiClient.get("/dashboard/recent-activity");
    return response.data;
  },
};

export const securityApi = {
  analyzeFraud: async (message: string, message_type: string) => {
    const response = await apiClient.post("/security/fraud-detect", { message, message_type });
    return response.data;
  },

  scanPhishing: async (url: string) => {
    const response = await apiClient.post("/security/phishing-scan", { url });
    return response.data;
  },

  analyzePassword: async (password: string) => {
    const response = await apiClient.post("/security/password-analyze", { password });
    return response.data;
  },

  scanResume: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post("/security/resume-scan", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  scanFile: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post("/security/file-scan", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  getHistory: async (type: string, page = 1) => {
    const response = await apiClient.get(`/security/history?type=${type}&page=${page}`);
    return response.data;
  },
};

export const aiApi = {
  chat: async (message: string, conversation_id?: string) => {
    const response = await apiClient.post("/ai/chat", { message, conversation_id });
    return response.data;
  },

  generateRoadmap: async (career_path: string) => {
    const response = await apiClient.post("/ai/roadmap", { career_path });
    return response.data;
  },

  getRecommendations: async () => {
    const response = await apiClient.get("/ai/recommendations");
    return response.data;
  },
};

export const threatApi = {
  getThreats: async (page = 1, category?: string) => {
    const params = new URLSearchParams({ page: String(page) });
    if (category) params.append("category", category);
    const response = await apiClient.get(`/threats?${params}`);
    return response.data;
  },
};

export const learningApi = {
  getPaths: async () => {
    const response = await apiClient.get("/learning/paths");
    return response.data;
  },

  getQuiz: async (category: string) => {
    const response = await apiClient.get(`/learning/quiz?category=${category}`);
    return response.data;
  },

  submitQuiz: async (quiz_id: string, answers: number[]) => {
    const response = await apiClient.post("/learning/quiz/submit", { quiz_id, answers });
    return response.data;
  },
};
