// app/menu/[slug]/templates/RoyalGoldTemplate.tsx
"use client";

import { ROYAL, FONTS, TextColors } from "../../constants/templates";
import { Icon } from "../../components/Icon";
import { Reveal } from "../../components/Reveal";
import {
  OrnamentDivider,
  CornerFlourish,
} from "../../components/Ornaments";
import { ItemBadges } from "../../components/ItemBadges";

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

/* -------------------------------------------------------------------------- */
/* DESIGN SYSTEM — HARDCODED, MATCHED TO royal.jpg                           */
/* royal.jpg: dark charcoal/black scratched-metal texture, warm rust         */
/* undertones, deep red/pink roses tucked in the top-left corner. Content    */
/* sits in the plain right-hand region of the frame, which reads as near-    */
/* black — so text stays warm ivory/gold, never dark, for contrast.         */
/* This is intentionally self-contained: no colors prop, no customizer.     */
/* -------------------------------------------------------------------------- */

const TEXT: TextColors = {
  shopName: "#F5EEDD", // warm ivory — main title, reads clearly over the dark frame
  category: "#F0E4C8", // slightly deeper ivory for section headers
  itemName: "#F3ECDD", // warm off-white for dish names
  description: "#B9AC90", // muted warm taupe, italic — recedes behind item names
  price: "#E5BE63", // gold accent — matches the rgba(229,190,99) gold already used
  // throughout the frame's borders/dividers/ornaments
  metadata: "#9C8F73", // faint warm grey-gold for small caption text
};

// ============================================================
// ROYAL PAGE FRAME
// ============================================================

