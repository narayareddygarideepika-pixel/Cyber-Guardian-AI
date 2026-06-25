"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { securityApi } from "@/lib/api";
import { FraudAnalysisResult } from "@/types";
import { AlertTriangle, CheckCircle, MessageSquare, Scan, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { getRiskBadgeClass } from "@/lib/utils";

const messageTypeOptions = [
  { value: "sms", label: "SMS Message" },
  { value: "whatsapp", label: "WhatsApp Message" },
  { value: "email", label: "Email Content" },
];

const exampleMessages = [
  {
    label: "Suspicious SMS",
    content: "URGENT: Your bank account has been compromised. Click here immediately to verify your identity: http://bit.ly/secure-bank-verify. Failure to act in 24 hours will result in account suspension.",
  },
  {
    label: "WhatsApp Scam",
    content: "Hi! I'm from WhatsApp support. Your account will be deleted unless you send us 6-digit verification code. Please share it now to keep your account active.",
  },
  {
    label: "Legitimate Message",
    content: "Your order #12345 has been shipped and will arrive by Friday. Track your package at our official website. Reply STOP to unsubscribe.",
  },
];

export default function FraudDetectorPage() {
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("sms");
  const [result, setResult] = useState<FraudAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!message.trim()) {
      toast.error("Please enter a message to analyze");
      return;
    }
    setIsLoading(true);
    try {
      const data = await securityApi.analyzeFraud(message, messageType);
      setResult(data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Analysis failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskVariant = (level: string): "danger" | "warning" | "success" | "default" | "orange" => {
    switch (level) {
      case "critical": return "danger";
      case "high": return "orange";
      case "medium": return "warning";
      case "low": return "success";
      default: return "default";
    }
  };

  return (
    <div className="animate-fade-in">
      <Header title="Fraud Message Detector" subtitle="Detect scams, social engineering & suspicious messages" />

      <div className="p-6 grid grid-cols-5 gap-6">
        {/* Input Panel */}
        <div className="col-span-2 space-y-5">
          <div className="bg-card border border-border rounded-lg p-5 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-text-primary">Message Input</h3>
            </div>

            <Select
              label="Message Type"
              options={messageTypeOptions}
              value={messageType}
              onChange={(e) => setMessageType(e.target.value)}
            />

            <Textarea
              label="Paste Message"
              placeholder="Paste the suspicious message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[180px] resize-none"
            />

            <Button onClick={handleAnalyze} isLoading={isLoading} className="w-full">
              <Scan className="w-4 h-4" />
              Analyze Message
            </Button>
          </div>

          {/* Examples */}
          <div className="bg-card border border-border rounded-lg p-5">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Try Examples</h3>
            <div className="space-y-2">
              {exampleMessages.map((ex) => (
                <button
                  key={ex.label}
                  onClick={() => setMessage(ex.content)}
                  className="w-full text-left p-3 rounded-md bg-background border border-border hover:border-primary/40 transition-colors"
                >
                  <p className="text-xs font-medium text-text-primary">{ex.label}</p>
                  <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{ex.content}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="col-span-3">
          {!result && !isLoading && (
            <div className="bg-card border border-border rounded-lg h-full flex flex-col items-center justify-center py-16 text-center">
              <ShieldAlert className="w-12 h-12 text-text-muted mb-4" />
              <p className="text-sm font-medium text-text-primary">No analysis yet</p>
              <p className="text-xs text-text-muted mt-1">Paste a message and click Analyze</p>
            </div>
          )}

          {isLoading && (
            <div className="bg-card border border-border rounded-lg h-full flex flex-col items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-sm text-text-muted">Analyzing message with AI...</p>
            </div>
          )}

          {result && !isLoading && (
            <div className="space-y-4 animate-fade-in">
              {/* Verdict Card */}
              <div className={`rounded-lg border p-5 ${result.is_fraud ? "border-danger/30 bg-danger/5" : "border-success/30 bg-success/5"}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {result.is_fraud ? (
                      <div className="w-10 h-10 bg-danger/20 rounded-full flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-danger" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-success/20 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-success" />
                      </div>
                    )}
                    <div>
                      <p className="text-base font-bold text-text-primary">
                        {result.is_fraud ? "⚠️ Fraud Detected" : "✅ Message Appears Safe"}
                      </p>
                      <p className="text-xs text-text-secondary mt-0.5">
                        Risk Score: {result.risk_score}/100
                      </p>
                    </div>
                  </div>
                  <span className={getRiskBadgeClass(result.risk_level)}>
                    {result.risk_level.toUpperCase()}
                  </span>
                </div>

                {/* Risk meter */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-text-muted mb-1">
                    <span>Risk Level</span>
                    <span>{result.risk_score}%</span>
                  </div>
                  <div className="h-2 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${result.risk_score}%`,
                        backgroundColor: result.risk_score > 70 ? "#EF4444" : result.risk_score > 40 ? "#F59E0B" : "#22C55E",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* AI Explanation */}
              <div className="bg-card border border-border rounded-lg p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-3">AI Analysis</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{result.explanation}</p>
              </div>

              {/* Fraud Indicators */}
              {result.fraud_indicators.length > 0 && (
                <div className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-sm font-semibold text-text-primary mb-3">
                    Fraud Indicators ({result.fraud_indicators.length})
                  </h3>
                  <div className="space-y-2">
                    {result.fraud_indicators.map((indicator, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-warning mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-text-secondary">{indicator}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              <div className="bg-card border border-border rounded-lg p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-3">Recommendations</h3>
                <div className="space-y-2">
                  {result.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-text-secondary">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
