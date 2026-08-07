// app/menu/[slug]/templates/MahoganyTemplate.tsx
"use client";

import { FONTS } from "../../constants/templates";
import { Icon } from "../../components/Icon";
import { Reveal } from "../../components/Reveal";
import { OrnamentDivider, CornerFlourish } from "../../components/Ornaments";
import { ItemBadges } from "../../components/ItemBadges";

// ============================================================
// HARDCODED COLOR PALETTE — Black background / White & Gold text
// ============================================================

const MAHOGANY_COLORS = {
  category: "#ffffff",
  price: "#e5be63", // warm gold
  itemName: "#ffffff",
  description: "#d0c8c0", // soft light grey
  metadata: "#a09890", // muted grey
  shopName: "#ffffff",
  gold: "#e5be63",
  muted: "#a09890",
  border: "rgba(255,255,255,0.12)",
  borderStrong: "rgba(255,255,255,0.20)",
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

type MenuPage =
  | { type: "cover" }
  | { type: "content"; categories: Category[] };

// ============================================================
// PAGE FRAME — No offset, full centered layout, SCROLL‑FREE
// ============================================================

function MahoganyPageFrame({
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
      className="relative w-full overflow-hidden mahogany-page"
      style={{
        aspectRatio: "3 / 4",
        background: "linear-gradient(135deg, #0a0301, #1c0805 55%, #050201)",
        boxShadow: "0 20px 55px rgba(0,0,0,.42)",
        contain: "layout paint style",
      }}
    >
      {/* BACKGROUND ART */}
      <img
        src="/templates/brown.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover pointer-events-none select-none"
        loading="eager"
        draggable={false}
      />

      {/* READABILITY OVERLAY — enhanced contrast for dark bg */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.6) 100%),
            linear-gradient(180deg, rgba(0,0,0,0.1) 0%, transparent 20%, transparent 80%, rgba(0,0,0,0.4) 100%)
          `,
          zIndex: 1,
        }}
      />

      {/* FRAME BORDERS */}
      <div
        className="absolute inset-[13px] md:inset-[18px] pointer-events-none"
        style={{ border: `1px solid ${MAHOGANY_COLORS.borderStrong}`, zIndex: 2 }}
      />
      <div
        className="absolute inset-[18px] md:inset-[24px] pointer-events-none"
        style={{ border: `1px solid ${MAHOGANY_COLORS.border}`, zIndex: 2 }}
      />

      {/* CORNER ORNAMENTS */}
      <div style={{ zIndex: 3, position: "relative" }}>
        <CornerFlourish corner="tl" />
        <CornerFlourish corner="tr" />
        <CornerFlourish corner="bl" />
        <CornerFlourish corner="br" />
      </div>

      {/* CENTERED CONTENT — NO SCROLLING (overflow-hidden) */}
      <div
        className="absolute inset-0 overflow-hidden flex items-center justify-center"
        style={{ zIndex: 4 }}
      >
        <div className="w-full max-w-2xl px-6 py-4 md:px-8 md:py-6">
          {children}
        </div>
      </div>

      {/* PAGE FOOTER – centered */}
      {pageNumber && totalPages && (
        <div
          className="absolute z-20 hidden md:flex items-center justify-center gap-6 pointer-events-none"
          style={{
            left: 0,
            right: 0,
            bottom: "2.4%",
            color: MAHOGANY_COLORS.muted,
            fontFamily: FONTS.ui,
            fontSize: 9,
            letterSpacing: ".24em",
            textTransform: "uppercase",
          }}
        >
          <span>{pageNumber === 1 ? "Fine Dining" : "Curated Selection"}</span>
          <span style={{ color: MAHOGANY_COLORS.gold }}>◆</span>
          <span>
            {String(pageNumber).padStart(2, "0")} /{" "}
            {String(totalPages).padStart(2, "0")}
          </span>
        </div>
      )}
    </article>
  );
}

// ============================================================
// CATEGORY HEADER — Clean, centered, no numbers
// ============================================================

function MahoganyCategoryHeader({ category }: { category: Category }) {
  return (
    <header className="relative text-center mb-5">
      {/* subtle divider */}
      <div
        className="w-16 h-px mx-auto mb-3"
        style={{
          background: `linear-gradient(90deg, transparent, ${MAHOGANY_COLORS.price}, transparent)`,
          opacity: 0.35,
        }}
      />

      <h2
        className="text-center"
        style={{
          color: MAHOGANY_COLORS.category,
          fontFamily: FONTS.display,
          fontSize: "clamp(26px, 3.8vw, 42px)",
          fontWeight: 600,
          letterSpacing: ".06em",
          textTransform: "uppercase",
          textShadow: "0 4px 20px rgba(0,0,0,.85)",
        }}
      >
        {category.name}
      </h2>

      <OrnamentDivider className="w-40 h-5 mx-auto mt-2" subtle />
    </header>
  );
}

// ============================================================
// MENU ITEM — Clean, readable, compact for print
// ============================================================

function MahoganyMenuItem({
  item,
  mode,
}: {
  item: MenuItem;
  mode: DisplayMode;
}) {
  const imageSizeClass =
    mode === "grid"
      ? "w-full aspect-[4/3]"
      : mode === "card"
        ? "w-full aspect-[16/9]"
        : "w-[64px] h-[64px]";

  const image = item.image_url ? (
    <div
      className={`relative overflow-hidden shrink-0 rounded-sm ${imageSizeClass}`}
      style={{
        border: `1px solid ${MAHOGANY_COLORS.border}`,
        boxShadow: "0 6px 16px rgba(0,0,0,.25)",
      }}
    >
      <img
        src={item.image_url}
        alt={item.name}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover transition duration-500 group-hover:scale-[1.04]"
        draggable={false}
      />
    </div>
  ) : mode !== "list" ? (
    <div
      className={`relative shrink-0 flex items-center justify-center rounded-sm ${imageSizeClass}`}
      style={{
        border: `1px solid ${MAHOGANY_COLORS.border}`,
        background:
          "radial-gradient(circle, rgba(255,255,255,.06), rgba(0,0,0,.1))",
      }}
    >
      <span
        style={{
          color: MAHOGANY_COLORS.price,
          fontFamily: FONTS.display,
          fontSize: 20,
          opacity: 0.55,
        }}
      >
        {(item.name || "D").trim().charAt(0).toUpperCase()}
      </span>
    </div>
  ) : null;

  const text = (
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline gap-3">
        <h3
          className="min-w-0 font-semibold leading-snug"
          style={{
            color: MAHOGANY_COLORS.itemName,
            fontFamily: FONTS.display,
            fontSize: mode === "grid" ? 15 : 17,
            letterSpacing: ".02em",
            textShadow: "0 2px 10px rgba(0,0,0,.85)",
          }}
        >
          {item.name}
        </h3>

        <span
          className="flex-1 border-b border-dotted translate-y-[-3px]"
          style={{ borderColor: MAHOGANY_COLORS.border }}
        />

        <span
          className="shrink-0 font-semibold whitespace-nowrap"
          style={{
            color: MAHOGANY_COLORS.price,
            fontFamily: FONTS.accent,
            fontSize: mode === "grid" ? 17 : 20,
            textShadow: "0 2px 10px rgba(0,0,0,.8)",
          }}
        >
          {item.price} DT
        </span>
      </div>

      {item.description && (
        <p
          className="mt-1 leading-relaxed"
          style={{
            color: MAHOGANY_COLORS.description,
            fontFamily: FONTS.accent,
            fontSize: 13.5,
            fontStyle: "italic",
            textShadow: "0 2px 6px rgba(0,0,0,.75)",
          }}
        >
          {item.description}
        </p>
      )}

      <ItemBadges item={item} colors={MAHOGANY_COLORS} />
    </div>
  );

  if (mode === "grid" || mode === "card") {
    return (
      <article
        className="group relative overflow-hidden rounded-sm transition-transform duration-300 hover:-translate-y-0.5"
        style={{
          background:
            "linear-gradient(145deg, rgba(20,8,6,.78), rgba(10,3,2,.66))",
          border: `1px solid ${MAHOGANY_COLORS.border}`,
          boxShadow: "0 8px 20px rgba(0,0,0,.18)",
        }}
      >
        {image}
        <div
          className="p-3.5"
          style={{ borderTop: `1px solid ${MAHOGANY_COLORS.border}` }}
        >
          {text}
        </div>
      </article>
    );
  }

  return (
    <article
      className="flex items-start gap-3.5 py-3"
      style={{ borderBottom: `1px solid ${MAHOGANY_COLORS.border}` }}
    >
      {image}
      <div className="flex-1 min-w-0">{text}</div>
    </article>
  );
}

// ============================================================
// CATEGORY LIST
// ============================================================

function renderCategoryList(list: Category[], displayMode: DisplayMode) {
  return (
    <>
      {list.map((category) => (
        <section key={category.id} className="mb-6 last:mb-0">
          <MahoganyCategoryHeader category={category} />
          <div
            className={
              displayMode === "grid"
                ? "grid sm:grid-cols-2 gap-3"
                : displayMode === "card"
                  ? "grid gap-3"
                  : ""
            }
          >
            {category.menu_items.map((item) => (
              <MahoganyMenuItem
                key={item.id}
                item={item}
                mode={displayMode}
              />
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

export function MahoganyTemplate({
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
  // ============================================================
  // COVER – Centered
  // ============================================================

  const renderCover = () => {
    const firstLetter = (menu.shop_name || "M").trim().charAt(0).toUpperCase();

    return (
      <MahoganyPageFrame pageNumber={1} totalPages={pages.length}>
        <div className="flex flex-col items-center justify-center text-center min-h-[680px] md:min-h-[820px] lg:min-h-[980px]">
          <div
            className="mb-5"
            style={{
              color: MAHOGANY_COLORS.metadata,
              fontFamily: FONTS.ui,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: ".4em",
              textTransform: "uppercase",
            }}
          >
            Established
            <span style={{ color: MAHOGANY_COLORS.price, margin: "0 10px" }}>
              •
            </span>
            Fine Dining
          </div>

          {menu.logo_url ? (
            <div
              className="relative flex items-center justify-center mb-5"
              style={{
                width: "clamp(100px,14vw,160px)",
                height: "clamp(75px,10vw,120px)",
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  border: `1px solid ${MAHOGANY_COLORS.price}`,
                  opacity: 0.3,
                }}
              />
              <img
                src={menu.logo_url}
                alt={menu.shop_name || "Restaurant logo"}
                loading="eager"
                decoding="async"
                className="max-w-[70%] max-h-[70%] object-contain"
                style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,.6))" }}
              />
            </div>
          ) : (
            <div
              className="relative flex items-center justify-center mb-5"
              style={{
                width: 90,
                height: 90,
                border: `1px solid ${MAHOGANY_COLORS.price}`,
                color: MAHOGANY_COLORS.price,
                fontFamily: FONTS.display,
                fontSize: 34,
              }}
            >
              <div
                className="absolute inset-2"
                style={{ border: `1px solid ${MAHOGANY_COLORS.border}` }}
              />
              {firstLetter}
            </div>
          )}

          <h1
            className="uppercase"
            style={{
              color: MAHOGANY_COLORS.shopName,
              fontFamily: FONTS.display,
              fontSize: "clamp(34px,6vw,64px)",
              lineHeight: 1.05,
              fontWeight: 500,
              letterSpacing: ".08em",
              textShadow: "0 5px 22px rgba(0,0,0,.85)",
            }}
          >
            {menu.shop_name || "Restaurant"}
          </h1>

          <OrnamentDivider className="w-44 md:w-52 h-5 mt-3" subtle />

          <div
            className="mt-1.5"
            style={{
              color: MAHOGANY_COLORS.price,
              fontFamily: FONTS.display,
              fontSize: "clamp(22px,3vw,34px)",
              letterSpacing: ".28em",
              marginLeft: ".28em",
            }}
          >
            Menu
          </div>

          {menu.shop_description && (
            <p
              className="max-w-sm mt-3"
              style={{
                color: MAHOGANY_COLORS.description,
                fontFamily: FONTS.accent,
                fontSize: "clamp(14px,1.8vw,18px)",
                lineHeight: 1.5,
                fontStyle: "italic",
              }}
            >
              {menu.shop_description}
            </p>
          )}

          <div
            className="flex items-center justify-center gap-4 mt-6"
            style={{
              color: MAHOGANY_COLORS.metadata,
              fontFamily: FONTS.ui,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: ".2em",
            }}
          >
            <span>{categories.length} Categories</span>
            <span style={{ color: MAHOGANY_COLORS.price }}>◆</span>
            <span>{totalDishes} Dishes</span>
            {tableNumber && (
              <>
                <span style={{ color: MAHOGANY_COLORS.price }}>◆</span>
                <span>Table {tableNumber}</span>
              </>
            )}
          </div>
        </div>
      </MahoganyPageFrame>
    );
  };

  // ============================================================
  // CONTENT PAGE
  // ============================================================

  const renderContentPage = (
    page: { type: "content"; categories: Category[] },
    pageIndex: number,
  ) => {
    return (
      <MahoganyPageFrame
        pageNumber={pageIndex + 1}
        totalPages={pages.length}
      >
        <div className="py-3 md:py-4">
          <div
            className="flex items-center justify-between pb-2.5 mb-5"
            style={{
              borderBottom: `1px solid ${MAHOGANY_COLORS.border}`,
              color: MAHOGANY_COLORS.metadata,
              fontFamily: FONTS.ui,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: ".2em",
              textTransform: "uppercase",
            }}
          >
            <span>{menu.shop_name || "Restaurant"}</span>
            <span style={{ color: MAHOGANY_COLORS.price }}>Menu</span>
          </div>

          {page.categories.map((category) => (
            <div key={category.id}>
              {renderCategoryList([category], displayMode)}
            </div>
          ))}
        </div>
      </MahoganyPageFrame>
    );
  };

  // ============================================================
  // SEARCH RESULTS
  // ============================================================

  const renderSearchResults = () => {
    return (
      <MahoganyPageFrame>
        <div className="py-3 md:py-4">
          <div
            className="flex items-center justify-between pb-2.5 mb-5"
            style={{
              borderBottom: `1px solid ${MAHOGANY_COLORS.border}`,
              color: MAHOGANY_COLORS.metadata,
              fontFamily: FONTS.ui,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: ".2em",
              textTransform: "uppercase",
            }}
          >
            <span>{menu.shop_name || "Restaurant"}</span>
            <span style={{ color: MAHOGANY_COLORS.price }}>Search</span>
          </div>

          <div className="text-center mb-6">
            <span
              style={{
                color: MAHOGANY_COLORS.metadata,
                fontFamily: FONTS.ui,
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: ".3em",
              }}
            >
              Search Results
            </span>
            <h1
              className="mt-1.5"
              style={{
                color: MAHOGANY_COLORS.shopName,
                fontFamily: FONTS.display,
                fontSize: "clamp(24px, 3.5vw, 36px)",
                letterSpacing: ".04em",
              }}
            >
              {searchQuery ? `"${searchQuery}"` : "Filtered Selection"}
            </h1>
            <p
              className="mt-1"
              style={{
                color: MAHOGANY_COLORS.metadata,
                fontFamily: FONTS.accent,
                fontSize: 15,
                fontStyle: "italic",
              }}
            >
              {filteredDishes} dishes selected
            </p>
          </div>

          {!categories.length ? (
            <div className="py-12 text-center">
              <div
                className="w-14 h-14 flex items-center justify-center mx-auto"
                style={{
                  border: `1px solid ${MAHOGANY_COLORS.price}`,
                  color: MAHOGANY_COLORS.price,
                }}
              >
                ◆
              </div>
              <h2
                className="mt-4"
                style={{
                  color: MAHOGANY_COLORS.shopName,
                  fontFamily: FONTS.display,
                  fontSize: 22,
                }}
              >
                Nothing Found
              </h2>
              <p
                className="mt-2"
                style={{
                  color: MAHOGANY_COLORS.description,
                  fontFamily: FONTS.accent,
                  fontSize: 15,
                }}
              >
                No dishes match your current search or dietary selection.
              </p>
            </div>
          ) : (
            renderCategoryList(categories, displayMode)
          )}
        </div>
      </MahoganyPageFrame>
    );
  };

  // ============================================================
  // DECIDE WHAT TO RENDER
  // ============================================================

  if (isFiltering) {
    return renderSearchResults();
  }

  const page = pages[currentPageIndex];

  if (!page) {
    return null;
  }

  if (page.type === "cover") {
    return renderCover();
  }

  return renderContentPage(page, currentPageIndex);
}