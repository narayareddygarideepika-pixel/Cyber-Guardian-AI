"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, CheckCircle, XCircle, Award, ChevronRight, RotateCcw } from "lucide-react";

const learningPaths = [
  { id: "1", title: "Cybersecurity Fundamentals", description: "Core concepts every security professional must know", level: "beginner", duration: "4 weeks", topics: ["CIA Triad", "Network Security", "Cryptography", "Access Control", "Incident Response"], progress: 65 },
  { id: "2", title: "Ethical Hacking Basics", description: "Learn penetration testing methodologies and tools", level: "intermediate", duration: "8 weeks", topics: ["Reconnaissance", "Scanning", "Exploitation", "Post-Exploitation", "Reporting"], progress: 20 },
  { id: "3", title: "Cloud Security Essentials", description: "Secure AWS, Azure, and GCP environments", level: "intermediate", duration: "6 weeks", topics: ["IAM", "Network Security Groups", "Data Encryption", "Compliance", "CSPM"], progress: 0 },
  { id: "4", title: "SOC Analyst Training", description: "Build skills for a Security Operations Center role", level: "beginner", duration: "10 weeks", topics: ["SIEM", "Log Analysis", "Threat Detection", "Triage", "Playbooks"], progress: 40 },
];

const quizQuestions = [
  { id: "q1", question: "What does CIA stand for in cybersecurity?", options: ["Central Intelligence Agency", "Confidentiality, Integrity, Availability", "Cyber Incident Analysis", "Critical Infrastructure Assessment"], correct: 1, explanation: "The CIA Triad is a fundamental model: Confidentiality (protecting data), Integrity (ensuring accuracy), and Availability (ensuring systems are accessible)." },
  { id: "q2", question: "Which attack type involves an attacker secretly relaying communications between two parties?", options: ["Phishing", "SQL Injection", "Man-in-the-Middle", "DDoS"], correct: 2, explanation: "A Man-in-the-Middle (MITM) attack occurs when an attacker secretly intercepts communications between two parties who believe they are directly communicating." },
  { id: "q3", question: "What is the primary purpose of a firewall?", options: ["Encrypt network traffic", "Monitor and control network traffic based on rules", "Detect malware on endpoints", "Backup network data"], correct: 1, explanation: "A firewall monitors and controls incoming and outgoing network traffic based on predetermined security rules." },
  { id: "q4", question: "What does '2FA' stand for?", options: ["Two-Factor Authentication", "Two-File Access", "Threat and Fraud Analysis", "Two-Form Authorization"], correct: 0, explanation: "Two-Factor Authentication (2FA) requires users to provide two different authentication factors to verify their identity." },
  { id: "q5", question: "Which is an example of social engineering?", options: ["SQL injection attack", "Brute force password cracking", "Phishing email impersonating a bank", "Port scanning"], correct: 2, explanation: "Social engineering manipulates people into divulging confidential information. Phishing emails impersonating legitimate organizations are classic examples." },
];

const levelColors: Record<string, "default" | "warning" | "success"> = { beginner: "success", intermediate: "warning", advanced: "default" };

