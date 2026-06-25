import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Cyber Guardian AI – Personal Cybersecurity Command Center",
  description: "Protect. Detect. Learn. Secure. Your AI-powered personal cybersecurity command center.",
  keywords: ["cybersecurity", "AI", "phishing", "fraud detection", "password security"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-background text-text-primary antialiased">
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1E293B",
                border: "1px solid #334155",
                color: "#F1F5F9",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
