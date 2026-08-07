// app/menu/[slug]/templates/OsteriaRossoTemplate.tsx
"use client";
//
// OSTERIA ROSSO — a trattoria-ticket menu built around the red gingham /
// weathered oak photograph. The cloth drapes the top-right corner of the
// source image, so every block of content lives in the open wood on the
// left two-thirds; nothing is ever laid over the checked fabric.
//
// SETUP
// 1) Drop the background photo at /public/templates/osteria-rosso.png
//    (native size 1083×724 — keep that file untouched so the crop below
//    stays lossless; do not upscale or re-encode it).
// 2) This file is fully self-contained: no imports beyond React, so it
//    drops straight into the same folder as your other *_Template.tsx
//    files without needing the shared Icon/Reveal/Ornament helpers.
//
// PRINT NOTE
// This page is meant to be printed, so its frame is content-driven height
// (no fixed aspect ratio, no internal scroll) — every item on the page
// pushes the page taller instead of being clipped or scrolled.
//
// COLORS
// Fully hardcoded to the photograph below (see PALETTE) — there is no
// external colors prop or customizer. If you want a different look you
// edit PALETTE directly in this file.
//
import React from "react";

// ============================================================
// DATA CONTRACT — matches the shape used by the existing templates
// ============================================================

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

type DisplayMode = "list" | "grid" | "card";

type MenuPage = { type: "cover" } | { type: "content"; categories: Category[] };

// ============================================================
// DESIGN TOKENS — pulled straight from the photograph, hardcoded
// ============================================================

const INK = "#2a1810"; // deep roasted-wood shadow, used for card fills
const CREAM = "#f6ecda"; // tablecloth-white / ticket paper
const RED = "#a52422"; // gingham red
const RED_DEEP = "#6f1712";
const CREAM_MUTED = "rgba(246,236,218,.66)";

const PALETTE = {
  category: CREAM,
  price: "#e2b45e", // warm brass, reads like a stamped ticket price
  itemName: CREAM,
  description: CREAM_MUTED,
  metadata: "rgba(246,236,218,.55)",
  shopName: CREAM,
  red: RED,
  redDeep: RED_DEEP,
};

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,500&family=Caveat:wght@500;700&family=Space+Mono:wght@400;700&display=swap');";

const FONT_DISPLAY = "'Fraunces', 'Georgia', serif";
const FONT_SCRIPT = "'Caveat', cursive";
const FONT_MONO = "'Space Mono', ui-monospace, monospace";

// ============================================================
// SMALL SHARED PIECES
// ============================================================

/** A short dashed rule — the recurring "stitch" motif of the whole template. */
function StitchLine({
  className = "",
  color = "rgba(246,236,218,.3)",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <div
      className={className}
      style={{
        height: 0,
        borderTop: `2px dashed ${color}`,
        opacity: 0.9,
      }}
    />
  );
}

