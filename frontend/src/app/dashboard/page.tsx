"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/header";
import { SecurityScoreWidget } from "@/components/dashboard/security-score-widget";
import { StatCard } from "@/components/dashboard/stat-card";
import { ThreatFeed } from "@/components/dashboard/threat-feed";
import { Activity, AlertTriangle, FileSearch, Link2, MessageSquare, Shield, TrendingUp, Zap } from "lucide-react";
import { dashboardApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Link from "next/link";

const mockStats = {
  total_scans: 247,
  fraud_detected: 12,
  phishing_blocked: 8,
  files_scanned: 34,
  security_score: {
    total: 72,
    password_security: 16,
    fraud_awareness: 14,
    phishing_protection: 16,
    resume_privacy: 11,
    file_security: 10,
    user_activity: 5,
    level: "Good" as const,
    last_updated: new Date().toISOString(),
  },
  recent_threats: [
    {
      id: "1",
      title: "New Phishing Campaign Targeting Banking Users",
      description: "Sophisticated phishing emails mimicking major banks detected in the wild.",
      category: "phishing" as const,
      severity: "high" as const,
      source: "ThreatFeed",
      published_at: new Date(Date.now() - 3600000).toISOString(),
      tags: ["phishing", "banking"],
    },
    {
      id: "2",
      title: "Ransomware Variant Spreading via PDF Attachments",
      description: "A new ransomware strain is being distributed through malicious PDF files.",
      category: "ransomware" as const,
      severity: "critical" as const,
      source: "CyberAlert",
      published_at: new Date(Date.now() - 7200000).toISOString(),
      tags: ["ransomware", "pdf"],
    },
    {
      id: "3",
      title: "WhatsApp Scam Targeting Gift Card Recipients",
      description: "Scammers impersonating executives requesting gift card purchases.",
      category: "scam" as const,
      severity: "medium" as const,
      source: "ScamWatch",
      published_at: new Date(Date.now() - 14400000).toISOString(),
      tags: ["scam", "social-engineering"],
    },
    {
      id: "4",
      title: "Major Data Breach Exposes 50M User Records",
      description: "A popular social platform suffered a significant data breach.",
      category: "breach" as const,
      severity: "critical" as const,
      source: "DataBreachReport",
      published_at: new Date(Date.now() - 86400000).toISOString(),
      tags: ["breach", "data-leak"],
    },
  ],
  activity_trend: [
    { date: "Mon", scans: 12 },
    { date: "Tue", scans: 19 },
    { date: "Wed", scans: 8 },
    { date: "Thu", scans: 27 },
    { date: "Fri", scans: 15 },
    { date: "Sat", scans: 22 },
    { date: "Sun", scans: 31 },
  ],
};

const quickActions = [
  { href: "/dashboard/fraud-detector", label: "Check Fraud Message", icon: MessageSquare, color: "text-warning" },
  { href: "/dashboard/phishing-scanner", label: "Scan URL", icon: Link2, color: "text-danger" },
  { href: "/dashboard/password-analyzer", label: "Test Password", icon: Shield, color: "text-primary" },
  { href: "/dashboard/ai-coach", label: "Ask AI Coach", icon: Zap, color: "text-success" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg px-3 py-2">
        <p className="text-xs text-text-muted">{label}</p>
        <p className="text-sm font-semibold text-primary">{payload[0].value} scans</p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(mockStats);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Try to fetch real stats, fallback to mock
    dashboardApi.getStats()
      .then(setStats)
      .catch(() => setStats(mockStats));
  }, []);

  return (
    <div className="animate-fade-in">
      <Header
        title="Command Center"
        subtitle={`Welcome back, ${user?.full_name?.split(" ")[0] || "Guardian"}`}
      />

      <div className="p-6 space-y-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="bg-card border border-border rounded-lg p-4 hover:border-primary/30 transition-all group"
              >
                <Icon className={`w-5 h-5 ${action.color} mb-2`} />
                <p className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors">
                  {action.label}
                </p>
              </Link>
            );
          })}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-4">
          <StatCard
            title="Total Scans"
            value={stats.total_scans}
            subtitle="All time"
            icon={FileSearch}
            trend={{ value: 12, label: "vs last week" }}
            variant="primary"
          />
          <StatCard
            title="Fraud Detected"
            value={stats.fraud_detected}
            subtitle="Messages analyzed"
            icon={AlertTriangle}
            variant="warning"
          />
          <StatCard
            title="Phishing Blocked"
            value={stats.phishing_blocked}
            subtitle="URLs scanned"
            icon={Shield}
            variant="danger"
          />
          <StatCard
            title="Files Scanned"
            value={stats.files_scanned}
            subtitle="Documents checked"
            icon={Activity}
            variant="success"
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-3 gap-6">
          {/* Security Score - takes 1 column */}
          <SecurityScoreWidget
            score={stats.security_score.total}
            breakdown={stats.security_score}
          />

          {/* Activity Chart - takes 2 columns */}
          <div className="col-span-2 bg-card border border-border rounded-lg p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-semibold text-text-primary">Scan Activity</h3>
                <p className="text-xs text-text-muted mt-0.5">Scans performed this week</p>
              </div>
              <TrendingUp className="w-4 h-4 text-text-muted" />
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={stats.activity_trend}>
                <defs>
                  <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  width={25}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="scans"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#scanGradient)"
                  dot={{ fill: "#3B82F6", strokeWidth: 0, r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Threat Feed */}
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <ThreatFeed threats={stats.recent_threats} />
          </div>

          {/* Recommendations */}
          <div className="bg-card border border-border rounded-lg">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="text-sm font-semibold text-text-primary">AI Recommendations</h3>
              <p className="text-xs text-text-muted mt-0.5">Actions to improve your score</p>
            </div>
            <div className="p-4 space-y-3">
              {[
                { text: "Enable 2FA on all critical accounts", priority: "High", color: "text-danger" },
                { text: "Update passwords older than 90 days", priority: "Medium", color: "text-warning" },
                { text: "Scan your resume for PII exposure", priority: "Medium", color: "text-warning" },
                { text: "Complete Phishing Awareness module", priority: "Low", color: "text-success" },
                { text: "Review recent login activity", priority: "Low", color: "text-success" },
              ].map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-background rounded-md border border-border/50">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${rec.color.replace("text-", "bg-")}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-text-primary">{rec.text}</p>
                    <p className={`text-xs font-medium mt-0.5 ${rec.color}`}>{rec.priority} Priority</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
