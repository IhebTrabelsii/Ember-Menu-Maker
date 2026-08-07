"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

/* ============================================================
   DESIGN TOKENS — matching the landing page
============================================================ */
const themeVars: React.CSSProperties & Record<string, string> = {
  '--ink': '#0B0A08',
  '--surface': '#161310',
  '--surface-raised': '#1D1914',
  '--line': '#2A241D',
  '--text': '#EDE7DC',
  '--muted': '#93897A',
  '--copper': '#C08552',
  '--copper-soft': 'rgba(192,133,82,0.14)',
  '--gold': '#C9A24B',
  '--gold-soft': 'rgba(201,162,75,0.10)',
  '--success': '#7E9C82',
  '--error': '#C1594B',
  '--font-display': "'Fraunces', Georgia, serif",
  '--font-sans': "'Inter', ui-sans-serif, system-ui, sans-serif",
  '--font-mono': "'IBM Plex Mono', ui-monospace, monospace",
};

/* ============================================================
   AVATAR COMPONENT
============================================================ */
function Avatar({ src, name, size = 32, radius = 8 }: { src?: string | null; name: string; size?: number; radius?: number }) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;
  const accent = { bg: 'rgba(199,154,107,0.13)', text: '#C79A6B', border: 'rgba(199,154,107,0.32)' };
  return (
    <span
      className="inline-flex items-center justify-center shrink-0 overflow-hidden border border-[#2A241D]"
      style={{ width: size, height: size, borderRadius: radius, background: accent.bg, color: accent.text }}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} className="w-full h-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {name?.[0]?.toUpperCase() || '?'}
        </span>
      )}
    </span>
  );
}

/* ============================================================
   ICON COMPONENT
============================================================ */
function Icon({ name, className = 'w-4 h-4' }: { name: string; className?: string }) {
  const paths: Record<string, string> = {
    menu: 'M4 7h16M4 12h16M4 17h16',
    external: 'M14 3h7v7M21 3l-9 9M5 5h6M5 5v14h14v-6',
    'chevron-down': 'M19 9l-7 7-7-7',
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={paths[name] || ''} />
    </svg>
  );
}

/* ============================================================
   DASHBOARD LAYOUT
============================================================ */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [shopName, setShopName] = useState("");
  const [navSolid, setNavSolid] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // ========== SCROLL LISTENER ==========
  useEffect(() => {
    const onScroll = () => {
      setNavSolid(window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ========== AUTH CHECK ==========
  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log("Dashboard - Checking auth...");

        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        console.log("Dashboard - Session:", session);

        if (!session) {
          console.log("Dashboard - No session, redirecting to login...");
          router.push("/login");
          return;
        }

        const user = session.user;
        setUser(user);

        const { data: profile } = await supabase
          .from("profiles")
          .select("shop_name")
          .eq("id", user.id)
          .single();

        if (profile) {
          setShopName(profile.shop_name);
        }
      } catch (error) {
        console.error("Dashboard auth error:", error);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  // ========== LOGOUT ==========
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  // ========== NAV LINKS ==========
  const navLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/qr-code", label: "QR Code" },
    { href: "/dashboard/templates", label: "Templates" },
    { href: "/dashboard/analytics", label: "Analytics" },
    { href: "/dashboard/settings", label: "Settings" },
  ];

  // ========== LOADING ==========
  if (loading) {
    return (
      <div style={themeVars} className="min-h-screen flex items-center justify-center bg-[var(--ink)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D6482F] mx-auto"></div>
          <p className="text-[#93897A] mt-4" style={{ fontFamily: 'var(--font-sans)' }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div style={themeVars} className="min-h-screen bg-[var(--ink)]">

      {/* ============================================================
          PREMIUM NAVBAR — matching the landing page
      ============================================================ */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          navSolid
            ? 'bg-[#0F0D0C]/92 backdrop-blur-2xl py-2.5 shadow-[0_1px_0_rgba(201,162,75,0.06)_inset]'
            : 'bg-transparent py-4'
        }`}
      >
        {/* Gold hairline — breathing */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px transition-opacity duration-500"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(201,162,75,0.5) 50%, transparent)',
            opacity: navSolid ? 1 : 0.4,
          }}
        />

        <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between">
          {/* --- LOGO with ember bars --- */}
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <span className="flex items-end gap-[3px] h-6" aria-hidden="true">
              <span className="w-px h-3 bg-[#C9A24B]/70 group-hover:h-4 transition-all duration-300" />
              <span className="w-px h-6 bg-[#C9A24B] transition-all duration-300" />
              <span className="w-px h-4 bg-[#C9A24B]/70 group-hover:h-5 transition-all duration-300" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-2xl font-semibold tracking-tight text-white font-display group-hover:text-[#D6482F] transition-colors duration-300">
                Ember
              </span>
              <span className="font-ticket text-[10px] tracking-[0.22em] uppercase text-[#C9A24B]/80 hidden sm:inline mt-0.5">
                Menu Studio
              </span>
            </span>
          </Link>

          {/* --- NAV LINKS (desktop) --- */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative text-sm font-medium transition-colors duration-300 py-1 group/link ${
                    isActive ? 'text-white' : 'text-[#F5F1EC]/80 hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute left-0 -bottom-0.5 h-px bg-[#C9A24B] transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover/link:w-full'
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* --- RIGHT SIDE: User + Logout --- */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2.5">
              <Avatar src={null} name={shopName || user?.email || 'User'} size={32} radius={8} />
              <span className="text-sm font-medium text-[#F5F1EC]/80">
                {shopName || 'Restaurant'}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="hidden sm:inline-flex text-sm font-medium text-[#F5F1EC]/80 hover:text-white transition-colors duration-300 px-3 py-2"
            >
              Logout
            </button>

            {/* Mobile menu toggle */}
            <button
              type="button"
              className="lg:hidden w-10 h-10 rounded-xl border border-white/[0.09] bg-white/[0.045] flex items-center justify-center text-[#93897A] hover:text-[#EDE7DC] transition-all"
              aria-label="Open dashboard menu"
              onClick={() => {
                // Simple mobile nav toggle via URL
                const nav = document.getElementById('mobile-nav');
                if (nav) {
                  nav.classList.toggle('hidden');
                }
              }}
            >
              <Icon name="menu" className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* ============================================================
          MOBILE NAV — hidden by default, toggled by hamburger
      ============================================================ */}
      <div id="mobile-nav" className="hidden lg:hidden fixed top-[72px] left-0 right-0 z-40 bg-[#0F0D0C]/95 backdrop-blur-xl border-b border-[#2A241D]/50 px-4 py-4">
        <div className="flex flex-col gap-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#C9A24B]/10 text-white border border-[#C9A24B]/30'
                    : 'text-[#93897A] hover:text-white hover:bg-white/5'
                }`}
                onClick={() => {
                  const nav = document.getElementById('mobile-nav');
                  if (nav) nav.classList.add('hidden');
                }}
              >
                {link.label}
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            className="px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors text-left"
          >
            Logout
          </button>
        </div>
      </div>

      {/* ============================================================
          PAGE CONTENT — with top padding for fixed navbar
      ============================================================ */}
      <main className="pt-20 max-w-7xl mx-auto px-4 md:px-6 py-6">
        {children}
      </main>

    </div>
  );
}