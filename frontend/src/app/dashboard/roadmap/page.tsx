"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { aiApi } from "@/lib/api";
import { Roadmap } from "@/types";
import { Map, ChevronRight, Clock, Award, BookOpen, Check } from "lucide-react";
import { toast } from "sonner";

const careerPaths = [
  {
    id: "soc_analyst",
    label: "SOC Analyst",
    description: "Monitor, detect and respond to security incidents",
    icon: "🛡️",
    level: "Entry Level",
  },
  {
    id: "ethical_hacker",
    label: "Ethical Hacker",
    description: "Penetration testing and vulnerability assessment",
    icon: "🎯",
    level: "Mid Level",
  },
  {
    id: "penetration_tester",
    label: "Penetration Tester",
    description: "Advanced red team operations and exploitation",
    icon: "🔓",
    level: "Advanced",
  },
  {
    id: "security_analyst",
    label: "Security Analyst",
    description: "Risk assessment and security program management",
    icon: "📊",
    level: "Mid Level",
  },
  {
    id: "cloud_security",
    label: "Cloud Security Engineer",
    description: "Secure cloud infrastructure and DevSecOps",
    icon: "☁️",
    level: "Advanced",
  },
  {
    id: "threat_hunter",
    label: "Threat Hunter",
    description: "Proactively hunt for hidden threats in networks",
    icon: "🔍",
    level: "Advanced",
  },
];

const levelColors = {
  "Entry Level": "text-success",
  "Mid Level": "text-warning",
  "Advanced": "text-primary",
};

export default function RoadmapPage() {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());

  const handleGenerate = async () => {
    if (!selectedPath) { toast.error("Please select a career path first"); return; }
    setIsLoading(true);
    try {
      const data = await aiApi.generateRoadmap(selectedPath);
      setRoadmap(data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Failed to generate roadmap.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCompleted = (id: string) => {
    setCompletedItems((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="animate-fade-in">
      <Header title="Cyber Career Roadmap" subtitle="Generate your personalized cybersecurity career path" />

      <div className="p-6 space-y-6">
        {/* Career Path Selection */}
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Map className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-text-primary">Select Career Path</h3>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-5">
            {careerPaths.map((path) => (
              <button
                key={path.id}
                onClick={() => setSelectedPath(path.id)}
                className={`p-4 rounded-lg border text-left transition-all ${
                  selectedPath === path.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40 bg-background"
                }`}
              >
                <div className="text-2xl mb-2">{path.icon}</div>
                <p className="text-sm font-semibold text-text-primary">{path.label}</p>
                <p className="text-xs text-text-muted mt-0.5">{path.description}</p>
                <span className={`text-xs font-medium mt-2 block ${levelColors[path.level as keyof typeof levelColors]}`}>
                  {path.level}
                </span>
              </button>
            ))}
          </div>

          <Button
            onClick={handleGenerate}
            isLoading={isLoading}
            disabled={!selectedPath}
            className="w-full"
          >
            <Map className="w-4 h-4" />
            Generate Roadmap
          </Button>
        </div>

        {/* Roadmap Display */}
        {isLoading && (
          <div className="bg-card border border-border rounded-lg p-10 flex flex-col items-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm text-text-muted">Generating your personalized roadmap...</p>
          </div>
        )}

        {roadmap && !isLoading && (
          <div className="animate-fade-in space-y-4">
            <div className="bg-card border border-border rounded-lg p-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-text-primary">{roadmap.career_path} Roadmap</h2>
                <p className="text-sm text-text-muted mt-0.5">Total duration: {roadmap.total_duration}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">{completedItems.size}</p>
                <p className="text-xs text-text-muted">
                  / {roadmap.phases.reduce((acc, p) => acc + p.items.length, 0)} completed
                </p>
              </div>
            </div>

            {roadmap.phases.map((phase) => (
              <div key={phase.phase} className="bg-card border border-border rounded-lg overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 bg-background border-b border-border">
                  <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">{phase.phase}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-text-primary">{phase.title}</h3>
                  <span className="ml-auto text-xs text-text-muted">{phase.items.length} topics</span>
                </div>

                <div className="p-4 space-y-3">
                  {phase.items.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 rounded-lg border transition-all ${
                        completedItems.has(item.id)
                          ? "border-success/30 bg-success/5 opacity-75"
                          : "border-border bg-background"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleCompleted(item.id)}
                          className={`w-5 h-5 rounded border flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${
                            completedItems.has(item.id)
                              ? "bg-success border-success"
                              : "border-border hover:border-primary"
                          }`}
                        >
                          {completedItems.has(item.id) && <Check className="w-3 h-3 text-white" />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className={`text-sm font-medium ${completedItems.has(item.id) ? "text-text-muted line-through" : "text-text-primary"}`}>
                              {item.title}
                            </p>
                            <span className="text-xs text-text-muted bg-card border border-border px-1.5 py-0.5 rounded capitalize">
                              {item.level}
                            </span>
                          </div>
                          <p className="text-xs text-text-muted">{item.description}</p>

                          <div className="flex items-center gap-4 mt-2">
                            <span className="flex items-center gap-1 text-xs text-text-muted">
                              <Clock className="w-3 h-3" />
                              {item.duration}
                            </span>
                            {item.certifications.length > 0 && (
                              <span className="flex items-center gap-1 text-xs text-primary">
                                <Award className="w-3 h-3" />
                                {item.certifications.join(", ")}
                              </span>
                            )}
                            {item.resources.length > 0 && (
                              <span className="flex items-center gap-1 text-xs text-text-muted">
                                <BookOpen className="w-3 h-3" />
                                {item.resources.length} resources
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
