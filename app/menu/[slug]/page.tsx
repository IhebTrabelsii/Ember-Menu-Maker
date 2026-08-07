"use client";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

import {
  resolveTemplate,
  DEFAULT_TEXT_COLORS,
  ROYAL,
  FONTS,
  DIETARY_ICONS,
} from "../constants/templates";

import NoirAtelierTemplate from './templates/NoirAtelierTemplate';
import { Icon,IconName  } from "../components/Icon";
import { Reveal } from "../components/Reveal";
import { MiniDiamond } from "../components/Ornaments";
import HarvestStoneTemplate from '@/app/menu/[slug]/templates/HarvestStoneTemplate';
import OsteriaRossoTemplate from '@/app/menu/[slug]/templates/OsteriaRossoTemplate';
import { RoyalGoldTemplate, GenericTemplate, MahoganyTemplate } from "./templates";
import TemplateSwitcher from "./TemplateSwitcher";
import MenuPDF from "@/app/dashboard/components/MenuPDF";
import OrnateRoyalTemplate from './templates/OrnateRoyalTemplate';
import { ModernBistroTemplate } from "./templates/ModernBistroTemplate";
import LumiereTemplate from './templates/LumiereTemplate';
// -----------------------------------------------------------------------------
// SUPABASE
// -----------------------------------------------------------------------------

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

type MenuItem = {
  id: string;
  name: string;
  description?: string | null;
  price: number | string;
  image_url?: string | null;
  display_order?: number | null;
  category_id: string;

  is_available?: boolean | null;
  is_chef_special?: boolean | null;
  is_popular?: boolean | null;
  dietary_tags?: string[] | null;
};

type Category = {
  id: string;
  name: string;
  display_order?: number | null;
  menu_items: MenuItem[];
};

type MenuRecord = {
  id: string;
  profile_id?: string | null;
  template_style?: string | null;
  primary_color?: string | null;
  accent_color?: string | null;
  logo_url?: string | null;
  shop_name?: string | null;
  shop_description?: string | null;
  is_public?: boolean | null;
  language?: string | null;
  layout_style?: string | null;
  font_family?: string | null;
  font_size?: string | null;
};

type DisplayMode = "list" | "grid" | "card";
type ColorMode = "ambient" | "light";

// Templates now hardcode their own palettes internally. This is the single
// static color set still handed to the handful of templates whose props
// require a `colors` object — it is never edited at runtime anymore, so
// there is no state, no save, and no customizer UI for it.
const STATIC_COLORS = DEFAULT_TEXT_COLORS;

// -----------------------------------------------------------------------------
// MAIN COMPONENT
// -----------------------------------------------------------------------------

