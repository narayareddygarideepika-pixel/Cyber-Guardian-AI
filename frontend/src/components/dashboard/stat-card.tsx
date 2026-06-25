import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  variant?: "default" | "success" | "warning" | "danger" | "primary";
}

const variantStyles = {
  default: { icon: "bg-card text-text-muted", border: "" },
  success: { icon: "bg-success/10 text-success", border: "border-success/20" },
  warning: { icon: "bg-warning/10 text-warning", border: "border-warning/20" },
  danger: { icon: "bg-danger/10 text-danger", border: "border-danger/20" },
  primary: { icon: "bg-primary/10 text-primary", border: "border-primary/20" },
};

export function StatCard({ title, value, subtitle, icon: Icon, trend, variant = "default" }: StatCardProps) {
  const styles = variantStyles[variant];

  return (
    <div className={cn("bg-card border border-border rounded-lg p-5", styles.border !== "" && styles.border)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-text-muted font-medium uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-text-primary mt-1">{value}</p>
          {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <span
                className={cn(
                  "text-xs font-medium",
                  trend.value >= 0 ? "text-success" : "text-danger"
                )}
              >
                {trend.value >= 0 ? "+" : ""}{trend.value}%
              </span>
              <span className="text-xs text-text-muted">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", styles.icon)}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