export default function LearningHubPage() {
  const [activeTab, setActiveTab] = useState<"paths" | "quiz">("paths");
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(quizQuestions.length).fill(null));
  const [quizComplete, setQuizComplete] = useState(false);

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    setShowExplanation(true);
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = index;
    setAnswers(newAnswers);
    if (index === quizQuestions[currentQuestion].correct) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion((q) => q + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setQuizComplete(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0); setSelectedAnswer(null); setShowExplanation(false);
    setScore(0); setAnswers(new Array(quizQuestions.length).fill(null));
    setQuizComplete(false); setQuizStarted(false);
  };

  const q = quizQuestions[currentQuestion];

  return (
    <div className="animate-fade-in">
      <Header title="Learning Hub" subtitle="Build your cybersecurity knowledge and skills" />
      <div className="p-6 space-y-5">
        <div className="flex gap-1 bg-card border border-border rounded-lg p-1 w-fit">
          {(["paths", "quiz"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-5 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === tab ? "bg-primary text-white" : "text-text-muted hover:text-text-primary"}`}>
              {tab === "paths" ? "Learning Paths" : "Security Quiz"}
            </button>
          ))}
        </div>

        {activeTab === "paths" && (
          <div className="grid grid-cols-2 gap-4">
            {learningPaths.map((path) => (
              <div key={path.id} className="bg-card border border-border rounded-lg p-5 hover:border-primary/30 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div><h3 className="text-sm font-semibold text-text-primary">{path.title}</h3><p className="text-xs text-text-muted mt-0.5">{path.description}</p></div>
                  <Badge variant={levelColors[path.level]} className="capitalize flex-shrink-0 ml-2">{path.level}</Badge>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {path.topics.map((topic) => (<span key={topic} className="text-xs bg-background border border-border px-2 py-0.5 rounded-full text-text-muted">{topic}</span>))}
                </div>
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-text-muted mb-1.5"><span>Progress</span><span>{path.progress}%</span></div>
                  <Progress value={path.progress} color={path.progress === 0 ? "#334155" : "#3B82F6"} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">⏱ {path.duration}</span>
                  <Button size="sm" variant={path.progress > 0 ? "default" : "outline"} className="gap-1.5">
                    {path.progress === 0 ? "Start" : path.progress === 100 ? "Review" : "Continue"}<ChevronRight className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "quiz" && (
          <div className="max-w-2xl mx-auto">
            {!quizStarted && !quizComplete && (
              <div className="bg-card border border-border rounded-lg p-8 text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4"><Award className="w-7 h-7 text-primary" /></div>
                <h3 className="text-lg font-bold text-text-primary mb-2">Cybersecurity Knowledge Quiz</h3>
                <p className="text-sm text-text-secondary mb-6">Test your knowledge with {quizQuestions.length} questions.</p>
                <Button onClick={() => setQuizStarted(true)} size="lg">Start Quiz</Button>
              </div>
            )}

            {quizStarted && !quizComplete && (
              <div className="space-y-5 animate-fade-in">
                <div className="bg-card border border-border rounded-lg px-5 py-4">
                  <div className="flex justify-between text-xs text-text-muted mb-2"><span>Question {currentQuestion + 1} of {quizQuestions.length}</span><span>Score: {score}</span></div>
                  <Progress value={((currentQuestion + (selectedAnswer !== null ? 1 : 0)) / quizQuestions.length) * 100} />
                </div>
                <div className="bg-card border border-border rounded-lg p-6">
                  <p className="text-base font-semibold text-text-primary mb-5">{q.question}</p>
                  <div className="space-y-2.5">
                    {q.options.map((option, i) => {
                      let style = "border-border bg-background hover:border-primary/40 cursor-pointer";
                      if (selectedAnswer !== null) {
                        if (i === q.correct) style = "border-success bg-success/5 cursor-default";
                        else if (i === selectedAnswer && i !== q.correct) style = "border-danger bg-danger/5 cursor-default";
                        else style = "border-border bg-background opacity-50 cursor-default";
                      }
                      return (
                        <button key={i} onClick={() => handleAnswer(i)} className={`w-full flex items-center gap-3 p-3.5 rounded-lg border text-left transition-all ${style}`}>
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 text-xs font-bold ${selectedAnswer !== null && i === q.correct ? "border-success bg-success text-white" : selectedAnswer === i && i !== q.correct ? "border-danger bg-danger text-white" : "border-border text-text-muted"}`}>
                            {selectedAnswer !== null && i === q.correct ? "✓" : selectedAnswer === i && i !== q.correct ? "✗" : String.fromCharCode(65 + i)}
                          </div>
                          <span className="text-sm text-text-primary">{option}</span>
                        </button>
                      );
                    })}
                  </div>
                  {showExplanation && (
                    <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg animate-fade-in">
                      <p className="text-xs font-semibold text-primary mb-1">Explanation</p>
                      <p className="text-sm text-text-secondary">{q.explanation}</p>
                    </div>
                  )}
                  {selectedAnswer !== null && (
                    <Button onClick={handleNext} className="w-full mt-4">
                      {currentQuestion < quizQuestions.length - 1 ? "Next Question" : "View Results"}<ChevronRight className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            )}

            {quizComplete && (
              <div className="bg-card border border-border rounded-lg p-8 text-center animate-fade-in">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${score >= 4 ? "bg-success/10" : score >= 3 ? "bg-warning/10" : "bg-danger/10"}`}>
                  <Award className={`w-8 h-8 ${score >= 4 ? "text-success" : score >= 3 ? "text-warning" : "text-danger"}`} />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-1">Quiz Complete!</h3>
                <p className="text-3xl font-bold mt-3" style={{ color: score >= 4 ? "#22C55E" : score >= 3 ? "#F59E0B" : "#EF4444" }}>{score}/{quizQuestions.length}</p>
                <p className="text-sm text-text-muted mt-1">{score >= 4 ? "Excellent!" : score >= 3 ? "Good job!" : "Keep studying!"}</p>
                <div className="flex gap-2 mt-6 justify-center">
                  {answers.map((a, i) => (
                    <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center ${a === quizQuestions[i].correct ? "bg-success/10" : "bg-danger/10"}`}>
                      {a === quizQuestions[i].correct ? <CheckCircle className="w-4 h-4 text-success" /> : <XCircle className="w-4 h-4 text-danger" />}
                    </div>
                  ))}
                </div>
                <Button onClick={resetQuiz} variant="outline" className="mt-6 gap-2"><RotateCcw className="w-4 h-4" />Retake Quiz</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