/** Round stamp used for the logo / initial on the cover. */
function StampMark({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{
        width: 84,
        height: 84,
        borderRadius: "999px",
        border: `2px dashed ${RED}`,
      }}
    >
      <div
        className="flex items-center justify-center"
        style={{
          width: 66,
          height: 66,
          borderRadius: "999px",
          border: `1px solid rgba(246,236,218,.4)`,
          color: CREAM,
          fontFamily: FONT_DISPLAY,
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 26,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function ItemBadges({ item }: { item: MenuItem }) {
  const badges: string[] = [];
  if (item.is_chef_special) badges.push("Chef's Pick");
  if (item.is_popular) badges.push("Popular");
  (item.dietary_tags || []).forEach((t) => badges.push(t));
  if (!badges.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {badges.map((b, i) => (
        <span
          key={i}
          style={{
            fontFamily: FONT_MONO,
            fontSize: 9.5,
            letterSpacing: ".08em",
            textTransform: "uppercase",
            color: RED,
            border: `1px solid ${RED}`,
            borderRadius: 3,
            padding: "2px 7px",
            background: "rgba(165,36,34,.08)",
          }}
        >
          {b}
        </span>
      ))}
    </div>
  );
}

// ============================================================
// PAGE FRAME
// ============================================================
// Height is content-driven (no fixed aspectRatio, no internal scroll) so a
// long category list simply makes the page taller instead of clipping or
// scrolling — required for this to print cleanly.

function OsteriaPageFrame({
  children,
  pageNumber,
  totalPages,
}: {
  children: React.ReactNode;
  pageNumber?: number;
  totalPages?: number;
}) {
  return (
    <article
      className="relative w-full overflow-hidden"
      style={{
        minHeight: 640,
        background: INK,
        boxShadow: "0 22px 60px rgba(0,0,0,.45)",
      }}
    >
      <style>{FONT_IMPORT}</style>

      {/* BACKGROUND PHOTOGRAPH — native 1083×724, cover-fit with no distortion.
          Stretches to whatever height the content below establishes. */}
      <img
        src="/templates/osteria-rosso.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover pointer-events-none select-none"
        loading="eager"
        draggable={false}
      />

      {/* Gentle left-side scrim so type sits comfortably on the wood grain
          without ever touching the gingham cloth at top-right */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(100deg, rgba(15,7,4,.62) 0%, rgba(15,7,4,.42) 38%, rgba(15,7,4,.08) 62%, transparent 74%)",
          zIndex: 1,
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,.28) 0%, transparent 16%, transparent 82%, rgba(0,0,0,.34) 100%)",
          zIndex: 1,
        }}
      />

      {/* Tablecloth-hem border, inset, dashed like a stitched seam */}
      <div
        className="absolute inset-[16px] md:inset-[22px] pointer-events-none"
        style={{ border: `1.5px dashed rgba(246,236,218,.28)`, zIndex: 2 }}
      />

      {/* CONTENT — left-anchored, ~60% width, clear of the cloth.
          Normal document flow (not absolute/scrolling) so this div's
          height is what determines the whole page's height. */}
      <div className="relative" style={{ zIndex: 4 }}>
        <div
          className="px-7 py-10 md:px-10 md:py-12"
          style={{ width: "min(640px, 62%)", minWidth: "260px" }}
        >
          {children}
        </div>
      </div>

      {/* FOOTER — ticket stub, bottom-left */}
      {pageNumber && totalPages && (
        <div
          className="absolute z-20 hidden md:flex items-center gap-2 pointer-events-none"
          style={{ left: "clamp(24px,4vw,40px)", bottom: "clamp(16px,3vh,28px)" }}
        >
          <span style={{ width: 6, height: 6, background: RED, display: "inline-block" }} />
          <span
            style={{
              color: PALETTE.metadata,
              fontFamily: FONT_MONO,
              fontSize: 11,
              letterSpacing: ".08em",
            }}
          >
            No. {String(pageNumber).padStart(2, "0")}/{String(totalPages).padStart(2, "0")}
          </span>
        </div>
      )}
    </article>
  );
}

// ============================================================
// CATEGORY HEADER — a stitched "swing tag"
// ============================================================

function OsteriaCategoryHeader({ category }: { category: Category }) {
  return (
    <header className="relative mb-6">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden
          style={{
            width: 9,
            height: 9,
            borderRadius: "999px",
            border: `1.5px solid ${PALETTE.price}`,
          }}
        />
        <h2
          style={{
            color: PALETTE.category,
            fontFamily: FONT_DISPLAY,
            fontSize: "clamp(24px,3.2vw,34px)",
            fontWeight: 600,
            letterSpacing: ".01em",
            textShadow: "0 3px 14px rgba(0,0,0,.8)",
          }}
        >
          {category.name}
        </h2>
      </div>
      <StitchLine className="mt-3 w-full" />
    </header>
  );
}

// ============================================================
// MENU ITEM — kitchen-ticket row
// ============================================================

