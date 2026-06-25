"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { securityApi } from "@/lib/api";
import { PhishingAnalysisResult } from "@/types";
import { AlertTriangle, CheckCircle, Globe, Link2, Scan, ShieldCheck, ShieldX, XCircle } from "lucide-react";
import { toast } from "sonner";

const exampleUrls = [
  "https://paypa1-secure-login.com/verify",
  "http://bit.ly/win-prize-now",
  "https://www.google.com",
  "https://amazon.com",
];

export default function PhishingScannerPage() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<PhishingAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleScan = async () => {
    if (!url.trim()) {
      toast.error("Please enter a URL to scan");
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const data = await securityApi.scanPhishing(url);
      setResult(data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Scan failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const CheckItem = ({ label, value, positive }: { label: string; value: string; positive: boolean }) => (
    <div className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
      <div className="flex items-center gap-2">
        {positive ? (
          <CheckCircle className="w-4 h-4 text-success" />
        ) : (
          <XCircle className="w-4 h-4 text-danger" />
        )}
        <span className="text-sm text-text-secondary">{label}</span>
      </div>
      <span className={`text-xs font-medium ${positive ? "text-success" : "text-danger"}`}>{value}</span>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <Header title="Phishing URL Scanner" subtitle="Detect malicious & deceptive URLs in real time" />

      <div className="p-6 space-y-6">
        {/* Scan Input */}
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Link2 className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-text-primary">URL Scanner</h3>
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                placeholder="Enter URL to scan (e.g., https://example.com)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                leftIcon={<Globe className="w-4 h-4" />}
                onKeyDown={(e) => e.key === "Enter" && handleScan()}
              />
            </div>
            <Button onClick={handleScan} isLoading={isLoading} className="flex-shrink-0">
              <Scan className="w-4 h-4" />
              Scan URL
            </Button>
          </div>

          {/* Example URLs */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-xs text-text-muted">Try:</span>
            {exampleUrls.map((exUrl) => (
              <button
                key={exUrl}
                onClick={() => setUrl(exUrl)}
                className="text-xs text-primary hover:underline font-mono"
              >
                {exUrl.length > 35 ? exUrl.slice(0, 35) + "..." : exUrl}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="bg-card border border-border rounded-lg p-10 flex flex-col items-center">
            <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm text-text-muted">Scanning URL for threats...</p>
            <p className="text-xs text-text-muted/60 mt-1">Checking domain reputation, HTTPS, patterns</p>
          </div>
        )}

        {/* Results */}
        {result && !isLoading && (
          <div className="grid grid-cols-3 gap-5 animate-fade-in">
            {/* Verdict */}
            <div className={`col-span-3 rounded-lg border p-5 ${result.is_phishing ? "border-danger/30 bg-danger/5" : "border-success/30 bg-success/5"}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {result.is_phishing ? (
                    <ShieldX className="w-10 h-10 text-danger" />
                  ) : (
                    <ShieldCheck className="w-10 h-10 text-success" />
                  )}
                  <div>
                    <p className="text-lg font-bold text-text-primary">
                      {result.is_phishing ? "⚠️ Phishing URL Detected" : "✅ URL Appears Safe"}
                    </p>
                    <p className="text-sm font-mono text-text-muted mt-0.5 break-all">{result.url}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold" style={{ color: result.risk_score > 60 ? "#EF4444" : "#22C55E" }}>
                    {result.risk_score}
                  </p>
                  <p className="text-xs text-text-muted">Risk Score</p>
                </div>
              </div>
            </div>

            {/* Security Checks */}
            <div className="col-span-1 bg-card border border-border rounded-lg p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-3">Security Checks</h3>
              <CheckItem
                label="HTTPS Protocol"
                value={result.checks.https_valid ? "Secure" : "Insecure"}
                positive={result.checks.https_valid}
              />
              <CheckItem
                label="Domain Reputation"
                value={result.checks.domain_reputation}
                positive={result.checks.domain_reputation === "clean"}
              />
              <CheckItem
                label="Suspicious Patterns"
                value={result.checks.suspicious_patterns.length === 0 ? "None found" : `${result.checks.suspicious_patterns.length} found`}
                positive={result.checks.suspicious_patterns.length === 0}
              />
            </div>

            {/* AI Explanation */}
            <div className="col-span-2 bg-card border border-border rounded-lg p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-3">AI Analysis</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{result.explanation}</p>

              {result.checks.suspicious_patterns.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-medium text-text-primary mb-2">Suspicious Patterns Found:</p>
                  <div className="flex flex-wrap gap-2">
                    {result.checks.suspicious_patterns.map((pattern, i) => (
                      <span key={i} className="text-xs bg-danger/10 text-danger px-2 py-0.5 rounded-full">
                        {pattern}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.recommendations.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-medium text-text-primary">Recommendations:</p>
                  {result.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-text-secondary">{rec}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