export default function MenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  // ---------------------------------------------------------------------------
  // STATE
  // ---------------------------------------------------------------------------

  const [menu, setMenu] = useState<MenuRecord | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isOwner, setIsOwner] = useState(false);

  const [displayMode, setDisplayMode] =
    useState<DisplayMode>("list");

  const [colorMode, setColorMode] =
    useState<ColorMode>("ambient");

  const [searchQuery, setSearchQuery] = useState("");
  const [dietaryFilter, setDietaryFilter] =
    useState<string | null>(null);

  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [tableNumber, setTableNumber] = useState("");

  const [savingVisibility, setSavingVisibility] =
    useState(false);

  // Side tools panel — always visible on desktop (lg+), a slide-in drawer
  // on smaller screens.
  const [toolsOpen, setToolsOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // LOAD MENU
  // -----------------------------------------------------------------------------

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // -----------------------------------------------------------------------
      // LOAD MENU
      // -----------------------------------------------------------------------

      const {
        data: menuData,
        error: menuError,
      } = await supabase
        .from("menus")
        .select("*")
        .eq("id", slug)
        .maybeSingle();

      if (menuError) {
        throw menuError;
      }

      if (!menuData) {
        throw new Error("Menu not found.");
      }

      const typedMenu = menuData as MenuRecord;

      // -----------------------------------------------------------------------
      // LOAD CATEGORIES + MENU ITEMS
      // -----------------------------------------------------------------------

      const {
        data: categoryData,
        error: categoryError,
      } = await supabase
        .from("categories")
        .select(`
          id,
          name,
          display_order,
          menu_items (
            id,
            name,
            description,
            price,
            image_url,
            is_available,
            display_order,
            category_id
          )
        `)
        .eq("menu_id", slug)
        .order("display_order", {
          ascending: true,
        });

      if (categoryError) {
        throw categoryError;
      }

      // -----------------------------------------------------------------------
      // NORMALIZE DATA
      // -----------------------------------------------------------------------

      const normalized: Category[] =
        ((categoryData || []) as any[]).map((category) => ({
          id: category.id,
          name: category.name,
          display_order: category.display_order,

          menu_items: (
            category.menu_items || []
          )
            .filter(
              (item: MenuItem) =>
                item.is_available !== false,
            )
            .sort(
              (a: MenuItem, b: MenuItem) =>
                (a.display_order ?? 0) -
                (b.display_order ?? 0),
            ),
        }));

      // -----------------------------------------------------------------------
      // CURRENT USER
      // -----------------------------------------------------------------------

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const owner = Boolean(
        user && typedMenu.profile_id === user.id,
      );

      // -----------------------------------------------------------------------
      // SAVE STATE
      // -----------------------------------------------------------------------

      setMenu(typedMenu);
      setCategories(normalized);
      setIsOwner(owner);
    } catch (err) {
      console.error("Menu loading error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load menu.",
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  // ---------------------------------------------------------------------------
  // INITIAL LOAD
  // ---------------------------------------------------------------------------

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  // ---------------------------------------------------------------------------
  // TOGGLE VISIBILITY
  // ---------------------------------------------------------------------------

  const toggleVisibility = useCallback(async () => {
    if (!menu) return;

    setSavingVisibility(true);

    try {
      const next = !menu.is_public;

      const {
        error: updateError,
      } = await supabase
        .from("menus")
        .update({
          is_public: next,
        })
        .eq("id", menu.id);

      if (updateError) {
        throw updateError;
      }

      setMenu((current) =>
        current
          ? {
              ...current,
              is_public: next,
            }
          : current,
      );
    } catch (err) {
      console.error(
        "Visibility update error:",
        err,
      );
    } finally {
      setSavingVisibility(false);
    }
  }, [menu]);

  // ---------------------------------------------------------------------------
  // TABLE NUMBER
  // ---------------------------------------------------------------------------

  const handleTableNumberChange = useCallback(
    (value: string) => {
      setTableNumber(
        value
          .replace(/[^0-9]/g, "")
          .slice(0, 4),
      );
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // TEMPLATE
  // ---------------------------------------------------------------------------

  const templateConfig = resolveTemplate(
    menu?.template_style,
  );

const hasFullTemplate = templateConfig.implemented;
  const isArabic = menu?.language === "ar";

  const isPrivateForViewer = Boolean(
    menu &&
      !menu.is_public &&
      !isOwner,
  );

  // ---------------------------------------------------------------------------
  // DIETARY TAGS
  // ---------------------------------------------------------------------------

  const availableDietaryTags = useMemo(() => {
    const tags = new Set<string>();

    categories.forEach((category) => {
      category.menu_items.forEach((item) => {
        (item.dietary_tags || []).forEach(
          (tag) => tags.add(tag),
        );
      });
    });

    return Array.from(tags).filter(
      (tag) => DIETARY_ICONS[tag],
    );
  }, [categories]);

  // ---------------------------------------------------------------------------
  // FILTERED CATEGORIES
  // ---------------------------------------------------------------------------

  const filteredCategories = useMemo(() => {
    const query =
      searchQuery.trim().toLowerCase();

    return categories
      .map((category) => {
        const items =
          category.menu_items.filter((item) => {
            const matchesSearch =
              !query ||
              item.name
                .toLowerCase()
                .includes(query) ||
              (item.description || "")
                .toLowerCase()
                .includes(query) ||
              category.name
                .toLowerCase()
                .includes(query);

            const matchesDiet =
              !dietaryFilter ||
              (item.dietary_tags || []).includes(
                dietaryFilter,
              );

            return (
              matchesSearch &&
              matchesDiet
            );
          });

        return {
          ...category,
          menu_items: items,
        };
      })
      .filter(
        (category) =>
          category.menu_items.length > 0,
      );
  }, [
    categories,
    searchQuery,
    dietaryFilter,
  ]);

  const isFiltering =
    Boolean(searchQuery.trim()) ||
    Boolean(dietaryFilter);

  // ---------------------------------------------------------------------------
  // TOTAL DISHES
  // ---------------------------------------------------------------------------

  const totalDishes =
    categories.reduce(
      (total, category) =>
        total +
        category.menu_items.length,
      0,
    );

  const filteredDishes =
    filteredCategories.reduce(
      (total, category) =>
        total +
        category.menu_items.length,
      0,
    );

  // ---------------------------------------------------------------------------
  // PAGINATION
  // ---------------------------------------------------------------------------

  const pages = useMemo(() => {
    const result: Array<
      | { type: "cover" }
      | {
          type: "content";
          categories: Category[];
        }
    > = [{ type: "cover" }];

    const ITEMS_PER_PAGE = 8;

    let current: Category[] = [];
    let currentCount = 0;

    const flush = () => {
      if (!current.length) return;

      result.push({
        type: "content",
        categories: current,
      });

      current = [];
      currentCount = 0;
    };

    filteredCategories.forEach(
      (category) => {
        if (!category.menu_items.length) {
          return;
        }

        if (
          currentCount +
            category.menu_items.length >
            ITEMS_PER_PAGE &&
          current.length
        ) {
          flush();
        }

        current.push(category);

        currentCount +=
          category.menu_items.length;
      },
    );

    flush();

    return result;
  }, [filteredCategories]);

  // ---------------------------------------------------------------------------
  // RESET PAGE WHEN FILTER CHANGES
  // ---------------------------------------------------------------------------

  useEffect(() => {
    setCurrentPageIndex(0);
  }, [
    searchQuery,
    dietaryFilter,
  ]);

  // ---------------------------------------------------------------------------
  // LOADING
  // ---------------------------------------------------------------------------

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center relative overflow-hidden"
        style={{
          background: ROYAL.bg,
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/templates/templateBG.jpg')",
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "rgba(5,4,3,.78)",
          }}
        />

        <div className="relative z-10 text-center">
          <div
            className="mx-auto w-16 h-16 flex items-center justify-center animate-pulse"
            style={{
              border: `1px solid ${ROYAL.gold}`,
              color: ROYAL.gold,
              fontFamily: FONTS.display,
              fontSize: 24,
            }}
          >
            ◆
          </div>

          <p
            className="mt-5"
            style={{
              color: ROYAL.muted,
              fontFamily: FONTS.ui,
              fontSize: 10,
              letterSpacing: ".28em",
              textTransform: "uppercase",
            }}
          >
            Preparing your menu
          </p>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // ERROR
  // ---------------------------------------------------------------------------

  if (error || !menu) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
        style={{
          background: ROYAL.bg,
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/templates/templateBG.jpg')",
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "rgba(5,4,3,.82)",
          }}
        />

        <div
          className="relative z-10 max-w-md w-full p-8 text-center rounded-2xl"
          style={{
            background:
              "rgba(17,13,11,.92)",
            border: `1px solid ${ROYAL.border}`,
            boxShadow:
              "0 30px 80px rgba(0,0,0,.5)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div
            className="text-3xl"
            style={{
              color: ROYAL.gold,
            }}
          >
            ◆
          </div>

          <h1
            className="mt-5"
            style={{
              color: ROYAL.ivory,
              fontFamily: FONTS.display,
            }}
          >
            Menu Unavailable
          </h1>

          <p
            className="mt-3"
            style={{
              color: ROYAL.muted,
              fontFamily: FONTS.accent,
              fontSize: 17,
            }}
          >
            {error ||
              "This menu could not be found."}
          </p>

          <Link
            href="/dashboard"
            className="inline-flex mt-7 px-5 py-2.5 rounded-lg"
            style={{
              background: ROYAL.gold,
              color: ROYAL.bg,
              fontFamily: FONTS.ui,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // PRIVATE MENU
  // ---------------------------------------------------------------------------

  if (isPrivateForViewer) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
        style={{
          background: ROYAL.bg,
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/templates/templateBG.jpg')",
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "rgba(5,4,3,.82)",
          }}
        />

        <div
          className="relative z-10 max-w-md w-full p-8 text-center rounded-2xl"
          style={{
            background:
              "rgba(17,13,11,.92)",
            border: `1px solid ${ROYAL.border}`,
            boxShadow:
              "0 30px 80px rgba(0,0,0,.5)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div
            className="mx-auto w-14 h-14 rounded-full flex items-center justify-center"
            style={{
              background:
                "rgba(229,190,99,.08)",
              color: ROYAL.gold,
            }}
          >
            <Icon
              name="lock"
              className="w-6 h-6"
            />
          </div>

          <h1
            className="mt-5"
            style={{
              color: ROYAL.ivory,
              fontFamily: FONTS.display,
            }}
          >
            This Menu Is Private
          </h1>

          <p
            className="mt-3"
            style={{
              color: ROYAL.muted,
              fontFamily: FONTS.accent,
              fontSize: 17,
            }}
          >
            The owner hasn&apos;t published
            this menu yet. Check back soon.
          </p>

          <Link
            href="/"
            className="inline-flex mt-7 px-5 py-2.5 rounded-lg"
            style={{
              background: ROYAL.gold,
              color: ROYAL.bg,
              fontFamily: FONTS.ui,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Back to Ember
          </Link>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // SIDE TOOLS PANEL — every interactive control lives here now: search,
  // view mode, ambience, dietary filters, table number, pagination, and
  // (for the owner) publish/refresh/template/PDF controls. It is a sticky
  // column on desktop and a slide-in drawer everywhere narrower.
  // ===========================================================================

  const toolSectionStyle: React.CSSProperties = {
    background:
      "linear-gradient(145deg,rgba(21,15,11,.94),rgba(9,7,6,.91))",
    border: `1px solid ${ROYAL.border}`,
    backdropFilter: "blur(20px)",
  };

  const toolLabelStyle: React.CSSProperties = {
    color: ROYAL.gold,
    fontFamily: FONTS.ui,
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: ".22em",
    textTransform: "uppercase",
  };

  const toolsPanel = (
    <>
      {/* MOBILE HEADER ROW */}
      <div className="flex items-center justify-between lg:hidden">
        <span style={toolLabelStyle}>Menu Tools</span>

        <button
          type="button"
          onClick={() => setToolsOpen(false)}
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            color: ROYAL.muted,
            background: "rgba(255,255,255,.04)",
            border: "1px solid rgba(229,190,99,.14)",
          }}
          aria-label="Close menu tools"
        >
          ✕
        </button>
      </div>

      {/* BROWSE */}

      <div
        className="rounded-2xl p-4 space-y-3.5"
        style={toolSectionStyle}
      >
        <div style={toolLabelStyle}>Browse</div>

        <div className="relative">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: ROYAL.muted }}
          />

          <input
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
            placeholder="Search our menu..."
            aria-label="Search the menu"
            className="w-full rounded-lg outline-none pl-9 pr-3 py-2.5 text-sm"
            style={{
              color: ROYAL.cream,
              background: "rgba(255,255,255,.035)",
              border: "1px solid rgba(229,190,99,.13)",
              fontFamily: FONTS.ui,
            }}
          />
        </div>

        <div
          className="flex rounded-lg overflow-hidden"
          style={{ border: "1px solid rgba(229,190,99,.14)" }}
        >
          {(["list", "grid", "card"] as DisplayMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setDisplayMode(mode)}
              className="flex-1 h-10 flex items-center justify-center gap-1.5 transition hover:bg-white/[.04]"
              style={{
                color:
                  displayMode === mode
                    ? ROYAL.gold
                    : ROYAL.muted,
                background:
                  displayMode === mode
                    ? "rgba(229,190,99,.10)"
                    : "transparent",
                fontFamily: FONTS.ui,
                fontSize: 10,
                textTransform: "capitalize",
              }}
              aria-label={`${mode} view`}
              aria-pressed={displayMode === mode}
            >
              <Icon name={mode} className="w-4 h-4" />
            </button>
          ))}
        </div>

        <div
          className="flex rounded-lg overflow-hidden"
          style={{ border: "1px solid rgba(229,190,99,.14)" }}
        >
          {(
            [
              { value: "ambient" as ColorMode, label: "Ambient", icon: "moon" as IconName },
              { value: "light" as ColorMode, label: "Light", icon: "sun" as IconName },
            ]
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setColorMode(option.value)}
              className="flex-1 h-10 flex items-center justify-center gap-2 transition hover:bg-white/[.04]"
              style={{
                color:
                  colorMode === option.value
                    ? ROYAL.gold
                    : ROYAL.muted,
                background:
                  colorMode === option.value
                    ? "rgba(229,190,99,.10)"
                    : "transparent",
                fontFamily: FONTS.ui,
                fontSize: 10,
                letterSpacing: ".05em",
              }}
              aria-pressed={colorMode === option.value}
            >
              <Icon name={option.icon} className="w-3.5 h-3.5" />
              {option.label}
            </button>
          ))}
        </div>

        {availableDietaryTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {availableDietaryTags.map((tag) => {
              const meta = DIETARY_ICONS[tag];
              const active = dietaryFilter === tag;

              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setDietaryFilter(active ? null : tag)
                  }
                  className="rounded-full px-3 py-1.5 text-xs transition"
                  style={{
                    color: active ? ROYAL.gold : ROYAL.muted,
                    background: active
                      ? "rgba(229,190,99,.11)"
                      : "rgba(12,9,7,.86)",
                    border: `1px solid ${
                      active
                        ? "rgba(229,190,99,.38)"
                        : "rgba(229,190,99,.12)"
                    }`,
                    fontFamily: FONTS.ui,
                  }}
                  aria-pressed={active}
                >
                  {meta.icon} {meta.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* TABLE */}

      <div
        className="rounded-2xl p-4 space-y-2.5"
        style={toolSectionStyle}
      >
        <div style={toolLabelStyle}>Table</div>

        <input
          value={tableNumber}
          onChange={(event) =>
            handleTableNumberChange(event.target.value)
          }
          placeholder="Enter your table number"
          aria-label="Table number"
          className="w-full rounded-lg outline-none px-3 py-2.5 text-sm text-center"
          style={{
            color: ROYAL.gold,
            background: "rgba(255,255,255,.025)",
            border: "1px solid rgba(229,190,99,.13)",
            fontFamily: FONTS.ui,
          }}
        />
      </div>

      {/* PAGINATION */}

      {hasFullTemplate && !isFiltering && pages.length > 1 && (
        <div
          className="rounded-2xl p-4 space-y-3"
          style={toolSectionStyle}
        >
          <div style={toolLabelStyle}>Pages</div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={currentPageIndex === 0}
              onClick={() =>
                setCurrentPageIndex((current) =>
                  Math.max(0, current - 1),
                )
              }
              className="w-10 h-10 rounded-full flex items-center justify-center transition hover:bg-white/[.05] disabled:opacity-30"
              style={{
                color: ROYAL.gold,
                background: "rgba(18,12,9,.9)",
                border: "1px solid rgba(229,190,99,.22)",
              }}
              aria-label="Previous page"
            >
              <Icon name="chevronLeft" />
            </button>

            <div
              className="flex items-center gap-2.5"
              style={{ fontFamily: FONTS.ui, color: ROYAL.muted }}
            >
              <strong
                style={{
                  color: ROYAL.gold,
                  fontFamily: FONTS.display,
                  fontSize: 19,
                }}
              >
                {String(currentPageIndex + 1).padStart(2, "0")}
              </strong>

              <i style={{ opacity: 0.35 }}>/</i>

              <span>{String(pages.length).padStart(2, "0")}</span>
            </div>

            <button
              type="button"
              disabled={currentPageIndex === pages.length - 1}
              onClick={() =>
                setCurrentPageIndex((current) =>
                  Math.min(pages.length - 1, current + 1),
                )
              }
              className="w-10 h-10 rounded-full flex items-center justify-center transition hover:bg-white/[.05] disabled:opacity-30"
              style={{
                color: ROYAL.gold,
                background: "rgba(18,12,9,.9)",
                border: "1px solid rgba(229,190,99,.22)",
              }}
              aria-label="Next page"
            >
              <Icon name="chevronRight" />
            </button>
          </div>
        </div>
      )}

      {/* OWNER TOOLS */}

      {isOwner && (
        <>
          <div
            className="rounded-2xl p-4 space-y-3"
            style={toolSectionStyle}
          >
            <div className="flex items-center justify-between">
              <div style={toolLabelStyle}>Manage</div>

              <div
                className="flex items-center gap-2 rounded-full px-2.5 py-1"
                style={{
                  color: ROYAL.muted,
                  background: "rgba(255,255,255,.025)",
                  border: "1px solid rgba(229,190,99,.12)",
                  fontFamily: FONTS.ui,
                  fontSize: 10,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: menu.is_public
                      ? "#72c98a"
                      : "#9a786d",
                    boxShadow: menu.is_public
                      ? "0 0 8px rgba(114,201,138,.7)"
                      : undefined,
                  }}
                />
                {menu.is_public ? "Public" : "Private"}
              </div>
            </div>

            <button
              type="button"
              onClick={toggleVisibility}
              disabled={savingVisibility}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition hover:bg-white/[.05] disabled:opacity-50"
              style={{
                color: ROYAL.cream,
                background: "rgba(255,255,255,.035)",
                border: "1px solid rgba(229,190,99,.17)",
                fontFamily: FONTS.ui,
              }}
            >
              <Icon
                name={menu.is_public ? "eyeOff" : "eye"}
                className="w-4 h-4"
              />
              {savingVisibility
                ? "Updating..."
                : menu.is_public
                  ? "Make Private"
                  : "Publish Menu"}
            </button>

            <button
              type="button"
              onClick={loadMenu}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition hover:bg-white/[.05]"
              style={{
                color: ROYAL.muted,
                background: "rgba(255,255,255,.025)",
                border: "1px solid rgba(229,190,99,.13)",
                fontFamily: FONTS.ui,
              }}
            >
              <Icon name="refresh" className="w-4 h-4" />
              Refresh
            </button>

            <Link
              href="/dashboard"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition hover:bg-white/[.05]"
              style={{
                color: ROYAL.muted,
                background: "rgba(255,255,255,.025)",
                border: "1px solid rgba(229,190,99,.13)",
                fontFamily: FONTS.ui,
              }}
            >
              Back to Dashboard
            </Link>
          </div>

          <div
            className="rounded-2xl p-4 space-y-3"
            style={toolSectionStyle}
          >
            <div style={toolLabelStyle}>Template</div>
            <TemplateSwitcher
              menuId={menu.id}
              currentTemplate={menu.template_style || "royalgold"}
            />
          </div>

          <div
            className="rounded-2xl p-4 space-y-3"
            style={toolSectionStyle}
          >
            <div style={toolLabelStyle}>Print &amp; Export</div>

            <p
              style={{
                color: ROYAL.muted,
                fontFamily: FONTS.accent,
                fontSize: 14,
                lineHeight: 1.4,
              }}
            >
              A4-ready PDF, styled to match {templateConfig.label}.
            </p>

            <MenuPDF
              menuId={menu.id}
              menuData={menu}
              categoriesData={categories}
              templateStyle={menu.template_style || "royalgold"}
              accentColor={ROYAL.gold}
              layoutStyle={menu.layout_style || "image-left"}
              fontFamily={menu.font_family || "Inter"}
              fontSize={menu.font_size || "16px"}
            />
          </div>
        </>
      )}
    </>
  );

  // ===========================================================================
  // MAIN PAGE
  // ===========================================================================

  return (
    <div
      className="min-h-screen relative"
      dir={isArabic ? "rtl" : "ltr"}
      style={{
        color: ROYAL.cream,
        fontFamily:
          menu.font_family ||
          (isArabic
            ? FONTS.arabic
            : FONTS.ui),
      }}
    >
      {/* ------------------------------------------------------------------- */}
      {/* GLOBAL BACKGROUND */}
      {/* ------------------------------------------------------------------- */}

      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 0,
          backgroundImage:
            "url('/templates/templateBG.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background:
            colorMode === "light"
              ? "linear-gradient(180deg, rgba(245,238,225,.72) 0%, rgba(20,14,10,.48) 45%, rgba(8,6,5,.78) 100%)"
              : "linear-gradient(180deg, rgba(5,4,3,.58) 0%, rgba(5,4,3,.72) 45%, rgba(4,3,2,.92) 100%)",
        }}
      />

      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 2,
          background:
            "radial-gradient(circle at 50% 15%, rgba(229,190,99,.12), transparent 34%), radial-gradient(circle at 15% 55%, rgba(142,42,59,.08), transparent 30%), radial-gradient(circle at 85% 65%, rgba(229,190,99,.06), transparent 28%)",
        }}
      />

      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 3,
          background:
            "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,.38) 100%)",
        }}
      />

      {/* ------------------------------------------------------------------- */}
      {/* HEADER — brand only; every control lives in the side tools panel */}
      {/* ------------------------------------------------------------------- */}

      <header className="sticky top-4 z-40 px-3 sm:px-5 lg:px-8 print:hidden">
        <div
          className="mx-auto max-w-[1300px] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3"
          style={{
            background:
              "linear-gradient(135deg, rgba(18,13,10,.92), rgba(7,5,4,.86))",
            border:
              "1px solid rgba(229,190,99,.24)",
            boxShadow:
              "0 20px 70px rgba(0,0,0,.48), inset 0 1px 0 rgba(255,255,255,.045)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter:
              "blur(8px)",
          }}
        >
          {/* BRAND */}

          <div className="flex items-center gap-3 px-1">
            <div
              className="w-9 h-9 flex items-center justify-center shrink-0"
              style={{
                border:
                  `1px solid ${ROYAL.gold}`,
                color: ROYAL.gold,
                fontSize: 13,
                boxShadow:
                  "0 0 20px rgba(229,190,99,.08)",
              }}
            >
              ◆
            </div>

            <div>
              <div
                className="max-w-[220px] truncate"
                style={{
                  color: ROYAL.ivory,
                  fontFamily: FONTS.display,
                  fontSize: 12,
                  letterSpacing: ".08em",
                }}
              >
                {menu.shop_name ||
                  "Restaurant"}
              </div>

              <div
                style={{
                  color: ROYAL.muted,
                  fontFamily: FONTS.ui,
                  fontSize: 8,
                  letterSpacing: ".22em",
                  marginTop: 2,
                }}
              >
                DIGITAL MENU
              </div>
            </div>
          </div>

          {/* TOOLS TOGGLE — mobile / tablet only */}

          <button
            type="button"
            onClick={() => setToolsOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 transition hover:bg-white/[.05]"
            style={{
              color: ROYAL.gold,
              background: "rgba(229,190,99,.08)",
              border: "1px solid rgba(229,190,99,.24)",
              fontFamily: FONTS.ui,
              fontSize: 11,
            }}
          >
            <Icon name="settings" className="w-4 h-4" />
            Tools
          </button>
        </div>
      </header>

      {/* ------------------------------------------------------------------- */}
      {/* UNIMPLEMENTED TEMPLATE NOTICE */}
      {/* ------------------------------------------------------------------- */}

      {isOwner && !hasFullTemplate && (
        <section className="relative z-20 max-w-[1300px] mx-auto px-3 sm:px-5 lg:px-8 pt-4 print:hidden">
          <div
            className="rounded-xl px-4 py-3 flex items-center gap-3 text-sm"
            style={{
              background:
                "rgba(229,190,99,.06)",
              border:
                "1px solid rgba(229,190,99,.2)",
              color: ROYAL.cream,
              fontFamily: FONTS.ui,
              backdropFilter: "blur(15px)",
            }}
          >
            <Icon
              name="sparkle"
              className="w-4 h-4 shrink-0"
              style={{
                color: ROYAL.gold,
              }}
            />

            <span>
              &ldquo;
              {templateConfig.label}
              &rdquo; doesn&apos;t have its own
              design yet, so diners are seeing a
              simple preview. Pick{" "}
              <strong>Royal Gold</strong> below for
              the full designed experience.
            </span>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* BODY — menu content + side tools panel */}
      {/* ------------------------------------------------------------------- */}

      <div className="relative z-10 mx-auto w-full max-w-[1300px] px-3 sm:px-5 lg:px-8 py-5 lg:py-10 flex flex-col lg:flex-row lg:items-start gap-6">
        {/* MENU CONTENT */}

        <main className="flex-1 min-w-0">
          {!hasFullTemplate ? (
            // --- FALLBACK: Generic Preview (for templates with implemented: false) ---
            <Reveal>
              <GenericTemplate
                menu={menu}
                categories={isFiltering ? filteredCategories : categories}
                colors={STATIC_COLORS}
                isArabic={isArabic}
              />
            </Reveal>
          ) : (
            // --- FULLY IMPLEMENTED TEMPLATES ---
            <Reveal key={currentPageIndex}>
              {templateConfig.id === "royalgold" && (
                <RoyalGoldTemplate
                  menu={menu}
                  categories={filteredCategories}
                  displayMode={displayMode}
                  pages={pages}
                  currentPageIndex={currentPageIndex}
                  isFiltering={isFiltering}
                  searchQuery={searchQuery}
                  filteredDishes={filteredDishes}
                  tableNumber={tableNumber}
                  totalDishes={totalDishes}
                />
              )}

              {templateConfig.id === "mahogany" && (
                <MahoganyTemplate
                  menu={menu}
                  categories={filteredCategories}
                  displayMode={displayMode}
                  pages={pages}
                  currentPageIndex={currentPageIndex}
                  isFiltering={isFiltering}
                  searchQuery={searchQuery}
                  filteredDishes={filteredDishes}
                  tableNumber={tableNumber}
                  totalDishes={totalDishes}
                />
              )}

              {templateConfig.id === "harvest-stone" && (
                <HarvestStoneTemplate
                  menu={menu}
                  categories={filteredCategories}
                  displayMode={displayMode}
                  pages={pages}
                  currentPageIndex={currentPageIndex}
                  isFiltering={isFiltering}
                  searchQuery={searchQuery}
                  filteredDishes={filteredDishes}
                  tableNumber={tableNumber}
                  totalDishes={totalDishes}
                />
              )}

              {templateConfig.id === "osteria-rosso" && (
                <OsteriaRossoTemplate
                  menu={menu}
                  categories={filteredCategories}
                  displayMode={displayMode}
                  pages={pages}
                  currentPageIndex={currentPageIndex}
                  isFiltering={isFiltering}
                  searchQuery={searchQuery}
                  filteredDishes={filteredDishes}
                  tableNumber={tableNumber}
                  totalDishes={totalDishes}
                />
              )}

              {templateConfig.id === "ornate-royal" && (
                <OrnateRoyalTemplate
                  menu={menu}
                  categories={filteredCategories}
                  displayMode={displayMode}
                  pages={pages}
                  currentPageIndex={currentPageIndex}
                  isFiltering={isFiltering}
                  searchQuery={searchQuery}
                  filteredDishes={filteredDishes}
                  tableNumber={tableNumber}
                  totalDishes={totalDishes}
                />
              )}

              {templateConfig.id === "noir-atelier" && (
                <NoirAtelierTemplate
                  menu={menu}
                  categories={filteredCategories}
                  colors={STATIC_COLORS}
                  displayMode={displayMode}
                  pages={pages}
                  currentPageIndex={currentPageIndex}
                  isFiltering={isFiltering}
                  searchQuery={searchQuery}
                  filteredDishes={filteredDishes}
                  tableNumber={tableNumber}
                  totalDishes={totalDishes}
                />
              )}

              {templateConfig.id === "modern-bistro" && (
                <ModernBistroTemplate
                  menu={menu}
                  categories={filteredCategories}
                  colors={STATIC_COLORS}
                  displayMode={displayMode}
                  pages={pages}
                  currentPageIndex={currentPageIndex}
                  isFiltering={isFiltering}
                  searchQuery={searchQuery}
                  filteredDishes={filteredDishes}
                  tableNumber={tableNumber}
                  totalDishes={totalDishes}
                />
              )}

              {templateConfig.id === "lumiere" && (
                <LumiereTemplate
                  menu={menu}
                  categories={filteredCategories}
                  displayMode={displayMode}
                  pages={pages}
                  currentPageIndex={currentPageIndex}
                  isFiltering={isFiltering}
                  searchQuery={searchQuery}
                  filteredDishes={filteredDishes}
                  tableNumber={tableNumber}
                  totalDishes={totalDishes}
                />
              )}
            </Reveal>
          )}
        </main>

        {/* SIDE TOOLS PANEL */}

        {toolsOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
            onClick={() => setToolsOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`fixed top-0 right-0 z-40 h-full w-[86vw] max-w-[320px] overflow-y-auto px-4 py-5 space-y-4 transition-transform duration-300 ease-out lg:static lg:z-10 lg:h-auto lg:w-[300px] lg:shrink-0 lg:translate-x-0 lg:px-0 lg:py-0 print:hidden ${
            toolsOpen ? "translate-x-0" : "translate-x-full"
          }`}
          style={{
            background: toolsOpen ? ROYAL.bg : "transparent",
          }}
          aria-label="Menu tools"
        >
          {toolsPanel}
        </aside>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* MOBILE TOOLS TRIGGER (floating) */}
      {/* ------------------------------------------------------------------- */}

      {!toolsOpen && (
        <button
          type="button"
          onClick={() => setToolsOpen(true)}
          className="lg:hidden fixed bottom-6 right-5 z-30 w-14 h-14 rounded-full flex items-center justify-center print:hidden"
          style={{
            background: ROYAL.gold,
            color: ROYAL.bg,
            boxShadow: "0 14px 34px rgba(0,0,0,.4)",
          }}
          aria-label="Open menu tools"
        >
          <Icon name="settings" className="w-5 h-5" />
        </button>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* FOOTER */}
      {/* ------------------------------------------------------------------- */}

      <footer
        className="relative z-10 py-10 text-center print:hidden"
        style={{
          borderTop:
            "1px solid rgba(229,190,99,.08)",
        }}
      >
        <div
          className="flex items-center justify-center gap-3"
          style={{
            color: ROYAL.muted,
            fontFamily: FONTS.ui,
            fontSize: 8,
            letterSpacing: ".28em",
            textTransform: "uppercase",
          }}
        >
          <MiniDiamond />

          <span>
            {menu.shop_name ||
              "Restaurant"}
          </span>

          <MiniDiamond />
        </div>
      </footer>

      {/* ------------------------------------------------------------------- */}
      {/* GLOBAL STYLES */}
      {/* ------------------------------------------------------------------- */}

      <style jsx global>{`
        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: #090706;
        }

        ::selection {
          background: ${ROYAL.gold};
          color: ${ROYAL.bg};
        }

        .royal-page {
          width: 100%;
          min-height: 720px;
          border-radius: 4px;
          isolation: isolate;
        }

        @media (min-width: 768px) {
          .royal-page {
            min-height: 880px;
          }
        }

        @media (min-width: 1024px) {
          .royal-page {
            min-height: 1050px;
          }
        }

        input::placeholder {
          color: ${ROYAL.mutedDark};
          opacity: 1;
        }

        button,
        input {
          font-family: inherit;
        }

        button:focus-visible,
        input:focus-visible {
          outline: 1px solid ${ROYAL.gold};
          outline-offset: 2px;
        }

        img {
          max-width: 100%;
        }

        @media (max-width: 767px) {
          .royal-page {
            border-radius: 3px;
          }
        }

        @media print {
          body {
            background: white !important;
          }

          .royal-page {
            box-shadow: none !important;
            break-inside: avoid;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
            animation-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}