function OsteriaMenuItem({
  item,
  mode,
}: {
  item: MenuItem;
  mode: DisplayMode;
}) {
  const imageSizeClass =
    mode === "grid" ? "w-full aspect-[4/3]" : mode === "card" ? "w-full aspect-[16/9]" : "w-[64px] h-[64px]";

  const image = item.image_url ? (
    <div
      className={`relative overflow-hidden shrink-0 ${imageSizeClass}`}
      style={{ border: `1.5px dashed rgba(246,236,218,.35)`, borderRadius: 3 }}
    >
      <img
        src={item.image_url}
        alt={item.name}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover"
        draggable={false}
      />
    </div>
  ) : mode !== "list" ? (
    <div
      className={`relative shrink-0 flex items-center justify-center ${imageSizeClass}`}
      style={{
        border: `1.5px dashed rgba(246,236,218,.25)`,
        borderRadius: 3,
        background: "rgba(246,236,218,.05)",
      }}
    >
      <span style={{ color: PALETTE.price, fontFamily: FONT_SCRIPT, fontSize: 26 }}>
        {(item.name || "D").trim().charAt(0).toUpperCase()}
      </span>
    </div>
  ) : null;

  const text = (
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline gap-3">
        <h3
          className="min-w-0 leading-snug"
          style={{
            color: PALETTE.itemName,
            fontFamily: FONT_DISPLAY,
            fontWeight: 600,
            fontSize: mode === "grid" ? 15.5 : 17.5,
            letterSpacing: ".01em",
            textShadow: "0 2px 10px rgba(0,0,0,.75)",
          }}
        >
          {item.name}
        </h3>
        <span className="flex-1 border-b-2 border-dotted translate-y-[-3px]" style={{ borderColor: "rgba(246,236,218,.25)" }} />
        <span
          className="shrink-0 whitespace-nowrap"
          style={{
            color: PALETTE.price,
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: mode === "grid" ? 15 : 16.5,
          }}
        >
          {item.price} DT
        </span>
      </div>
      {item.description && (
        <p
          className="mt-1.5 leading-relaxed"
          style={{
            color: PALETTE.description,
            fontFamily: FONT_DISPLAY,
            fontStyle: "italic",
            fontSize: 13.5,
            textShadow: "0 2px 6px rgba(0,0,0,.7)",
          }}
        >
          {item.description}
        </p>
      )}
      <ItemBadges item={item} />
    </div>
  );

  if (mode === "grid" || mode === "card") {
    return (
      <article
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(160deg, rgba(42,24,16,.72), rgba(20,10,6,.6))",
          border: `1.5px dashed rgba(246,236,218,.2)`,
          borderRadius: 4,
        }}
      >
        {image}
        <div className="p-3.5">{text}</div>
      </article>
    );
  }

  return (
    <article className="flex items-start gap-3.5 py-3.5" style={{ borderBottom: "1.5px dashed rgba(246,236,218,.16)" }}>
      {image}
      <div className="flex-1 min-w-0">{text}</div>
    </article>
  );
}

