"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { securityApi } from "@/lib/api";
import { PasswordAnalysisResult } from "@/types";
import { CheckCircle, Eye, EyeOff, KeyRound, Lock, Scan, XCircle } from "lucide-react";
import { toast } from "sonner";
import { getScoreColor } from "@/lib/utils";

const strengthColors: Record<string, string> = {
  very_weak: "#EF4444",
  weak: "#F59E0B",
  moderate: "#60A5FA",
  strong: "#22C55E",
  very_strong: "#10B981",
};

const strengthLabels: Record<string, string> = {
  very_weak: "Very Weak",
  weak: "Weak",
  moderate: "Moderate",
  strong: "Strong",
  very_strong: "Very Strong",
};

const strengthScores: Record<string, number> = {
  very_weak: 10,
  weak: 30,
  moderate: 55,
  strong: 80,
  very_strong: 100,
};

export default function PasswordAnalyzerPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [result, setResult] = useState<PasswordAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!password.trim()) {
      toast.error("Please enter a password to analyze");
      return;
    }
    setIsLoading(true);
    try {
      const data = await securityApi.analyzePassword(password);
      setResult(data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Analysis failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const Check = ({ label, ok }: { label: string; ok: boolean }) => (
    <div className="flex items-center gap-2">
      {ok ? (
        <CheckCircle className="w-3.5 h-3.5 text-success flex-shrink-0" />
      ) : (
        <XCircle className="w-3.5 h-3.5 text-danger flex-shrink-0" />
      )}
      <span className={`text-sm ${ok ? "text-text-secondary" : "text-text-muted"}`}>{label}</span>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <Header title="Password Security Analyzer" subtitle="Test your password strength and get improvement suggestions" />

      <div className="p-6 grid grid-cols-5 gap-6">
        {/* Input */}
        <div className="col-span-2 space-y-5">
          <div className="bg-card border border-border rounded-lg p-5 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-text-primary">Password Input</h3>
            </div>

            <div className="p-3 bg-warning/5 border border-warning/20 rounded-md">
              <p className="text-xs text-warning">
                🔒 Your password is analyzed locally and never stored or transmitted in plain text.
              </p>
            </div>

            <Input
              label="Enter Password"
              type={showPassword ? "text" : "password"}
              placeholder="Type your password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-text-muted hover:text-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            />

            <Button onClick={handleAnalyze} isLoading={isLoading} className="w-full">
              <Scan className="w-4 h-4" />
              Analyze Password
            </Button>
          </div>

          {/* Password Criteria */}
          <div className="bg-card border border-border rounded-lg p-5">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Strong Password Criteria</h3>
            <div className="space-y-2">
              {[
                { label: "At least 12 characters", ok: password.length >= 12 },
                { label: "Uppercase letters (A-Z)", ok: /[A-Z]/.test(password) },
                { label: "Lowercase letters (a-z)", ok: /[a-z]/.test(password) },
                { label: "Numbers (0-9)", ok: /[0-9]/.test(password) },
                { label: "Special characters (!@#$...)", ok: /[^A-Za-z0-9]/.test(password) },
              ].map((check, i) => (
                <Check key={i} {...check} />
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="col-span-3">
          {!result && !isLoading && (
            <div className="bg-card border border-border rounded-lg h-full flex flex-col items-center justify-center py-16 text-center">
              <KeyRound className="w-12 h-12 text-text-muted mb-4" />
              <p className="text-sm font-medium text-text-primary">No analysis yet</p>
              <p className="text-xs text-text-muted mt-1">Enter a password and click Analyze</p>
            </div>
          )}

          {isLoading && (
            <div className="bg-card border border-border rounded-lg h-full flex items-center justify-center py-16">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm text-text-muted">Analyzing password security...</p>
              </div>
            </div>
          )}

          {result && !isLoading && (
            <div className="space-y-4 animate-fade-in">
              {/* Strength Card */}
              <div className="bg-card border border-border rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-text-primary">Password Strength</h3>
                  <span
                    className="text-sm font-bold"
                    style={{ color: strengthColors[result.strength] }}
                  >
                    {strengthLabels[result.strength]}
                  </span>
                </div>
                <Progress
                  value={strengthScores[result.strength]}
                  color={strengthColors[result.strength]}
                  className="h-3"
                />
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-danger">Very Weak</span>
                  <span className="text-xs text-success">Very Strong</span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Score", value: `${result.score}/100`, color: getScoreColor(result.score) },
                  { label: "Length", value: `${result.length} chars`, color: result.length >= 12 ? "#22C55E" : "#F59E0B" },
                  { label: "Entropy", value: `${result.entropy} bits`, color: result.entropy > 50 ? "#22C55E" : "#F59E0B" },
                ].map((stat, i) => (
                  <div key={i} className="bg-card border border-border rounded-lg p-3 text-center">
                    <p className="text-xs text-text-muted">{stat.label}</p>
                    <p className="text-lg font-bold mt-1" style={{ color: stat.color }}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Character Checks */}
              <div className="bg-card border border-border rounded-lg p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-3">Character Analysis</h3>
                <div className="grid grid-cols-2 gap-2">
                  <Check label="Uppercase letters" ok={result.has_uppercase} />
                  <Check label="Lowercase letters" ok={result.has_lowercase} />
                  <Check label="Numbers" ok={result.has_numbers} />
                  <Check label="Special characters" ok={result.has_special} />
                  <Check label="Length ≥ 12" ok={result.length >= 12} />
                  <Check label="Not a common password" ok={!result.is_common} />
                </div>
              </div>

              {/* Crack Time */}
              <div className="bg-card border border-border rounded-lg p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-2">Estimated Crack Time</h3>
                <p className="text-xl font-bold text-primary">{result.crack_time}</p>
                <p className="text-xs text-text-muted mt-1">Using modern hardware brute force attack</p>
              </div>

              {/* Issues */}
              {result.issues.length > 0 && (
                <div className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-sm font-semibold text-text-primary mb-3">Issues Found</h3>
                  <div className="space-y-2">
                    {result.issues.map((issue, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <XCircle className="w-3.5 h-3.5 text-danger mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-text-secondary">{issue}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {result.suggestions.length > 0 && (
                <div className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-sm font-semibold text-text-primary mb-3">Improvement Suggestions</h3>
                  <div className="space-y-2">
                    {result.suggestions.map((sug, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-text-secondary">{sug}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
