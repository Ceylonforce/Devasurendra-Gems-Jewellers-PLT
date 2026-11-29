"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, User, Gem } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        window.location.assign("/admin");
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left side — brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#0a0a0a] items-center justify-center overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.8'/%3E%3C/svg%3E")`,
        }} />
        <div className="relative z-10 text-center px-12">
          <div className="inline-flex items-center justify-center w-16 h-16 border border-white/20 rotate-45 mb-8">
            <Gem className="w-7 h-7 text-white -rotate-45" strokeWidth={1} />
          </div>
          <h1 className="font-anton text-6xl xl:text-7xl text-white uppercase tracking-tight mb-6">
            DGJ
          </h1>
          <p className="text-xs uppercase tracking-[0.35em] text-white/50 mb-4">
            Administration Portal
          </p>
          <div className="w-16 h-px bg-white/20 mx-auto mb-6" />
          <p className="text-sm leading-7 text-white/40 max-w-sm mx-auto">
            Manage your collection of rare gemstones and timeless jewellery pieces.
          </p>
        </div>
        {/* Decorative gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      {/* Right side — login form */}
      <div className="flex-1 flex items-center justify-center bg-[#fafafa] px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-10">
            <div className="inline-flex items-center justify-center w-12 h-12 border border-black/20 rotate-45 mb-4">
              <Gem className="w-5 h-5 -rotate-45" strokeWidth={1} />
            </div>
            <h1 className="font-anton text-3xl uppercase tracking-tight">DGJ Admin</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-[#737373]">
              Sign in to manage your jewelry collection
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 animate-reveal-up">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                  className="w-full rounded-lg border border-[#e5e5e5] bg-white py-3 pl-10 pr-4 text-sm text-[#0a0a0a] placeholder:text-[#a3a3a3] outline-none transition-all focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-lg border border-[#e5e5e5] bg-white py-3 pl-10 pr-11 text-sm text-[#0a0a0a] placeholder:text-[#a3a3a3] outline-none transition-all focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#a3a3a3] hover:text-[#0a0a0a] transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#0a0a0a] py-3.5 text-sm font-medium text-white transition-all hover:bg-[#1a1a1a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-[#a3a3a3]">
            Devasurendra Gems &amp; Jewellers — Admin Portal
          </p>
        </div>
      </div>
    </div>
  );
}
