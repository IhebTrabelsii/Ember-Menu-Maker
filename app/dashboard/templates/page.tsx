"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Cormorant_Garamond, Manrope, IBM_Plex_Mono } from "next/font/google";
// Use relative path instead of alias
import {
  getImplementedTemplates,
  type TemplateConfig,
} from "../../menu/constants/templates";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display-premium",
});

const sansFont = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans-premium",
});

const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-premium",
});

export default function TemplatesPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [currentTemplate, setCurrentTemplate] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState("");

  // Build templates from the central registry — automatically includes only implemented ones
  const TEMPLATES = getImplementedTemplates().map((config: TemplateConfig) => ({
    id: config.id,
    name: config.label,
    tagline: config.tagline || "",
    description: config.description || "",
    bgImage: config.background || "/templates/templateBG.jpg",
    accentColor: config.accentColor || "#C9A24B",
    textColor: config.textColor || "#F7F0E7",
    mutedColor: config.mutedColor || "#B5A78C",
    category: config.category || "Design",
    sampleItems: config.sampleItems || [
      { name: "Sample Dish", price: "0", description: "Coming soon" },
    ],
  }));

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!mounted) return;

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const { data: menu, error: menuError } = await supabase
          .from("menus")
          .select("id, template_style")
          .eq("profile_id", user.id)
          .maybeSingle();

        if (!mounted) return;

        if (menuError) {
          console.error("Failed to load menu:", menuError);
        }

        if (menu) {
          setMenuId(menu.id);
          setCurrentTemplate(menu.template_style || "royalgold");
        }

        setLoading(false);
      } catch (error) {
        console.error("Failed to load templates page:", error);

        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [router]);

  const applyTemplate = async (templateId: string) => {
    if (!menuId || applying) return;

    if (templateId === currentTemplate) {
      setMessage("This template is already applied.");
      return;
    }

    setApplying(true);
    setSaving(templateId);
    setMessage("");

    try {
      const { error } = await supabase
        .from("menus")
        .update({ template_style: templateId })
        .eq("id", menuId);

      if (error) {
        setMessage("Error applying template: " + error.message);
        return;
      }

      setCurrentTemplate(templateId);
      setMessage("Template applied successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while applying the template.");
    } finally {
      setApplying(false);
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <div
        className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable} min-h-screen flex items-center justify-center bg-[#0a0807] text-[#f7f1e8]`}
        style={{ fontFamily: "var(--font-sans-premium), sans-serif" }}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-[#C9A24B]/20 border-t-[#C9A24B] animate-spin" />
          <p
            className="text-[9px] uppercase tracking-[.28em] text-[#8E8176]"
            style={{ fontFamily: "var(--font-mono-premium)" }}
          >
            Loading collection
          </p>
        </div>
      </div>
    );
  }

  const categories = [...new Set(TEMPLATES.map((template) => template.category))];

  return (
    <div
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable} min-h-screen relative overflow-x-hidden bg-[#0a0807] text-[#f7f1e8]`}
      style={{ fontFamily: "var(--font-sans-premium), sans-serif" }}
    >
      {/* FULL-SCREEN BACKGROUND */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#0a0807]">
        <img
          src="/templates/templateBG.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            objectPosition: "center center",
            maxWidth: "none",
          }}
        />

        <div className="absolute inset-0 bg-[#090706]/58" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,5,4,.78)_0%,rgba(10,7,5,.40)_35%,rgba(9,6,5,.76)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(75%_55%_at_50%_15%,rgba(201,162,75,.10),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(100%_100%_at_50%_50%,transparent_42%,rgba(0,0,0,.38)_100%)]" />
      </div>

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 px-3 sm:px-6 lg:px-10 pt-3 sm:pt-5">
        <nav className="mx-auto max-w-7xl rounded-[22px] border border-white/10 bg-[#110e0c]/80 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,.32)]">
          <div className="h-[68px] px-4 sm:px-6 flex items-center gap-4">
            <Link href="/dashboard" className="group flex items-center gap-3 shrink-0">
              <div className="relative w-10 h-10 rounded-xl border border-[#C9A24B]/35 bg-[#C9A24B]/10 flex items-center justify-center">
                <span
                  className="text-xl font-semibold text-[#D8B96A]"
                  style={{ fontFamily: "var(--font-display-premium)" }}
                >
                  E
                </span>
              </div>

              <div className="hidden sm:block leading-none">
                <div
                  className="text-lg text-[#F5EEE4]"
                  style={{ fontFamily: "var(--font-display-premium)" }}
                >
                  Ember
                </div>
                <div
                  className="mt-1 text-[8px] uppercase tracking-[.28em] text-[#8E8176]"
                  style={{ fontFamily: "var(--font-mono-premium)" }}
                >
                  Menu Studio
                </div>
              </div>
            </Link>

            <div className="hidden md:block h-8 w-px bg-white/10" />

            <div className="hidden md:block min-w-0">
              <p
                className="text-[9px] uppercase tracking-[.22em] text-[#8E8176]"
                style={{ fontFamily: "var(--font-mono-premium)" }}
              >
                Template collection
              </p>
              <p className="mt-1 text-sm text-[#EDE4D8] truncate max-w-[260px]">
                Design your menu identity
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.035] px-4 py-2.5 text-xs text-[#B9ADA1] hover:text-white hover:bg-white/[.07] transition"
              >
                ← Dashboard
              </Link>

              {menuId && (
                <Link
                  href={`/menu/${menuId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C9A24B] px-4 py-2.5 text-xs font-semibold text-[#17110A] hover:bg-[#D7B45C] transition shadow-lg shadow-[#C9A24B]/10"
                >
                  Preview
                  <span>↗</span>
                </Link>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* PAGE */}
      <main className="relative z-10 mx-auto max-w-7xl px-3 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-16">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[#100d0b]/65 backdrop-blur-2xl shadow-[0_30px_100px_rgba(0,0,0,.28)]">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -right-24 -top-28 w-80 h-80 rounded-full bg-[#C9A24B]/10 blur-3xl" />
            <div className="absolute left-1/3 bottom-[-160px] w-96 h-96 rounded-full bg-[#9C6B3C]/10 blur-3xl" />
          </div>

          <div className="relative px-5 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/25 bg-[#C9A24B]/[.06] px-3.5 py-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A24B] shadow-[0_0_12px_#C9A24B]" />
                <span
                  className="text-[9px] uppercase tracking-[.28em] text-[#C9A24B]"
                  style={{ fontFamily: "var(--font-mono-premium)" }}
                >
                  Curated design system
                </span>
              </div>

              <h1
                className="mt-6 text-5xl sm:text-6xl lg:text-7xl leading-[.88] font-semibold tracking-[-.03em] text-[#F7F0E7]"
                style={{ fontFamily: "var(--font-display-premium)" }}
              >
                Give your menu
                <span className="block italic text-[#C9A24B]">
                  a distinct character.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-sm sm:text-base leading-7 text-[#B7AAA0]">
                Choose a complete visual direction for your restaurant. Every
                template controls atmosphere, typography, color, spacing, and
                presentation — so your menu feels designed rather than assembled.
              </p>
            </div>

            <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3 text-[#9C9086]">
                <span
                  className="text-2xl text-[#E7D7C1]"
                  style={{ fontFamily: "var(--font-display-premium)" }}
                >
                  {TEMPLATES.length}
                </span>
                <span className="text-xs">curated directions</span>
              </div>

              <span className="hidden sm:block w-px h-5 bg-white/10" />

              <div className="flex flex-wrap gap-2">
                {categories.slice(0, 5).map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full border border-white/10 bg-white/[.035] px-3 py-1.5 text-[9px] uppercase tracking-wider text-[#9E9187]"
                    style={{ fontFamily: "var(--font-mono-premium)" }}
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* MESSAGE */}
        {message && (
          <div
            className={`mt-5 mx-auto max-w-2xl rounded-2xl border px-5 py-4 text-sm text-center backdrop-blur-xl ${
              message.startsWith("Template applied")
                ? "bg-emerald-950/45 border-emerald-700/30 text-emerald-300"
                : message.startsWith("This template")
                  ? "bg-[#C9A24B]/10 border-[#C9A24B]/25 text-[#D8B96A]"
                  : "bg-red-950/45 border-red-700/30 text-red-300"
            }`}
          >
            {message}
          </div>
        )}

        {/* COLLECTION */}
        <section className="mt-12 sm:mt-16">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-6">
            <div>
              <p
                className="text-[9px] uppercase tracking-[.3em] text-[#C9A24B]"
                style={{ fontFamily: "var(--font-mono-premium)" }}
              >
                The collection
              </p>

              <h2
                className="mt-2 text-3xl sm:text-4xl text-[#F4ECE2]"
                style={{ fontFamily: "var(--font-display-premium)" }}
              >
                Find the atmosphere that fits.
              </h2>
            </div>

            <p className="max-w-md text-xs sm:text-sm leading-6 text-[#91857B] lg:text-right">
              Preview each direction before applying it. Your existing menu
              content stays intact — only the visual language changes.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 lg:gap-7">
            {TEMPLATES.map((template) => {
              const isActive = currentTemplate === template.id;
              const isSaving = saving === template.id;

              return (
                <article
                  key={template.id}
                  className={`group relative rounded-[26px] overflow-hidden transition-all duration-500 ${
                    isActive
                      ? "ring-1 ring-[#C9A24B]/80 shadow-[0_25px_80px_rgba(201,162,75,.10)]"
                      : "hover:-translate-y-1 hover:shadow-[0_30px_90px_rgba(0,0,0,.35)]"
                  }`}
                >
                  <div className="h-full border border-white/[.10] bg-[#130f0d]/82 backdrop-blur-xl">
                    <div className="relative h-[290px] sm:h-[330px] overflow-hidden">
                      {template.bgImage ? (
                        <img
                          src={template.bgImage}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-[#17120F]" />
                      )}

                      <div className="absolute inset-0 bg-black/42" />
                      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.82)_0%,rgba(0,0,0,.38)_58%,rgba(0,0,0,.18)_100%)]" />
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.25),transparent_35%,rgba(0,0,0,.62))]" />

                      <div className="relative z-10 h-full p-5 sm:p-7 flex items-center">
                        <div className="w-full max-w-[570px] rounded-[22px] border border-white/10 bg-black/[.16] backdrop-blur-[2px] px-5 sm:px-8 py-6 shadow-2xl">
                          <div className="flex items-center justify-between gap-4">
                            <span
                              className="text-[9px] uppercase tracking-[.28em]"
                              style={{
                                color: template.mutedColor,
                                fontFamily: "var(--font-mono-premium)",
                              }}
                            >
                              {template.category}
                            </span>

                            <span
                              className="w-10 h-px opacity-60"
                              style={{ backgroundColor: template.accentColor }}
                            />
                          </div>

                          <h3
                            className="mt-4 text-3xl sm:text-4xl leading-none font-semibold tracking-tight"
                            style={{
                              color: template.textColor,
                              fontFamily: "var(--font-display-premium)",
                            }}
                          >
                            {template.name}
                          </h3>

                          <p
                            className="mt-2 text-xs italic"
                            style={{
                              color: template.mutedColor,
                              fontFamily: "var(--font-display-premium)",
                            }}
                          >
                            {template.tagline}
                          </p>

                          <div className="mt-6 space-y-3">
                            {template.sampleItems.slice(0, 3).map((item, idx) => (
                              <div key={`${template.id}-${idx}`}>
                                <div className="flex items-baseline gap-3">
                                  <span
                                    className="text-sm font-semibold"
                                    style={{ color: template.textColor }}
                                  >
                                    {item.name}
                                  </span>

                                  <span
                                    className="flex-1 border-b border-dotted opacity-30"
                                    style={{ borderColor: template.accentColor }}
                                  />

                                  <span
                                    className="text-sm font-semibold"
                                    style={{ color: template.accentColor }}
                                  >
                                    {item.price} DT
                                  </span>
                                </div>

                                <p
                                  className="mt-1 text-[10px]"
                                  style={{ color: template.mutedColor }}
                                >
                                  {item.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div
                        className="absolute top-5 left-5 w-8 h-8 border-t border-l opacity-50"
                        style={{ borderColor: template.accentColor }}
                      />

                      <div
                        className="absolute bottom-5 right-5 w-8 h-8 border-b border-r opacity-50"
                        style={{ borderColor: template.accentColor }}
                      />

                      {isActive && (
                        <div className="absolute top-5 right-5 z-20 inline-flex items-center gap-2 rounded-full bg-[#C9A24B] px-3.5 py-2 text-[9px] font-bold uppercase tracking-[.16em] text-[#17110A] shadow-xl">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#17110A]" />
                          Active
                        </div>
                      )}
                    </div>

                    <div className="p-5 sm:p-7">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className="text-2xl text-[#F2EAE0]"
                              style={{ fontFamily: "var(--font-display-premium)" }}
                            >
                              {template.name}
                            </h3>

                            <span
                              className="text-[8px] uppercase tracking-[.18em] px-2 py-1 rounded-full border"
                              style={{
                                color: template.accentColor,
                                borderColor: `${template.accentColor}35`,
                                backgroundColor: `${template.accentColor}0D`,
                                fontFamily: "var(--font-mono-premium)",
                              }}
                            >
                              {template.category}
                            </span>
                          </div>

                          <p className="mt-2 max-w-xl text-xs sm:text-sm leading-6 text-[#958980]">
                            {template.description}
                          </p>
                        </div>

                        <div
                          className="hidden sm:block w-11 h-11 rounded-xl shrink-0 border"
                          style={{
                            borderColor: `${template.accentColor}40`,
                            background: `linear-gradient(135deg, ${template.accentColor}20, transparent)`,
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => applyTemplate(template.id)}
                        disabled={isSaving || applying || isActive}
                        className={`mt-6 w-full h-12 rounded-xl font-semibold text-xs tracking-wide transition-all ${
                          isActive
                            ? "border border-[#C9A24B]/25 bg-[#C9A24B]/[.07] text-[#C9A24B]"
                            : "bg-[#C9A24B] text-[#15100A] hover:bg-[#D8B45D] hover:shadow-[0_12px_35px_rgba(201,162,75,.16)] active:scale-[.99]"
                        } disabled:opacity-60`}
                      >
                        {isSaving ? (
                          <span className="inline-flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            Applying design…
                          </span>
                        ) : isActive ? (
                          "✓ Currently applied"
                        ) : (
                          `Apply ${template.name}`
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        {menuId && (
          <section className="mt-12 sm:mt-16 rounded-[26px] border border-white/10 bg-[#100d0b]/65 backdrop-blur-2xl px-5 sm:px-8 py-7 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <p
                className="text-[9px] uppercase tracking-[.28em] text-[#C9A24B]"
                style={{ fontFamily: "var(--font-mono-premium)" }}
              >
                Ready to see it live?
              </p>

              <h3
                className="mt-2 text-2xl text-[#F3EAE0]"
                style={{ fontFamily: "var(--font-display-premium)" }}
              >
                Preview your menu in its new identity.
              </h3>
            </div>

            <Link
              href={`/menu/${menuId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 rounded-xl border border-[#C9A24B]/35 bg-[#C9A24B]/[.08] px-5 py-3 text-xs font-semibold text-[#D7B35C] hover:bg-[#C9A24B]/[.14] transition"
            >
              Open live menu
              <span>↗</span>
            </Link>
          </section>
        )}

        <footer className="py-10 text-center">
          <span
            className="text-[8px] uppercase tracking-[.3em] text-[#675D56]"
            style={{ fontFamily: "var(--font-mono-premium)" }}
          >
            Ember · Curated menu systems
          </span>
        </footer>
      </main>

      <style jsx global>{`
        html {
          background: #0a0807;
        }

        body {
          margin: 0;
          background: #0a0807;
        }

        ::selection {
          background: rgba(201, 162, 75, 0.28);
          color: #fff8ed;
        }

        @media (prefers-reduced-motion: reduce) {
          * {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}