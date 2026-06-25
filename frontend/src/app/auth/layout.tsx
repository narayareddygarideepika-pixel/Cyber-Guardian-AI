import { Shield } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-sidebar border-r border-border flex-col justify-between p-10">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-text-primary">Cyber Guardian AI</p>
              <p className="text-xs text-text-muted">Personal Security Command Center</p>
            </div>
          </div>

          <div className="mt-16">
            <h1 className="text-3xl font-bold text-text-primary leading-tight">
              Protect. Detect.<br />Learn. Secure.
            </h1>
            <p className="text-text-secondary mt-4 text-sm leading-relaxed">
              Your AI-powered cybersecurity companion that keeps you safe from fraud,
              phishing, and cyber threats in real time.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {[
              { emoji: "🛡️", text: "Detect fraud messages & phishing URLs" },
              { emoji: "🔐", text: "Analyze password strength & vulnerabilities" },
              { emoji: "🤖", text: "Get AI-powered security guidance" },
              { emoji: "📊", text: "Track your personal security score" },
              { emoji: "🎯", text: "Build your cybersecurity career roadmap" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-lg">{item.emoji}</span>
                <p className="text-sm text-text-secondary">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-text-muted">
          © {new Date().getFullYear()} Cyber Guardian AI. Enterprise-grade security for everyone.
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <p className="font-bold text-text-primary">Cyber Guardian AI</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
