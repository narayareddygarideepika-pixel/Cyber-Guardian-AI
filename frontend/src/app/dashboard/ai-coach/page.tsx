"use client";

import { useState, useRef, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { aiApi } from "@/lib/api";
import { ChatMessage } from "@/types";
import { Bot, Send, User, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { formatRelativeTime } from "@/lib/utils";

const suggestedQuestions = [
  "How do I protect myself from phishing attacks?",
  "What are the top certifications for a SOC Analyst?",
  "How do I create a strong password policy?",
  "What is zero-trust security architecture?",
  "How do I start a career in cybersecurity?",
  "What should I do if I think I've been hacked?",
];

const initialMessage: ChatMessage = {
  id: "0",
  role: "assistant",
  content: "👋 Hello! I'm your AI Security Coach. I can help you with:\n\n• **Cybersecurity guidance** – threat protection, best practices\n• **Career advice** – certifications, skill paths, job roles\n• **Incident response** – what to do if you've been compromised\n• **Security education** – concepts, tools, techniques\n\nWhat would you like to learn today?",
  created_at: new Date().toISOString(),
};

export default function AICoachPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await aiApi.chat(text, conversationId);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.message,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      if (response.conversation_id) setConversationId(response.conversation_id);
    } catch (error: any) {
      toast.error("Failed to get response. Please try again.");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const formatMessageContent = (content: string) => {
    // Simple markdown-like formatting
    return content
      .split("\n")
      .map((line, i) => {
        line = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        line = line.replace(/`(.*?)`/g, '<code class="bg-card px-1 py-0.5 rounded text-primary text-xs font-mono">$1</code>');
        if (line.startsWith("• ")) {
          return `<div class="flex items-start gap-2 mt-1"><span class="text-primary mt-1">•</span><span>${line.slice(2)}</span></div>`;
        }
        return line ? `<p>${line}</p>` : "<br/>";
      })
      .join("");
  };

  return (
    <div className="animate-fade-in flex flex-col h-screen">
      <Header title="AI Security Coach" subtitle="Your personal cybersecurity mentor and advisor" />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-72 border-r border-border p-4 space-y-4 overflow-y-auto flex-shrink-0">
          <div>
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2">Suggested Questions</p>
            <div className="space-y-1.5">
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(q)}
                  className="w-full text-left p-2.5 rounded-md text-xs text-text-secondary hover:text-text-primary hover:bg-card border border-transparent hover:border-border transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2">Quick Topics</p>
            <div className="flex flex-wrap gap-1.5">
              {["Phishing", "Malware", "VPN", "2FA", "SOC", "Pentesting", "OSINT", "Zero-Day"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleSend(`Explain ${tag} in cybersecurity`)}
                  className="text-xs px-2 py-1 bg-card border border-border rounded-full text-text-muted hover:text-primary hover:border-primary/30 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === "assistant" ? "bg-primary/20" : "bg-card border border-border"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <Bot className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-text-muted" />
                  )}
                </div>
                <div
                  className={`max-w-[75%] rounded-lg px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-primary text-white ml-auto"
                      : "bg-card border border-border"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <div
                      className="text-sm text-text-secondary space-y-1 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: formatMessageContent(msg.content) }}
                    />
                  ) : (
                    <p className="text-sm">{msg.content}</p>
                  )}
                  <p className={`text-xs mt-1.5 ${msg.role === "user" ? "text-white/60" : "text-text-muted"}`}>
                    {formatRelativeTime(msg.created_at)}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="bg-card border border-border rounded-lg px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border p-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Ask about cybersecurity, threats, career paths..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  leftIcon={<Sparkles className="w-4 h-4" />}
                />
              </div>
              <Button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="h-9 w-9"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-text-muted mt-2 text-center">
              AI responses are for educational purposes only. Always verify critical security advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
