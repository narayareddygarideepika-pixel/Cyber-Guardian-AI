"use client";

import { getScoreColor, getScoreLevel } from "@/lib/utils";
import { Shield } from "lucide-react";

interface SecurityScoreWidgetProps {
  score: number;
  breakdown?: {
    password_security: number;
    fraud_awareness: number;
    phishing_protection: number;
    resume_privacy: number;
    file_security: number;
    user_activity: number;
  };
}

export function SecurityScoreWidget({ score, breakdown }: SecurityScoreWidgetProps) {
  const color = getScoreColor(score);
  const level = getScoreLevel(score);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const breakdownItems = breakdown
    ? [
        { label: "Password Security", value: breakdown.password_security, max: 20 },
        { label: "Fraud Awareness", value: breakdown.fraud_awareness, max: 20 },
        { label: "Phishing Protection", value: breakdown.phishing_protection, max: 20 },
        { label: "Resume Privacy", value: breakdown.resume_privacy, max: 15 },
        { label: "File Security", value: breakdown.file_security, max: 15 },
        { label: "User Activity", value: breakdown.user_activity, max: 10 },
      ]
    : [];

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-semibold text-text-primary">Security Score</h3>
          <p className="text-xs text-text-muted mt-0.5">Overall protection level</p>
        </div>
        <Shield className="w-5 h-5 text-text-muted" />
      </div>

      <div className="flex items-center gap-8">
        {/* Circular Progress */}
        <div className="relative w-28 h-28 flex-shrink-0">
          <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#334155"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: "stroke-dashoffset 1s ease-in-out" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-text-primary">{score}</span>
            <span className="text-xs text-text-muted">/ 100</span>
          </div>
        </div>

        {/* Score Details */}
        <div className="flex-1 space-y-3">
          <div>
            <span
              className="text-sm font-semibold"
              style={{ color }}
            >
              {level}
            </span>
            <p className="text-xs text-text-muted mt-0.5">
              {score >= 90
                ? "Your security posture is excellent"
                : score >= 70
                ? "Good security, room to improve"
                : score >= 50
                ? "Moderate risk, take action"
                : "High risk, immediate action needed"}
            </p>
          </div>

          {breakdownItems.map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-muted">{item.label}</span>
                <span className="text-text-secondary">
                  {item.value}/{item.max}
                </span>
              </div>
              <div className="h-1.5 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${(item.value / item.max) * 100}%`,
                    backgroundColor: getScoreColor((item.value / item.max) * 100),
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
