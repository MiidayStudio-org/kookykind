"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => {});
    setLoading(false);
    setSent(true);
  };

  return (
    <main className="min-h-screen bg-[#F5F5F5] text-[#141414] flex flex-col justify-between px-6 py-8">
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="font-extrabold text-xl tracking-tight text-[#141414] flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5500]" />
          <span>KOOKY + KIND</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-12 bg-white rounded-3xl p-8 sm:p-10 shadow-xs border border-[#E5E5E5] space-y-6">
        {sent ? (
          <div className="space-y-4 text-center py-4">
            <CheckCircle2 className="w-10 h-10 text-[#FF5500] mx-auto" />
            <h1 className="text-2xl font-extrabold tracking-tight">Check your inbox</h1>
            <p className="text-sm text-[#141414]/65">
              If an account exists for <strong>{email}</strong>, we have sent a password reset link.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141414] text-white text-xs font-bold"
            >
              Back to Sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight">Reset password</h1>
              <p className="text-sm text-[#141414]/60">
                Enter your email and we&apos;ll send you a reset link.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64D00] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? "Sending..." : "Send reset link"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>

      <div className="text-center text-xs text-[#141414]/45">
        &copy; {new Date().getFullYear()} KOOKY + KIND Bakehouse
      </div>
    </main>
  );
}