function RoyalPageFrame({
  children,
  className = "",
  pageNumber,
  totalPages,
}: {
  children: React.ReactNode;
  className?: string;
  pageNumber?: number;
  totalPages?: number;
}) {
  return (
    <article
      className={`relative overflow-hidden royal-page ${className}`}
      style={{
        background:
          "linear-gradient(135deg,#090706,#120c0a 55%,#080605)",
        boxShadow: "0 20px 55px rgba(0,0,0,.42)",
        contain: "layout paint style",
        aspectRatio: "3/4",
        minHeight: "720px",
      }}
    >
      {/* BACKGROUND IMAGE */}
      <img
        src="/templates/royal.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover pointer-events-none select-none"
        loading="eager"
        draggable={false}
      />

      {/* DARK OVERLAY */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(100deg,rgba(8,5,4,.06) 0%,rgba(9,6,5,.28) 30%,rgba(9,6,5,.72) 62%,rgba(9,6,5,.91) 100%)",
        }}
      />

      {/* AMBIENT LIGHT */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 10%,rgba(229,190,99,.08),transparent 32%),linear-gradient(180deg,transparent 0%,rgba(0,0,0,.28) 100%)",
        }}
      />

      {/* INNER BORDERS */}
      <div
        className="absolute inset-[13px] md:inset-[18px] pointer-events-none"
        style={{
          border: `1px solid ${ROYAL.borderStrong}`,
        }}
      />

      <div
        className="absolute inset-[18px] md:inset-[24px] pointer-events-none"
        style={{
          border: "1px solid rgba(229,190,99,.11)",
        }}
      />

      {/* CORNER ORNAMENTS */}
      <CornerFlourish corner="tl" />
      <CornerFlourish corner="tr" />
      <CornerFlourish corner="bl" />
      <CornerFlourish corner="br" />

      {/* ============================================================
          CONTENT – Centered in the RIGHT 80% region
          ============================================================ */}
      <div className="relative z-10 h-full flex items-center">
        <div className="w-4/5 ml-auto px-4 md:px-8 lg:px-12">
          {children}
        </div>
      </div>

      {/* PAGE FOOTER */}
      {pageNumber && totalPages && (
        <div
          className="absolute left-12 right-12 bottom-7 z-20 hidden md:flex items-center justify-between"
          style={{
            color: ROYAL.muted,
            fontFamily: FONTS.ui,
            fontSize: 9,
            letterSpacing: ".24em",
            textTransform: "uppercase",
          }}
        >
          <span>
            {pageNumber === 1
              ? "Fine Dining"
              : "Curated Selection"}
          </span>

          <span style={{ color: ROYAL.gold }}>
            ◆
          </span>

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
// CATEGORY HEADER – Centered in the right region
// ============================================================

function RoyalCategoryHeader({
  category,
  colors,
  index,
}: {
  category: Category;
  colors: TextColors;
  index: number;
}) {
  return (
    <header className="relative text-center mb-6">
      <div
        className="flex items-center justify-center gap-3"
        style={{
          color: colors.metadata,
          fontFamily: FONTS.ui,
          fontSize: 9,
          fontWeight: 600,
          letterSpacing: ".34em",
          textTransform: "uppercase",
        }}
      >
        <span
          style={{
            width: 24,
            height: 1,
            background: `linear-gradient(90deg,transparent,${colors.price})`,
          }}
        />
        <span>{String(index + 1).padStart(2, "0")}</span>
        <span
          style={{
            width: 24,
            height: 1,
            background: `linear-gradient(90deg,${colors.price},transparent)`,
          }}
        />
      </div>

      <h2
        className="mt-2 text-center"
        style={{
          color: colors.category,
          fontFamily: FONTS.display,
          fontSize: "clamp(26px,3.5vw,38px)",
          fontWeight: 600,
          letterSpacing: ".08em",
          textShadow: "0 3px 16px rgba(0,0,0,.85)",
        }}
      >
        {category.name}
      </h2>

      <OrnamentDivider className="w-32 h-5 mx-auto mt-2" subtle />
    </header>
  );
}

// ============================================================
// MENU ITEM – Centered in the right region
// ============================================================

function RoyalMenuItem({
  item,
  mode,
  colors,
}: {
  item: MenuItem;
  mode: DisplayMode;
  colors: TextColors;
}) {
  const imageSizeClass =
    mode === "grid"
      ? "w-full aspect-[4/3]"
      : mode === "card"
        ? "w-full aspect-[16/9]"
        : "w-[70px] h-[70px]";

  const image = item.image_url ? (
    <div
      className={`relative overflow-hidden shrink-0 ${imageSizeClass}`}
      style={{
        border: "1px solid rgba(229,190,99,.20)",
        boxShadow: "0 6px 18px rgba(0,0,0,.25)",
        contain: "paint",
      }}
    >
      <img
        src={item.image_url}
        alt={item.name}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover transition duration-500 group-hover:scale-[1.035]"
        draggable={false}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(135deg,rgba(229,190,99,.08),transparent 45%,rgba(0,0,0,.20))",
        }}
      />
    </div>
  ) : null;

  const text = (
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline gap-3">
        <h3
          className="min-w-0 font-semibold leading-tight"
          style={{
            color: colors.itemName,
            fontFamily: FONTS.display,
            fontSize: mode === "grid" ? 15 : 17,
            letterSpacing: ".03em",
            textShadow: "0 2px 10px rgba(0,0,0,.85)",
          }}
        >
          {item.name}
        </h3>

        <span
          className="flex-1 border-b border-dotted translate-y-[-3px]"
          style={{
            borderColor: "rgba(229,190,99,.20)",
          }}
        />

        <span
          className="shrink-0 font-semibold whitespace-nowrap"
          style={{
            color: colors.price,
            fontFamily: FONTS.accent,
            fontSize: mode === "grid" ? 18 : 21,
            textShadow: "0 2px 9px rgba(0,0,0,.8)",
          }}
        >
          {item.price} DT
        </span>
      </div>

      {item.description && (
        <p
          className="mt-1.5 leading-relaxed"
          style={{
            color: colors.description,
            fontFamily: FONTS.accent,
            fontSize: 14,
            fontStyle: "italic",
            textShadow: "0 2px 8px rgba(0,0,0,.75)",
          }}
        >
          {item.description}
        </p>
      )}

      <ItemBadges
        item={item}
        colors={colors}
      />
    </div>
  );

  if (mode === "grid" || mode === "card") {
    return (
      <article
        className="group relative overflow-hidden transition-transform duration-300 hover:-translate-y-1"
        style={{
          background:
            "linear-gradient(145deg,rgba(20,14,11,.82),rgba(8,6,5,.76))",
          border: "1px solid rgba(229,190,99,.14)",
          boxShadow: "0 8px 24px rgba(0,0,0,.20)",
          contain: "layout paint",
        }}
      >
        <div className="relative">
          {image}
        </div>

        <div
          className="p-4 md:p-5"
          style={{
            borderTop:
              "1px solid rgba(229,190,99,.10)",
          }}
        >
          {text}
        </div>

        <div
          className="absolute left-0 bottom-0 h-px w-0 group-hover:w-full transition-[width] duration-500"
          style={{
            background: `linear-gradient(90deg,transparent,${colors.price},transparent)`,
          }}
        />
      </article>
    );
  }

  return (
    <article
      className="group flex gap-4 md:gap-5 py-4"
      style={{
        borderBottom:
          "1px solid rgba(229,190,99,.08)",
      }}
    >
{image && image}

<div className="flex-1 min-w-0 flex items-start">
    {text}
</div>
    </article>
  );
}

