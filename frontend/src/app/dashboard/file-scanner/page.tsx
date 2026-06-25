"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { securityApi } from "@/lib/api";
import { FileScanResult } from "@/types";
import { AlertTriangle, CheckCircle, FileScan, Upload, XCircle, Link, Info } from "lucide-react";
import { toast } from "sonner";
import { getRiskBadgeClass } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export default function FileScannerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<FileScanResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const f = acceptedFiles[0];
    if (f) { setFile(f); setResult(null); }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  const handleScan = async () => {
    if (!file) { toast.error("Please upload a file first"); return; }
    setIsLoading(true);
    try {
      const data = await securityApi.scanFile(file);
      setResult(data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Scan failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <Header title="File Security Scanner" subtitle="Detect suspicious links, malware, and sensitive data in files" />

      <div className="p-6 grid grid-cols-5 gap-6">
        <div className="col-span-2 space-y-4">
          <div className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center gap-2 mb-4">
              <FileScan className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-text-primary">Upload File</h3>
            </div>

            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="w-8 h-8 text-text-muted mx-auto mb-3" />
              <p className="text-sm text-text-primary font-medium">Drop file here or click to browse</p>
              <p className="text-xs text-text-muted mt-1">PDF, DOCX, TXT – up to 20MB</p>
            </div>

            {file && (
              <div className="mt-4 flex items-center gap-3 p-3 bg-background rounded-md border border-border">
                <FileScan className="w-5 h-5 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary truncate">{file.name}</p>
                  <p className="text-xs text-text-muted">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button onClick={() => { setFile(null); setResult(null); }}>
                  <XCircle className="w-4 h-4 text-text-muted hover:text-danger transition-colors" />
                </button>
              </div>
            )}

            <Button onClick={handleScan} isLoading={isLoading} disabled={!file} className="w-full mt-4">
              <FileScan className="w-4 h-4" />
              Scan File
            </Button>
          </div>
        </div>

        <div className="col-span-3">
          {!result && !isLoading && (
            <div className="bg-card border border-border rounded-lg h-full flex flex-col items-center justify-center py-16 text-center">
              <FileScan className="w-12 h-12 text-text-muted mb-4" />
              <p className="text-sm font-medium text-text-primary">No scan results yet</p>
              <p className="text-xs text-text-muted mt-1">Upload a file and click Scan</p>
            </div>
          )}

          {isLoading && (
            <div className="bg-card border border-border rounded-lg h-full flex items-center justify-center py-16">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm text-text-muted">Scanning file for threats...</p>
              </div>
            </div>
          )}

          {result && !isLoading && (
            <div className="space-y-4 animate-fade-in">
              <div className={`rounded-lg border p-5 ${result.risk_score > 60 ? "border-danger/30 bg-danger/5" : "border-success/30 bg-success/5"}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-bold text-text-primary">{result.filename}</p>
                    <p className="text-xs text-text-muted mt-0.5">Type: {result.file_type}</p>
                  </div>
                  <span className={getRiskBadgeClass(result.risk_level)}>
                    {result.risk_level.toUpperCase()} RISK
                  </span>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-text-muted mb-1">
                    <span>Risk Score</span>
                    <span>{result.risk_score}/100</span>
                  </div>
                  <Progress value={result.risk_score} color={result.risk_score > 60 ? "#EF4444" : "#22C55E"} />
                </div>
              </div>

              {result.suspicious_links.length > 0 && (
                <div className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
                    <Link className="w-4 h-4 text-danger" />
                    Suspicious Links ({result.suspicious_links.length})
                  </h3>
                  <div className="space-y-1.5">
                    {result.suspicious_links.map((link, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 bg-danger/5 border border-danger/20 rounded text-xs font-mono text-danger">
                        <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{link}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.sensitive_info.length > 0 && (
                <div className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
                    <Info className="w-4 h-4 text-warning" />
                    Sensitive Information
                  </h3>
                  <div className="space-y-1.5">
                    {result.sensitive_info.map((info, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-warning flex-shrink-0" />
                        <p className="text-sm text-text-secondary">{info}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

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
