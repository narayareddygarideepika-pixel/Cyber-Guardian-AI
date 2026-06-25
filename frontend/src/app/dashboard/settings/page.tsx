"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth";
import { User, Lock, Bell, Save } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("profile");
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [email] = useState(user?.email || "");
  const [notifications, setNotifications] = useState({
    threats: true,
    score: true,
    scans: false,
    learning: false,
  });

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
  ];

  return (
    <div className="animate-fade-in">
      <Header title="Settings" subtitle="Manage your account and preferences" />
      <div className="p-6 max-w-3xl">
        <div className="flex gap-1 bg-card border border-border rounded-lg p-1 w-fit mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.id ? "bg-primary text-white" : "text-text-muted hover:text-text-primary"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "profile" && (
          <div className="bg-card border border-border rounded-lg p-6 space-y-5">
            <h3 className="text-sm font-semibold text-text-primary">Profile Information</h3>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary">
                {fullName.charAt(0).toUpperCase() || "U"}
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">{fullName}</p>
                <p className="text-xs text-text-muted">{email}</p>
              </div>
            </div>
            <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <Input label="Email" value={email} disabled helperText="Email cannot be changed after registration" />
            <Button onClick={() => toast.success("Profile updated successfully")} className="gap-2">
              <Save className="w-4 h-4" /> Save Changes
            </Button>
          </div>
        )}

        {activeTab === "security" && (
          <div className="bg-card border border-border rounded-lg p-6 space-y-5">
            <h3 className="text-sm font-semibold text-text-primary">Change Password</h3>
            <Input label="Current Password" type="password" placeholder="Enter current password" />
            <Input label="New Password" type="password" placeholder="Enter new password" helperText="Min 8 characters with uppercase, number and special character" />
            <Input label="Confirm New Password" type="password" placeholder="Confirm new password" />
            <Button onClick={() => toast.success("Password updated successfully")} className="gap-2">
              <Lock className="w-4 h-4" /> Update Password
            </Button>
            <div className="border-t border-border pt-5">
              <h4 className="text-sm font-semibold text-text-primary mb-2">Two-Factor Authentication</h4>
              <p className="text-sm text-text-muted mb-4">Add an extra layer of security to your account using an authenticator app.</p>
              <Button variant="outline" onClick={() => toast.info("2FA setup will be available soon")}>Enable 2FA</Button>
            </div>
            <div className="border-t border-border pt-5">
              <h4 className="text-sm font-semibold text-text-primary mb-2">Active Sessions</h4>
              <div className="p-3 bg-background border border-border rounded-md flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-primary">Current session</p>
                  <p className="text-xs text-text-muted mt-0.5">Browser · Just now</p>
                </div>
                <span className="text-xs text-success font-medium">Active</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="bg-card border border-border rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-semibold text-text-primary">Notification Preferences</h3>
            {[
              { key: "threats" as const, label: "Threat Alerts", desc: "Get notified about new cybersecurity threats and advisories" },
              { key: "score" as const, label: "Security Score Updates", desc: "Weekly security score report and improvement tips" },
              { key: "scans" as const, label: "Scan Completions", desc: "Notify when file, URL or resume scans complete" },
              { key: "learning" as const, label: "Learning Reminders", desc: "Daily reminders to continue your cybersecurity learning" },
            ].map((item) => (
              <div key={item.key} className="flex items-start justify-between py-3 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium text-text-primary">{item.label}</p>
                  <p className="text-xs text-text-muted mt-0.5">{item.desc}</p>
                </div>
                <button
                  onClick={() => setNotifications((n) => ({ ...n, [item.key]: !n[item.key] }))}
                  className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ml-4 ${notifications[item.key] ? "bg-primary" : "bg-border"}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${notifications[item.key] ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>
            ))}
            <Button onClick={() => toast.success("Notification preferences saved")} className="gap-2 mt-2">
              <Save className="w-4 h-4" /> Save Preferences
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