function renderCategoryList(list: Category[], displayMode: DisplayMode) {
  return (
    <>
      {list.map((category) => (
        <section key={category.id} className="mb-8 last:mb-0">
          <OsteriaCategoryHeader category={category} />
          <div
            className={
              displayMode === "grid" ? "grid grid-cols-2 gap-3" : displayMode === "card" ? "grid gap-3" : ""
            }
          >
            {category.menu_items.map((item) => (
              <OsteriaMenuItem key={item.id} item={item} mode={displayMode} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

// ============================================================
// MAIN TEMPLATE
// ============================================================
// NOTE: no `colors` prop — the customizer has been removed for this
// template. All text/accent colors come from the hardcoded PALETTE above.

export function OsteriaRossoTemplate({
  menu,
  categories,
  displayMode,
  pages,
  currentPageIndex,
  isFiltering,
  searchQuery,
  filteredDishes,
  tableNumber,
  totalDishes,
}: {
  menu: MenuRecord;
  categories: Category[];
  displayMode: DisplayMode;
  pages: MenuPage[];
  currentPageIndex: number;
  isFiltering: boolean;
  searchQuery: string;
  filteredDishes: number;
  tableNumber: string;
  totalDishes: number;
}) {
  const renderCover = () => {
    const firstLetter = (menu.shop_name || "O").trim().charAt(0).toUpperCase();

    return (
      <OsteriaPageFrame pageNumber={1} totalPages={pages.length}>
        <div className="flex flex-col items-start justify-center text-left min-h-[560px] md:min-h-[640px]">
          <div
            className="flex items-center gap-2 mb-6"
            style={{
              color: PALETTE.metadata,
              fontFamily: FONT_MONO,
              fontSize: 10.5,
              letterSpacing: ".14em",
              textTransform: "uppercase",
            }}
          >
            <span>Est. Kitchen</span>
            <span style={{ color: PALETTE.price }}>·</span>
            <span>Wood-Fired &amp; Honest</span>
          </div>

          {menu.logo_url ? (
            <div className="relative mb-7" style={{ width: 84, height: 84 }}>
              <img
                src={menu.logo_url}
                alt={menu.shop_name || "Restaurant logo"}
                loading="eager"
                decoding="async"
                className="w-full h-full object-contain"
                style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,.6))" }}
              />
            </div>
          ) : (
            <div className="mb-7">
              <StampMark>{firstLetter}</StampMark>
            </div>
          )}

          <h1
            style={{
              color: PALETTE.shopName,
              fontFamily: FONT_DISPLAY,
              fontWeight: 700,
              fontSize: "clamp(32px,5.4vw,54px)",
              lineHeight: 1.04,
              letterSpacing: "-.01em",
              textShadow: "0 6px 22px rgba(0,0,0,.85)",
            }}
          >
            {menu.shop_name || "Osteria Rosso"}
          </h1>

          <div
            style={{
              color: PALETTE.red,
              fontFamily: FONT_SCRIPT,
              fontSize: "clamp(28px,4vw,40px)",
              fontWeight: 700,
              transform: "rotate(-3deg)",
              marginTop: 2,
              marginLeft: 2,
            }}
          >
            the menu
          </div>

          {menu.shop_description && (
            <p
              className="max-w-md mt-5"
              style={{
                color: PALETTE.description,
                fontFamily: FONT_DISPLAY,
                fontStyle: "italic",
                fontSize: "clamp(14px,1.6vw,16.5px)",
                lineHeight: 1.55,
              }}
            >
              {menu.shop_description}
            </p>
          )}

          <StitchLine className="w-full max-w-sm mt-7" />

          <div
            className="flex items-center gap-3 mt-4"
            style={{
              color: PALETTE.metadata,
              fontFamily: FONT_MONO,
              fontSize: 10.5,
              letterSpacing: ".08em",
            }}
          >
            <span>{categories.length} Categories</span>
            <span style={{ color: PALETTE.price }}>—</span>
            <span>{totalDishes} Dishes</span>
            {tableNumber && (
              <>
                <span style={{ color: PALETTE.price }}>—</span>
                <span>Table {tableNumber}</span>
              </>
            )}
          </div>
        </div>
      </OsteriaPageFrame>
    );
  };

  const renderContentPage = (page: { type: "content"; categories: Category[] }, pageIndex: number) => {
    return (
      <OsteriaPageFrame pageNumber={pageIndex + 1} totalPages={pages.length}>
        <div className="py-2 md:py-3">
          <div
            className="flex items-center justify-between pb-2.5 mb-7"
            style={{
              borderBottom: "1.5px dashed rgba(246,236,218,.22)",
              color: PALETTE.metadata,
              fontFamily: FONT_MONO,
              fontSize: 9.5,
              letterSpacing: ".12em",
              textTransform: "uppercase",
            }}
          >
            <span>{menu.shop_name || "Osteria Rosso"}</span>
            <span style={{ color: PALETTE.price }}>Menu</span>
          </div>

          {page.categories.map((category) => (
            <div key={category.id}>{renderCategoryList([category], displayMode)}</div>
          ))}
        </div>
      </OsteriaPageFrame>
    );
  };

  const renderSearchResults = () => {
    return (
      <OsteriaPageFrame>
        <div className="py-2 md:py-3">
          <div
            className="flex items-center justify-between pb-2.5 mb-7"
            style={{
              borderBottom: "1.5px dashed rgba(246,236,218,.22)",
              color: PALETTE.metadata,
              fontFamily: FONT_MONO,
              fontSize: 9.5,
              letterSpacing: ".12em",
              textTransform: "uppercase",
            }}
          >
            <span>{menu.shop_name || "Osteria Rosso"}</span>
            <span style={{ color: PALETTE.price }}>Search</span>
          </div>

          <div className="mb-7">
            <span style={{ color: PALETTE.metadata, fontFamily: FONT_MONO, fontSize: 10, letterSpacing: ".14em" }}>
              SEARCH RESULTS
            </span>
            <h1
              className="mt-1.5"
              style={{
                color: PALETTE.shopName,
                fontFamily: FONT_DISPLAY,
                fontWeight: 600,
                fontSize: "clamp(22px,3vw,30px)",
              }}
            >
              {searchQuery ? `"${searchQuery}"` : "Filtered Selection"}
            </h1>
            <p style={{ color: PALETTE.metadata, fontFamily: FONT_DISPLAY, fontStyle: "italic", fontSize: 14.5, marginTop: 4 }}>
              {filteredDishes} dishes selected
            </p>
          </div>

          {!categories.length ? (
            <div className="py-10">
              <div
                className="w-11 h-11 flex items-center justify-center"
                style={{ border: `1.5px dashed ${PALETTE.price}`, color: PALETTE.price, borderRadius: 3 }}
              >
                —
              </div>
              <h2 className="mt-4" style={{ color: PALETTE.shopName, fontFamily: FONT_DISPLAY, fontSize: 21 }}>
                Nothing on the ticket
              </h2>
              <p style={{ color: PALETTE.description, fontFamily: FONT_DISPLAY, fontStyle: "italic", fontSize: 14, marginTop: 4 }}>
                No dishes match your current search or dietary selection.
              </p>
            </div>
          ) : (
            renderCategoryList(categories, displayMode)
          )}
        </div>
      </OsteriaPageFrame>
    );
  };

  if (isFiltering) return renderSearchResults();

  const page = pages[currentPageIndex];
  if (!page) return null;
  if (page.type === "cover") return renderCover();
  return renderContentPage(page, currentPageIndex);
}

export default OsteriaRossoTemplate;