// ============================================================
// CATEGORY LIST
// ============================================================

function renderCategoryList(
  list: Category[],
  colors: TextColors,
  displayMode: DisplayMode,
) {
  return (
    <>
      {list.map((category, categoryIndex) => (
        <section
          key={category.id}
          className="mb-12 last:mb-0"
          style={{
            contain: "layout",
          }}
        >
          <RoyalCategoryHeader
            category={category}
            colors={colors}
            index={categoryIndex}
          />

          <div
            className={
              displayMode === "grid"
                ? "grid sm:grid-cols-2 gap-3"
                : displayMode === "card"
                  ? "grid md:grid-cols-2 gap-3"
                  : ""
            }
          >
            {category.menu_items.map((item) => (
              <RoyalMenuItem
                key={item.id}
                item={item}
                mode={displayMode}
                colors={colors}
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
// NOTE: no `colors` prop anymore — the customizer has been removed for this
// template. Colors are the hardcoded TEXT palette above, matched to
// royal.jpg. Internally we still pass a `colors` object down to the
// subcomponents above so their signatures stay untouched.

export function RoyalGoldTemplate({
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
  const colors: TextColors = TEXT;

  // ============================================================
  // COVER – Centered in the right region
  // ============================================================

  const renderCover = () => {
    const firstLetter = (
      menu.shop_name || "R"
    )
      .trim()
      .charAt(0)
      .toUpperCase();

    return (
      <RoyalPageFrame
        pageNumber={1}
        totalPages={pages.length}
      >
        <div className="flex flex-col items-center justify-center text-center min-h-[720px] md:min-h-[900px] lg:min-h-[1080px]">
          <div
            className="mb-4"
            style={{
              color: colors.metadata,
              fontFamily: FONTS.ui,
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: ".45em",
              textTransform: "uppercase",
            }}
          >
            ESTABLISHED
            <span
              style={{
                color: colors.price,
                margin: "0 10px",
              }}
            >
              •
            </span>
            FINE DINING
          </div>

          {menu.logo_url ? (
            <div
              className="relative flex items-center justify-center mb-6 mx-auto"
              style={{
                width: "clamp(100px,14vw,160px)",
                height: "clamp(80px,10vw,120px)",
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  border: `1px solid ${colors.price}`,
                  opacity: 0.30,
                }}
              />

              <img
                src={menu.logo_url}
                alt={
                  menu.shop_name ||
                  "Restaurant logo"
                }
                loading="eager"
                decoding="async"
                className="max-w-[70%] max-h-[70%] object-contain"
                style={{
                  filter:
                    "drop-shadow(0 6px 16px rgba(0,0,0,.6))",
                }}
              />
            </div>
          ) : (
            <div
              className="relative flex items-center justify-center mb-6 mx-auto"
              style={{
                width: 95,
                height: 95,
                border: `1px solid ${colors.price}`,
                color: colors.price,
                fontFamily: FONTS.display,
                fontSize: 36,
              }}
            >
              <div
                className="absolute inset-2"
                style={{
                  border:
                    "1px solid rgba(229,190,99,.20)",
                }}
              />

              {firstLetter}
            </div>
          )}

          <h1
            className="max-w-xl uppercase"
            style={{
              color: colors.shopName,
              fontFamily: FONTS.display,
              fontSize: "clamp(32px,6vw,60px)",
              lineHeight: 1.05,
              fontWeight: 500,
              letterSpacing: ".10em",
              textShadow:
                "0 5px 25px rgba(0,0,0,.85)",
            }}
          >
            {menu.shop_name || "Restaurant"}
          </h1>

          <OrnamentDivider className="w-40 md:w-52 h-5 mt-4 mx-auto" subtle />

          <div
            className="mt-2"
            style={{
              color: colors.price,
              fontFamily: FONTS.display,
              fontSize: "clamp(22px,3vw,34px)",
              letterSpacing: ".30em",
              marginLeft: ".30em",
            }}
          >
            MENU
          </div>

          {menu.shop_description && (
            <p
              className="max-w-md mt-4 mx-auto"
              style={{
                color: colors.description,
                fontFamily: FONTS.accent,
                fontSize:
                  "clamp(15px,1.8vw,20px)",
                lineHeight: 1.45,
                fontStyle: "italic",
              }}
            >
              {menu.shop_description}
            </p>
          )}

          <div
            className="flex items-center justify-center gap-4 mt-8"
            style={{
              color: colors.metadata,
              fontFamily: FONTS.ui,
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: ".22em",
            }}
          >
            <span>
              {categories.length} CATEGORIES
            </span>

            <span style={{ color: colors.price }}>
              ◆
            </span>

            <span>
              {totalDishes} DISHES
            </span>

            {tableNumber && (
              <>
                <span
                  style={{
                    color: colors.price,
                  }}
                >
                  ◆
                </span>

                <span>
                  TABLE {tableNumber}
                </span>
              </>
            )}
          </div>
        </div>
      </RoyalPageFrame>
    );
  };

  // ============================================================
  // CONTENT PAGE
  // ============================================================

  const renderContentPage = (
    page: {
      type: "content";
      categories: Category[];
    },
    pageIndex: number,
  ) => {
    return (
      <RoyalPageFrame
        pageNumber={pageIndex + 1}
        totalPages={pages.length}
      >
        <div className="py-6 md:py-10">
          {/* Page header */}
          <div
            className="flex items-center justify-between pb-3 mb-6"
            style={{
              borderBottom:
                "1px solid rgba(229,190,99,.18)",
              color: colors.metadata,
              fontFamily: FONTS.ui,
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: ".24em",
              textTransform: "uppercase",
            }}
          >
            <span>
              {menu.shop_name || "Restaurant"}
            </span>

            <span
              style={{
                color: colors.price,
              }}
            >
              MENU
            </span>
          </div>

          {/* Categories */}
          {page.categories.map((category) => (
            <div key={category.id}>
              {renderCategoryList(
                [category],
                colors,
                displayMode,
              )}
            </div>
          ))}
        </div>
      </RoyalPageFrame>
    );
  };

  // ============================================================
  // SEARCH RESULTS
  // ============================================================

  const renderSearchResults = () => {
    return (
      <RoyalPageFrame>
        <div className="py-6 md:py-10">
          <div
            className="flex items-center justify-between pb-3 mb-6"
            style={{
              borderBottom:
                "1px solid rgba(229,190,99,.18)",
              color: colors.metadata,
              fontFamily: FONTS.ui,
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: ".24em",
              textTransform: "uppercase",
            }}
          >
            <span>
              {menu.shop_name || "Restaurant"}
            </span>

            <span
              style={{
                color: colors.price,
              }}
            >
              SEARCH
            </span>
          </div>

          {/* Results header */}
          <div className="text-center mb-8">
            <span
              style={{
                color: colors.metadata,
                fontFamily: FONTS.ui,
                fontSize: 9,
                fontWeight: 600,
                letterSpacing: ".34em",
              }}
            >
              SEARCH RESULTS
            </span>

            <h1
              className="mt-2"
              style={{
                color: colors.shopName,
                fontFamily: FONTS.display,
                fontSize:
                  "clamp(24px,3.5vw,38px)",
                letterSpacing: ".06em",
              }}
            >
              {searchQuery
                ? `"${searchQuery}"`
                : "Filtered Selection"}
            </h1>

            <p
              className="mt-1"
              style={{
                color: colors.metadata,
                fontFamily: FONTS.accent,
                fontSize: 17,
                fontStyle: "italic",
              }}
            >
              {filteredDishes} dishes selected
            </p>

            <OrnamentDivider className="w-40 h-4 mt-3 mx-auto" subtle />
          </div>

          {/* Results */}
          {!categories.length ? (
            <div className="py-16 text-center">
              <div
                className="mx-auto w-14 h-14 flex items-center justify-center"
                style={{
                  border: `1px solid ${colors.price}`,
                  color: colors.price,
                }}
              >
                ◆
              </div>

              <h2
                className="mt-5"
                style={{
                  color: colors.shopName,
                  fontFamily: FONTS.display,
                  fontSize: 24,
                }}
              >
                Nothing Found
              </h2>

              <p
                className="mt-2"
                style={{
                  color: colors.description,
                  fontFamily: FONTS.accent,
                  fontSize: 16,
                }}
              >
                No dishes match your current
                search or dietary selection.
              </p>
            </div>
          ) : (
            renderCategoryList(
              categories,
              colors,
              displayMode,
            )
          )}
        </div>
      </RoyalPageFrame>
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

  return renderContentPage(
    page,
    currentPageIndex,
  );
}