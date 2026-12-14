"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to sign in");
        setLoading(false);
        return;
      }
      if (json.data?.user?.role === "ADMIN" || json.data?.user?.role === "BAKER") {
        router.push("/admin");
      } else {
        router.push("/account");
      }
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
        <Link href="/products" className="text-xs font-semibold text-[#141414]/70 hover:text-[#141414]">
          Browse Cookies →
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-12 bg-white rounded-3xl p-8 sm:p-10 shadow-xs border border-[#E5E5E5] space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#141414]/60">
            <span className="w-2 h-2 rounded-full bg-[#FF5500]" />
            <span>COOKIE CLUB</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#141414]">
            Sign in to your account
          </h1>
          <p className="text-sm text-[#141414]/60">
            Track warm hearth orders, manage saved addresses, and redeem loyalty points.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#FF5500]/10 text-[#FF5500] text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-[#141414]/80 block">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5] text-sm text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-xs font-semibold text-[#141414]/80">
                Password
              </label>
              <Link href="/forgot-password" className="text-xs font-semibold text-[#FF5500] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5] text-sm text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64D00] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>{loading ? "Signing in..." : "Sign in"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#E5E5E5] text-center text-xs text-[#141414]/65">
          New to KOOKY + KIND?{" "}
          <Link href="/register" className="font-bold text-[#141414] hover:text-[#FF5500]">
            Create an account
          </Link>
        </div>
      </div>

      <div className="text-center text-xs text-[#141414]/45">
        &copy; {new Date().getFullYear()} KOOKY + KIND Bakehouse
      </div>
    </main>
  );
}
