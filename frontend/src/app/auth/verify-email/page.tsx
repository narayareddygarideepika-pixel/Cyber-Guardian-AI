"use client";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
export default function VerifyEmailPage() {
  return (
    <div className="animate-fade-in text-center">
      <div className="w-14 h-14 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle className="w-7 h-7 text-success" />
      </div>
      <h2 className="text-xl font-bold text-text-primary">Email Verified!</h2>
      <p className="text-sm text-text-secondary mt-2 mb-6">Your email has been verified successfully.</p>
      <Link href="/auth/login" className="text-primary hover:underline text-sm font-medium">Continue to Sign In</Link>
    </div>
  );
}
