import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/utils";
import { AlertTriangle, Bug, Globe, Lock, Mail, Shield } from "lucide-react";
import { ThreatItem } from "@/types";

const categoryIcons = {
  malware: Bug,
  phishing: Mail,
  ransomware: Lock,
  breach: Globe,
  scam: AlertTriangle,
  vulnerability: Shield,
};

const categoryVariants: Record<string, "danger" | "warning" | "default" | "orange"> = {
  malware: "danger",
  phishing: "warning",
  ransomware: "danger",
  breach: "orange",
  scam: "warning",
  vulnerability: "default",
};

interface ThreatFeedProps {
  threats: ThreatItem[];
}

export function ThreatFeed({ threats }: ThreatFeedProps) {
  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Live Threat Feed</h3>
          <p className="text-xs text-text-muted mt-0.5">Real-time cybersecurity threats</p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-success">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          Live
        </span>
      </div>

      <div className="divide-y divide-border">
        {threats.length === 0 ? (
          <div className="py-8 text-center text-text-muted text-sm">
            No active threats detected
          </div>
        ) : (
          threats.map((threat) => {
            const Icon = categoryIcons[threat.category] || Shield;
            const variant = categoryVariants[threat.category] || "default";

            return (
              <div key={threat.id} className="px-5 py-3 hover:bg-background/50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-md bg-card border border-border flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5 text-text-muted" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-medium text-text-primary truncate">{threat.title}</p>
                      <Badge variant={variant} className="flex-shrink-0">
                        {threat.severity}
                      </Badge>
                    </div>
                    <p className="text-xs text-text-muted line-clamp-1">{threat.description}</p>
                    <p className="text-xs text-text-muted/60 mt-1">
                      {threat.source} · {formatRelativeTime(threat.published_at)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
