"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Shield,
  LayoutDashboard,
  MessageSquareWarning,
  Link2,
  KeyRound,
  FileText,
  FileScan,
  Bot,
  Map,
  Radar,
  BookOpen,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bell,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { authApi } from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Command Center", icon: LayoutDashboard },
  { href: "/dashboard/fraud-detector", label: "Fraud Detector", icon: MessageSquareWarning },
  { href: "/dashboard/phishing-scanner", label: "Phishing Scanner", icon: Link2 },
  { href: "/dashboard/password-analyzer", label: "Password Analyzer", icon: KeyRound },
  { href: "/dashboard/resume-checker", label: "Resume Checker", icon: FileText },
  { href: "/dashboard/file-scanner", label: "File Scanner", icon: FileScan },
  { href: "/dashboard/ai-coach", label: "AI Security Coach", icon: Bot },
  { href: "/dashboard/roadmap", label: "Cyber Roadmap", icon: Map },
  { href: "/dashboard/threat-intel", label: "Threat Intelligence", icon: Radar },
  { href: "/dashboard/learning-hub", label: "Learning Hub", icon: BookOpen },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      logout();
      router.push("/auth/login");
      toast.success("Logged out successfully");
    }
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-border transition-all duration-300 sticky top-0",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Shield className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div>
              <p className="text-sm font-bold text-text-primary leading-tight">Cyber Guardian</p>
              <p className="text-xs text-text-muted">AI Security Center</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors duration-150 group",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-text-secondary hover:text-text-primary hover:bg-card"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn("w-4 h-4 flex-shrink-0", isActive ? "text-primary" : "text-text-muted group-hover:text-text-primary")} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-border p-2 space-y-0.5 flex-shrink-0">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-text-secondary hover:text-text-primary hover:bg-card transition-colors"
        >
          <Settings className="w-4 h-4 flex-shrink-0 text-text-muted" />
          {!collapsed && <span>Settings</span>}
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-text-secondary hover:text-danger hover:bg-danger/5 transition-colors"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        {/* User */}
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-2 mt-2 border-t border-border pt-3">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <User className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-text-primary truncate">{user.full_name}</p>
              <p className="text-xs text-text-muted truncate">{user.email}</p>
            </div>
          </div>
        )}
      </div>

      {/* Collapse Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-card border border-border rounded-full flex items-center justify-center hover:bg-border transition-colors z-10"
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3 text-text-muted" />
        ) : (
          <ChevronLeft className="w-3 h-3 text-text-muted" />
        )}
      </button>
    </aside>
  );
}
