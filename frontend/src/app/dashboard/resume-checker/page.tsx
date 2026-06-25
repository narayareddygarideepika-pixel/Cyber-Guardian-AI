"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { securityApi } from "@/lib/api";
import { ResumeAnalysisResult } from "@/types";
import { CheckCircle, FileText, AlertTriangle, Upload, XCircle, Eye, Phone, Mail, MapPin, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { getScoreColor } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export default function ResumeCheckerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const f = acceptedFiles[0];
    if (f) {
      setFile(f);
      setResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleScan = async () => {
    if (!file) {
      toast.error("Please upload a resume file first");
      return;
    }
    setIsLoading(true);
    try {
      const data = await securityApi.scanResume(file);
      setResult(data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Scan failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const PIIItem = ({
    icon: Icon,
    label,
    items,
    color,
  }: {
    icon: any;
    label: string;
    items: string[];
    color: string;
  }) => (
    <div className="p-4 bg-background rounded-md border border-border">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-sm font-medium text-text-primary">{label}</span>
        <span className={`ml-auto text-xs font-medium px-1.5 py-0.5 rounded ${items.length > 0 ? "bg-danger/10 text-danger" : "bg-success/10 text-success"}`}>
          {items.length > 0 ? `${items.length} found` : "None"}
        </span>
      </div>
      {items.length > 0 && (
        <div className="space-y-1 mt-2">
          {items.map((item, i) => (
            <p key={i} className="text-xs font-mono text-text-secondary bg-card px-2 py-1 rounded">
              {item}
            </p>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="animate-fade-in">
      <Header title="Resume Privacy Checker" subtitle="Detect PII and sensitive data exposure in your resume" />

      <div className="p-6 grid grid-cols-5 gap-6">
        {/* Upload Panel */}
        <div className="col-span-2 space-y-4">
          <div className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-text-primary">Upload Resume</h3>
            </div>

            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-card/50"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="w-8 h-8 text-text-muted mx-auto mb-3" />
              <p className="text-sm text-text-primary font-medium">
                {isDragActive ? "Drop your resume here" : "Drag & drop your resume"}
              </p>
              <p className="text-xs text-text-muted mt-1">PDF or DOCX, up to 10MB</p>
              <button className="mt-3 text-xs text-primary hover:underline">Browse files</button>
            </div>

            {file && (
              <div className="mt-4 flex items-center gap-3 p-3 bg-background rounded-md border border-border">
                <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary truncate">{file.name}</p>
                  <p className="text-xs text-text-muted">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button onClick={() => { setFile(null); setResult(null); }}>
                  <XCircle className="w-4 h-4 text-text-muted hover:text-danger transition-colors" />
                </button>
              </div>
            )}

            <Button
              onClick={handleScan}
              isLoading={isLoading}
              disabled={!file}
              className="w-full mt-4"
            >
              <Eye className="w-4 h-4" />
              Analyze Privacy
            </Button>
          </div>

          {/* Info */}
          <div className="bg-card border border-border rounded-lg p-5">
            <h3 className="text-sm font-semibold text-text-primary mb-3">What We Detect</h3>
            <div className="space-y-2">
              {[
                { icon: Phone, label: "Phone numbers", color: "text-warning" },
                { icon: Mail, label: "Email addresses", color: "text-primary" },
                { icon: MapPin, label: "Home addresses", color: "text-danger" },
                { icon: CreditCard, label: "Government IDs", color: "text-danger" },
                { icon: AlertTriangle, label: "Sensitive information", color: "text-warning" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                  <span className="text-sm text-text-secondary">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="col-span-3">
          {!result && !isLoading && (
            <div className="bg-card border border-border rounded-lg h-full flex flex-col items-center justify-center py-16 text-center">
              <Eye className="w-12 h-12 text-text-muted mb-4" />
              <p className="text-sm font-medium text-text-primary">No scan results yet</p>
              <p className="text-xs text-text-muted mt-1">Upload a resume and click Analyze Privacy</p>
            </div>
          )}

          {isLoading && (
            <div className="bg-card border border-border rounded-lg h-full flex items-center justify-center py-16">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm text-text-muted">Scanning resume for PII...</p>
              </div>
            </div>
          )}

          {result && !isLoading && (
            <div className="space-y-4 animate-fade-in">
              {/* Privacy Score */}
              <div className="bg-card border border-border rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-text-primary">Privacy Score</h3>
                  <span
                    className="text-lg font-bold"
                    style={{ color: getScoreColor(result.privacy_score) }}
                  >
                    {result.privacy_score}/100
                  </span>
                </div>
                <Progress
                  value={result.privacy_score}
                  color={getScoreColor(result.privacy_score)}
                  className="h-3"
                />
                <p className="text-xs text-text-muted mt-2">
                  {result.privacy_score >= 80
                    ? "Your resume has good privacy hygiene"
                    : result.privacy_score >= 60
                    ? "Moderate privacy risk – consider redacting some information"
                    : "High privacy risk – multiple sensitive items detected"}
                </p>
              </div>

              {/* PII Detected */}
              <div className="bg-card border border-border rounded-lg p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-4">PII Detection Results</h3>
                <div className="space-y-3">
                  <PIIItem icon={Phone} label="Phone Numbers" items={result.detected_items.phones} color="text-warning" />
                  <PIIItem icon={Mail} label="Email Addresses" items={result.detected_items.emails} color="text-primary" />
                  <PIIItem icon={MapPin} label="Physical Addresses" items={result.detected_items.addresses} color="text-danger" />
                  <PIIItem icon={CreditCard} label="Government IDs" items={result.detected_items.government_ids} color="text-danger" />
                  <PIIItem icon={AlertTriangle} label="Sensitive Information" items={result.detected_items.sensitive_info} color="text-warning" />
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-card border border-border rounded-lg p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-3">Privacy Recommendations</h3>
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
