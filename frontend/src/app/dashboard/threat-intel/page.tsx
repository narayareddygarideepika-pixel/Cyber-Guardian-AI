"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThreatItem } from "@/types";
import { formatRelativeTime } from "@/lib/utils";
import { AlertTriangle, Bug, Globe, Lock, Mail, Radar, RefreshCw, Shield } from "lucide-react";

const categories = ["all", "malware", "phishing", "ransomware", "breach", "scam", "vulnerability"];

const mockThreats: ThreatItem[] = [
  {
    id: "1",
    title: "New Banking Trojan 'TrickBot' Variant Detected",
    description: "Security researchers have identified a new variant of the TrickBot banking trojan with enhanced evasion capabilities. The malware targets financial institutions and steals credentials.",
    category: "malware",
    severity: "critical",
    source: "SecurityWeek",
    published_at: new Date(Date.now() - 1800000).toISOString(),
    tags: ["trojan", "banking", "credentials"],
  },
  {
    id: "2",
    title: "Mass Phishing Campaign Targeting Microsoft 365 Users",
    description: "A large-scale phishing campaign is targeting Microsoft 365 users with convincing fake login pages. Over 10,000 organizations have been targeted in the past 48 hours.",
    category: "phishing",
    severity: "high",
    source: "ThreatPost",
    published_at: new Date(Date.now() - 3600000).toISOString(),
    tags: ["microsoft", "office365", "credentials"],
  },
  {
    id: "3",
    title: "LockBit 3.0 Ransomware Hits Manufacturing Sector",
    description: "LockBit ransomware group has launched targeted attacks against manufacturing companies, demanding ransoms of $2-10 million. Multiple facilities have reported operational disruptions.",
    category: "ransomware",
    severity: "critical",
    source: "BleepingComputer",
    published_at: new Date(Date.now() - 7200000).toISOString(),
    tags: ["lockbit", "manufacturing", "ransomware"],
  },
  {
    id: "4",
    title: "Healthcare Provider Suffers Major Data Breach",
    description: "A major healthcare provider disclosed a data breach affecting 3.2 million patients. Exposed data includes medical records, SSNs, and insurance information.",
    category: "breach",
    severity: "critical",
    source: "HIPAAJournal",
    published_at: new Date(Date.now() - 86400000).toISOString(),
    tags: ["healthcare", "pii", "ssn"],
  },
  {
    id: "5",
    title: "Gift Card Scam Targeting Employees via Email",
    description: "Scammers are impersonating executives and requesting employees to purchase gift cards. The scam has resulted in losses exceeding $500,000 across multiple companies.",
    category: "scam",
    severity: "medium",
    source: "FBI IC3",
    published_at: new Date(Date.now() - 172800000).toISOString(),
    tags: ["gift-card", "bec", "social-engineering"],
  },
  {
    id: "6",
    title: "Critical Zero-Day in Windows Print Spooler",
    description: "Microsoft has released an emergency patch for a critical zero-day vulnerability in the Windows Print Spooler service that allows attackers to gain SYSTEM privileges.",
    category: "vulnerability",
    severity: "critical",
    source: "Microsoft MSRC",
    published_at: new Date(Date.now() - 259200000).toISOString(),
    tags: ["windows", "zero-day", "privilege-escalation"],
  },
];

const categoryIcons: Record<string, any> = {
  malware: Bug,
  phishing: Mail,
  ransomware: Lock,
  breach: Globe,
  scam: AlertTriangle,
  vulnerability: Shield,
};

const severityVariants: Record<string, "danger" | "warning" | "default" | "orange"> = {
  critical: "danger",
  high: "orange",
  medium: "warning",
  low: "default",
};

export default function ThreatIntelPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [threats] = useState<ThreatItem[]>(mockThreats);

  const filteredThreats = threats.filter(
    (t) => activeCategory === "all" || t.category === activeCategory
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <div className="animate-fade-in">
      <Header title="Threat Intelligence Center" subtitle="Real-time cybersecurity threat monitoring and alerts" />

      <div className="p-6 space-y-5">
        {/* Stats Bar */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Active Threats", value: "6", color: "text-danger" },
            { label: "Critical", value: "4", color: "text-danger" },
            { label: "High", value: "1", color: "text-warning" },
            { label: "This Week", value: "23", color: "text-primary" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card border border-border rounded-lg px-5 py-4">
              <p className="text-xs text-text-muted">{stat.label}</p>
              <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors capitalize ${
                  activeCategory === cat
                    ? "bg-primary text-white"
                    : "bg-card border border-border text-text-muted hover:text-text-primary"
                }`}
              >
                {cat === "all" ? "All Threats" : cat}
              </button>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Live Indicator */}
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
          <p className="text-xs text-text-muted">
            Live feed · {filteredThreats.length} threats shown · Last updated just now
          </p>
        </div>

        {/* Threat Cards */}
        <div className="space-y-3">
          {filteredThreats.map((threat) => {
            const Icon = categoryIcons[threat.category] || Shield;
            return (
              <div
                key={threat.id}
                className="bg-card border border-border rounded-lg p-5 hover:border-border/80 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    threat.severity === "critical"
                      ? "bg-danger/10"
                      : threat.severity === "high"
                      ? "bg-orange-500/10"
                      : "bg-warning/10"
                  }`}>
                    <Icon className={`w-4 h-4 ${
                      threat.severity === "critical" ? "text-danger" : threat.severity === "high" ? "text-orange-400" : "text-warning"
                    }`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <p className="text-sm font-semibold text-text-primary">{threat.title}</p>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant={severityVariants[threat.severity] || "default"}>
                          {threat.severity.toUpperCase()}
                        </Badge>
                        <Badge variant="secondary" className="capitalize">
                          {threat.category}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-sm text-text-muted leading-relaxed">{threat.description}</p>

                    <div className="flex items-center gap-4 mt-3">
                      <span className="text-xs text-text-muted">📰 {threat.source}</span>
                      <span className="text-xs text-text-muted">🕐 {formatRelativeTime(threat.published_at)}</span>
                      <div className="flex items-center gap-1.5 ml-auto">
                        {threat.tags.map((tag) => (
                          <span key={tag} className="text-xs bg-background border border-border px-2 py-0.5 rounded-full text-text-muted">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
