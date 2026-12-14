"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, Phone, User } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    referralCode: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to create account");
        setLoading(false);
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F5F5] text-[#141414] flex flex-col justify-between px-6 py-8">
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="font-extrabold text-xl tracking-tight text-[#141414] flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5500]" />
          <span>KOOKY + KIND</span>
        </Link>
        <Link href="/login" className="text-xs font-semibold text-[#141414]/70 hover:text-[#141414]">
          Sign in →
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-10 bg-white rounded-3xl p-8 sm:p-10 shadow-xs border border-[#E5E5E5] space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#141414]/60">
            <span className="w-2 h-2 rounded-full bg-[#FF5500]" />
            <span>JOIN THE BAKEHOUSE</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#141414]">
            Create your account
          </h1>
          <p className="text-sm text-[#141414]/60">
            Get 50 welcome Cookie Points immediately on sign up.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#FF5500]/10 text-[#FF5500] text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#141414]/80 block">Full name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Sarah Jenkins"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#141414]/80 block">Email address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#141414]/80 block">Phone (optional)</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#141414]/80 block">Password (min 8 chars)</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#141414]/80 block">Referral code (optional)</label>
            <input
              type="text"
              value={form.referralCode}
              onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
              placeholder="Friend's referral code"
              className="w-full px-4 py-3 rounded-xl bg-[#F5F5F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64D00] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>{loading ? "Creating account..." : "Create account"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#E5E5E5] text-center text-xs text-[#141414]/65">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#141414] hover:text-[#FF5500]">
            Sign in
          </Link>
        </div>
      </div>

      <div className="text-center text-xs text-[#141414]/45">
        &copy; {new Date().getFullYear()} KOOKY + KIND Bakehouse
      </div>
    </main>
  );
}
