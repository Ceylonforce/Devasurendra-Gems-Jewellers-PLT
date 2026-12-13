"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Camera, Gem, LayoutDashboard, LogOut, ExternalLink, Sparkles } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");

  // Don't protect the login page
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setAuthenticated(true); // Skip auth check for login page
      return;
    }

    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.authenticated) {
          setAuthenticated(true);
          setUsername(data.username);
        } else {
          router.push("/admin/login");
        }
      } catch {
        router.push("/admin/login");
      }
    };
    checkAuth();
  }, [isLoginPage, router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  // Login page — no sidebar/nav
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Loading state
  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 border border-black/10 rotate-45 mb-4 animate-pulse">
            <Gem className="w-5 h-5 -rotate-45 text-[#737373]" strokeWidth={1} />
          </div>
          <p className="text-sm text-[#737373]">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#fafafa]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-[#0a0a0a] text-white">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <div className="inline-flex items-center justify-center w-8 h-8 border border-white/30 rotate-45">
            <Gem className="w-3.5 h-3.5 -rotate-45" strokeWidth={1.5} />
          </div>
          <div>
            <p className="font-anton text-lg uppercase tracking-tight">DGJ</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">Admin</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <Link
            href="/admin"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              pathname === "/admin"
                ? "bg-white/10 text-white"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </Link>
          <Link
            href="/admin/home-collection"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              pathname === "/admin/home-collection"
                ? "bg-white/10 text-white"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Sparkles size={18} />
            Home Collection
          </Link>
          <Link
            href="/admin/updates"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              pathname === "/admin/updates"
                ? "bg-white/10 text-white"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Camera size={18} />
            Updates
          </Link>
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          >
            <ExternalLink size={18} />
            View Store
          </Link>
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-medium uppercase">
              {username.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium">{username}</p>
              <p className="text-[10px] text-white/40 uppercase tracking-wider">Administrator</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-white/60 hover:text-red-400 hover:bg-white/5 transition-colors"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-[#0a0a0a] text-white">
        <div className="flex items-center gap-2">
          <Gem className="w-4 h-4" strokeWidth={1.5} />
          <span className="font-anton text-sm uppercase">DGJ Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin" className={`p-2 ${pathname === "/admin" ? "text-white" : "text-white/60 hover:text-white"}`} title="Dashboard">
            <LayoutDashboard size={16} />
          </Link>
          <Link href="/admin/home-collection" className={`p-2 ${pathname === "/admin/home-collection" ? "text-white" : "text-white/60 hover:text-white"}`} title="Home Collection">
            <Sparkles size={16} />
          </Link>
          <Link href="/admin/updates" className={`p-2 ${pathname === "/admin/updates" ? "text-white" : "text-white/60 hover:text-white"}`} title="Updates">
            <Camera size={16} />
          </Link>
          <Link href="/" target="_blank" className="p-2 text-white/60 hover:text-white" title="View Store">
            <ExternalLink size={16} />
          </Link>
          <button onClick={handleLogout} className="p-2 text-white/60 hover:text-red-400">
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 md:pt-0 pt-14 overflow-auto">
        {children}
      </main>
    </div>
  );
}
