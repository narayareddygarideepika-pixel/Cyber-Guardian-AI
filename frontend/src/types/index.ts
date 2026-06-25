// Auth Types
export interface User {
  id: string;
  email: string;
  full_name: string;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  security_score?: number;
  avatar_url?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
}

// Security Score
export interface SecurityScore {
  total: number;
  password_security: number;
  fraud_awareness: number;
  phishing_protection: number;
  resume_privacy: number;
  file_security: number;
  user_activity: number;
  level: "Excellent" | "Good" | "Moderate" | "High Risk";
  last_updated: string;
}

// Fraud Detection
export interface FraudAnalysisResult {
  id: string;
  message: string;
  risk_score: number;
  risk_level: "low" | "medium" | "high" | "critical";
  is_fraud: boolean;
  fraud_indicators: string[];
  explanation: string;
  recommendations: string[];
  created_at: string;
}

// Phishing Scanner
export interface PhishingAnalysisResult {
  id: string;
  url: string;
  is_phishing: boolean;
  risk_score: number;
  risk_level: "low" | "medium" | "high" | "critical";
  checks: {
    https_valid: boolean;
    domain_reputation: string;
    suspicious_patterns: string[];
    redirect_chain: string[];
  };
  explanation: string;
  recommendations: string[];
  created_at: string;
}

// Password Analysis
export interface PasswordAnalysisResult {
  strength: "very_weak" | "weak" | "moderate" | "strong" | "very_strong";
  score: number;
  entropy: number;
  crack_time: string;
  issues: string[];
  suggestions: string[];
  has_uppercase: boolean;
  has_lowercase: boolean;
  has_numbers: boolean;
  has_special: boolean;
  length: number;
  is_common: boolean;
}

// Resume Analysis
export interface ResumeAnalysisResult {
  id: string;
  filename: string;
  privacy_score: number;
  risk_level: "low" | "medium" | "high" | "critical";
  detected_items: {
    phones: string[];
    emails: string[];
    addresses: string[];
    government_ids: string[];
    sensitive_info: string[];
  };
  recommendations: string[];
  created_at: string;
}

// File Scanner
export interface FileScanResult {
  id: string;
  filename: string;
  file_type: string;
  risk_score: number;
  risk_level: "low" | "medium" | "high" | "critical";
  suspicious_links: string[];
  sensitive_info: string[];
  security_risks: string[];
  recommendations: string[];
  created_at: string;
}

// Threat Intelligence
export interface ThreatItem {
  id: string;
  title: string;
  description: string;
  category: "malware" | "phishing" | "ransomware" | "breach" | "scam" | "vulnerability";
  severity: "low" | "medium" | "high" | "critical";
  source: string;
  published_at: string;
  tags: string[];
}

// Dashboard Stats
export interface DashboardStats {
  total_scans: number;
  fraud_detected: number;
  phishing_blocked: number;
  files_scanned: number;
  security_score: SecurityScore;
  recent_threats: ThreatItem[];
  activity_trend: { date: string; scans: number }[];
}

// AI Coach
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

// Roadmap
export interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  duration: string;
  level: "beginner" | "intermediate" | "advanced";
  resources: string[];
  certifications: string[];
  completed?: boolean;
}

export interface Roadmap {
  career_path: string;
  total_duration: string;
  phases: {
    phase: number;
    title: string;
    items: RoadmapItem[];
  }[];
}

// Learning Hub
export interface LearningPath {
  id: string;
  title: string;
  description: string;
  level: "beginner" | "intermediate" | "advanced";
  duration: string;
  topics: string[];
  progress?: number;
}

export interface Quiz {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  category: string;
}

// API Response wrapper
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}
