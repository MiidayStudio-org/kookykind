"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Lock, CheckCircle2 } from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Invalid or expired token");
        setLoading(false);
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-4 text-center py-4">
        <CheckCircle2 className="w-10 h-10 text-[#FF5500] mx-auto" />
        <h1 className="text-2xl font-extrabold tracking-tight">Password updated</h1>
        <p className="text-sm text-[#141414]/65">You can now sign in with your new password.</p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FF5500] text-white text-xs font-bold"
        >
          Sign in now →
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Choose new password</h1>
        <p className="text-sm text-[#141414]/60">Enter a new password of at least 8 characters.</p>
      </div>
      {error && (
        <div className="p-3.5 rounded-xl bg-[#FF5500]/10 text-[#FF5500] text-xs font-semibold">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Lock className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !token}
          className="w-full py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64D00] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{loading ? "Updating..." : "Update password"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[#F5F5F5] text-[#141414] flex flex-col justify-between px-6 py-8">
      <div className="max-w-6xl w-full mx-auto">
        <Link href="/" className="font-extrabold text-xl tracking-tight text-[#141414] flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5500]" />
          <span>KOOKY + KIND</span>
        </Link>
      </div>
      <div className="max-w-md w-full mx-auto my-12 bg-white rounded-3xl p-8 sm:p-10 shadow-xs border border-[#E5E5E5] space-y-6">
        <Suspense fallback={<div className="text-sm text-[#141414]/60">Loading...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
      <div className="text-center text-xs text-[#141414]/45">
        &copy; {new Date().getFullYear()} KOOKY + KIND Bakehouse
      </div>
    </main>
  );
}
