// app/menu/[slug]/templates/OrnateRoyalTemplate.tsx
"use client";
//
// ORNATE ROYAL — Bigger, airier, more elegant
// Fonts: Abril Fatface (display), Cormorant SC (headings), Cormorant Garamond (body), Josefin Sans (meta)
// Fully hardcoded — no colors prop, scaled to fill the page.
//
import React from "react";

// ============================================================
// DATA CONTRACT
// ============================================================

type MenuRecord = {
  id: string;
  shop_name?: string | null;
  shop_description?: string | null;
  logo_url?: string | null;
  template_style?: string | null;
  is_public?: boolean | null;
  [key: string]: unknown;
};

type MenuItem = {
  id: string;
  name: string;
  description?: string | null;
  price: number | string;
  image_url?: string | null;
  is_available?: boolean | null;
  is_chef_special?: boolean | null;
  is_popular?: boolean | null;
  dietary_tags?: string[] | null;
  [key: string]: unknown;
};

type Category = {
  id: string;
  name: string;
  menu_items: MenuItem[];
  display_order?: number | null;
  [key: string]: unknown;
};

type MenuPage =
  | { type: "cover" }
  | { type: "content"; categories: Category[] };

type DisplayMode = "list" | "grid" | "card";

type OrnateRoyalTemplateProps = {
  menu: MenuRecord;
  categories: Category[];
  displayMode: DisplayMode;
  pages: MenuPage[];
  currentPageIndex: number;
  isFiltering: boolean;
  searchQuery: string;
  filteredDishes: number;
  tableNumber: string | number | null;
  totalDishes: number;
};

function money(value: number | string) {
  const n = Number(value);
  if (!Number.isFinite(n)) return `${value} DT`;
  return `${Number.isInteger(n) ? n : n.toFixed(2)} DT`;
}

// ============================================================
// HARDCODED COLOR PALETTE (Deep Ink & Royal Gold)
// ============================================================

const ORNATE_COLORS = {
  ink: "#0A1F30",
  ink2: "#12314A",
  gold: "#C9A24B",
  goldLight: "#E4C77E",
  ivory: "#F3ECDD",
  ivoryMuted: "rgba(243,236,221,0.65)",
  terracotta: "#C1633B",
  terracottaSoft: "rgba(193,99,59,0.85)",
};

// ============================================================
// FONT CONFIG — Unique, Elegant, Unusual Stack
// ============================================================

const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Cormorant+SC:wght@400;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Josefin+Sans:wght@300;400;600&display=swap');
`;

const FONT_DISPLAY = "'Abril Fatface', serif";
const FONT_HEADING = "'Cormorant SC', serif";
const FONT_BODY = "'Cormorant Garamond', serif";
const FONT_META = "'Josefin Sans', sans-serif";

// ============================================================
// SIGNATURE ORNAMENT SYSTEM
// ============================================================

function Rosette({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <g transform="translate(50,50)">
        <rect x="-30" y="-30" width="60" height="60" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <rect
          x="-30"
          y="-30"
          width="60"
          height="60"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          transform="rotate(45)"
        />
        <circle r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </g>
    </svg>
  );
}

function DiamondTick({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        transform="rotate(45 10 10)"
      />
    </svg>
  );
}

// ============================================================
// PAGE FRAME — Scaled to 3:4, fully filled, NO SCROLL
// ============================================================

function OrnatePageFrame({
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
        aspectRatio: "3 / 4",
        containerType: "inline-size",
        background: `radial-gradient(ellipse at 50% 12%, rgba(228,199,126,0.08), transparent 45%),
                    linear-gradient(155deg, ${ORNATE_COLORS.ink} 0%, ${ORNATE_COLORS.ink2} 50%, ${ORNATE_COLORS.ink} 100%)`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
        isolation: "isolate",
      }}
    >
      <style>{FONT_IMPORT}</style>

      {/* Decorative Frame */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 20, color: ORNATE_COLORS.gold }}>
        <div
          className="absolute"
          style={{
            left: "4%",
            right: "4%",
            top: "3.2%",
            bottom: "3.2%",
            border: `1.5px solid ${ORNATE_COLORS.gold}`,
          }}
        />
        <div
          className="absolute"
          style={{
            left: "6.5%",
            right: "6.5%",
            top: "4.8%",
            bottom: "4.8%",
            border: `0.8px solid ${ORNATE_COLORS.gold}`,
            opacity: 0.5,
          }}
        />

        <Rosette className="absolute w-[3.5cqw] h-[3.5cqw] top-[6%] left-[7.5%] opacity-80" />
        <Rosette className="absolute w-[3.5cqw] h-[3.5cqw] top-[6%] right-[7.5%] opacity-80" />
        <Rosette className="absolute w-[3.5cqw] h-[3.5cqw] bottom-[6%] left-[7.5%] opacity-80" />
        <Rosette className="absolute w-[3.5cqw] h-[3.5cqw] bottom-[6%] right-[7.5%] opacity-80" />

        {[
          { left: "1.5%", top: "18%", bottom: "18%" },
          { right: "1.5%", top: "18%", bottom: "18%" },
        ].map((pos, i) => (
          <div
            key={i}
            className="absolute flex flex-col items-center"
            style={{ ...pos, width: "1.8cqw" }}
          >
            {[1, 2, 3, 4, 5].map((_, j) => (
              <React.Fragment key={j}>
                <div
                  className="flex-1 w-[1.5px]"
                  style={{ background: ORNATE_COLORS.gold, opacity: 0.4 }}
                />
                {j < 4 && (
                  <>
                    <DiamondTick className="w-[1.2cqw] h-[1.2cqw] flex-shrink-0 my-2" />
                    <div
                      className="flex-1 w-[1.5px]"
                      style={{ background: ORNATE_COLORS.gold, opacity: 0.4 }}
                    />
                    <Rosette className="w-[2.2cqw] h-[2.2cqw] flex-shrink-0 my-2.5" />
                  </>
                )}
              </React.Fragment>
            ))}
            <div
              className="flex-1 w-[1.5px]"
              style={{ background: ORNATE_COLORS.gold, opacity: 0.4 }}
            />
          </div>
        ))}
      </div>

      <div
        className="absolute inset-0 overflow-hidden flex items-center justify-center"
        style={{ zIndex: 10 }}
      >
        <div className="w-full max-w-2xl px-[10%] py-[6%]">{children}</div>
      </div>

      {pageNumber && totalPages && (
        <div
          className="absolute pointer-events-none flex items-center gap-4"
          style={{
            zIndex: 30,
            right: "7%",
            bottom: "4.5%",
            color: ORNATE_COLORS.ivoryMuted,
            fontFamily: FONT_META,
            fontSize: "1.1cqw",
            fontWeight: 300,
            letterSpacing: ".2em",
          }}
        >
          <span>{String(pageNumber).padStart(2, "0")}</span>
          <span
            style={{
              width: "4cqw",
              height: "1.5px",
              background: ORNATE_COLORS.gold,
              opacity: 0.4,
            }}
          />
          <span>{String(totalPages).padStart(2, "0")}</span>
          <DiamondTick className="w-[1cqw] h-[1cqw] flex-shrink-0" />
        </div>
      )}
    </article>
  );
}

// ============================================================
// ORNAMENT RULE — Scaled up
// ============================================================

function OrnamentRule({ size = "large" }: { size?: "large" | "small" }) {
  const isLarge = size === "large";
  return (
    <div
      className="flex items-center justify-center gap-[1.2cqw]"
      style={{
        width: isLarge ? "70%" : "50%",
        color: ORNATE_COLORS.gold,
      }}
    >
      <div
        className="flex-1 h-[1.5px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${ORNATE_COLORS.gold}, transparent)`,
        }}
      />
      <DiamondTick className={isLarge ? "w-[1.4cqw] h-[1.4cqw]" : "w-[1cqw] h-[1cqw]"} />
      <Rosette className={isLarge ? "w-[2.8cqw] h-[2.8cqw]" : "w-[2cqw] h-[2cqw]"} />
      <DiamondTick className={isLarge ? "w-[1.4cqw] h-[1.4cqw]" : "w-[1cqw] h-[1cqw]"} />
      <div
        className="flex-1 h-[1.5px]"
        style={{
          background: `linear-gradient(90deg, ${ORNATE_COLORS.gold}, transparent)`,
        }}
      />
    </div>
  );
}

// ============================================================
// MEDALLION — Just the logo, nothing else
// ============================================================

function Medallion({ menu }: { menu: MenuRecord }) {
  const initial = (menu.shop_name || "M").trim().charAt(0).toUpperCase();

  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: "38%",
        aspectRatio: "1 / 1",
        margin: "4% 0",
        color: ORNATE_COLORS.gold,
        flexShrink: 0,
      }}
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{ border: `2px solid ${ORNATE_COLORS.gold}` }}
      />
      <div
        className="absolute inset-[10%] rounded-full"
        style={{ border: `1px solid ${ORNATE_COLORS.gold}`, opacity: 0.5 }}
      />

      <Rosette className="absolute inset-[22%] opacity-10" />

      <div
        className="relative z-5 flex items-center justify-center"
        style={{ width: "70%" }}
      >
        {menu.logo_url ? (
          <img
            src={menu.logo_url}
            alt={menu.shop_name || "Restaurant logo"}
            className="w-full max-h-full object-contain"
            style={{ filter: "brightness(1.15) contrast(1.05)" }}
          />
        ) : (
          <div
            className="text-[6cqw] font-medium leading-none"
            style={{ color: ORNATE_COLORS.goldLight, fontFamily: FONT_DISPLAY }}
          >
            {initial}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// COVER PAGE — Restaurant name instead of "CARTE"
// ============================================================

function CoverPage({
  menu,
  categories,
  totalDishes,
  tableNumber,
}: {
  menu: MenuRecord;
  categories: Category[];
  totalDishes: number;
  tableNumber: string | number | null;
}) {
  return (
    <OrnatePageFrame pageNumber={1} totalPages={2}>
      <div className="flex flex-col items-center justify-center w-full h-full py-[2%]">
        <div
          className="text-[1.2cqw] font-medium tracking-[0.5em] uppercase mb-[1cqw]"
          style={{ color: ORNATE_COLORS.gold, fontFamily: FONT_META }}
        >
          MAISON
        </div>

        <OrnamentRule size="large" />

        <Medallion menu={menu} />

        <OrnamentRule size="small" />

        <h1
          className="text-[8cqw] font-normal leading-none tracking-[0.1em] uppercase"
          style={{
            color: ORNATE_COLORS.goldLight,
            fontFamily: FONT_DISPLAY,
            textShadow: "0 2px 20px rgba(228,199,126,0.15)",
          }}
        >
          {menu.shop_name || "RESTAURANT"}
        </h1>

        <div
          className="text-[1.2cqw] font-medium tracking-[0.5em] uppercase mt-[0.5cqw]"
          style={{ color: ORNATE_COLORS.gold, fontFamily: FONT_META }}
        >
          TABLE D'HÔTE
        </div>

        <div
          className="flex items-center gap-[1.5cqw] mt-[5%] text-[1cqw] font-medium tracking-[0.2em]"
          style={{ color: ORNATE_COLORS.ivoryMuted, fontFamily: FONT_META }}
        >
          <span>{categories.length} CATÉGORIES</span>
          <DiamondTick className="w-[0.8cqw] h-[0.8cqw] flex-shrink-0" />
          <span>{totalDishes} PLATS</span>
          {tableNumber && (
            <>
              <DiamondTick className="w-[0.8cqw] h-[0.8cqw] flex-shrink-0" />
              <span>TABLE {tableNumber}</span>
            </>
          )}
        </div>

        <div className="flex-1" />

        <OrnamentRule size="large" />
      </div>
    </OrnatePageFrame>
  );
}

// ============================================================
// CATEGORY + ROW — Bigger fonts, more spacing
// ============================================================

function CategoryTitle({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-[1cqw] mb-[1.2cqw]">
      <Rosette className="w-[2cqw] h-[2cqw] flex-shrink-0" />
      <h2
        className="m-0 text-[2.8cqw] font-semibold tracking-[0.2em] leading-none uppercase whitespace-nowrap overflow-hidden text-ellipsis"
        style={{ color: ORNATE_COLORS.gold, fontFamily: FONT_HEADING }}
      >
        {name}
      </h2>
      <div
        className="flex-1 h-[1.5px]"
        style={{ background: `linear-gradient(90deg, ${ORNATE_COLORS.gold}, transparent)` }}
      />
    </div>
  );
}

function MenuRow({ item }: { item: MenuItem }) {
  if (item.is_available === false) return null;

  return (
    <div className="w-full break-inside-avoid mb-[1.2cqw]" style={{ pageBreakInside: "avoid" }}>
      <div className="flex items-baseline w-full">
        <div
          className="max-w-[58%] min-w-0 text-[2.2cqw] font-medium leading-tight whitespace-nowrap overflow-hidden text-ellipsis"
          style={{ color: ORNATE_COLORS.ivory, fontFamily: FONT_BODY }}
        >
          {item.name}
          {item.is_chef_special && (
            <span
              className="inline-block ml-[0.6cqw] px-[0.5cqw] py-[0.1cqw] border text-[0.8cqw] font-semibold tracking-[0.08em] align-middle"
              style={{ color: ORNATE_COLORS.terracotta, borderColor: ORNATE_COLORS.terracotta, fontFamily: FONT_META }}
            >
              CHEF
            </span>
          )}
          {item.is_popular && (
            <span
              className="inline-block ml-[0.6cqw] px-[0.5cqw] py-[0.1cqw] border text-[0.8cqw] font-semibold tracking-[0.08em] align-middle"
              style={{ color: ORNATE_COLORS.terracotta, borderColor: ORNATE_COLORS.terracotta, fontFamily: FONT_META }}
            >
              ★
            </span>
          )}
        </div>

        <div
          className="flex-1 min-w-[1cqw] mx-[1cqw] mb-[0.3cqw] border-b border-dotted"
          style={{ borderColor: "rgba(243,236,221,0.3)" }}
        />

        <div
          className="flex-shrink-0 text-[2.2cqw] font-semibold leading-none whitespace-nowrap"
          style={{ color: ORNATE_COLORS.goldLight, fontFamily: FONT_META }}
        >
          {money(item.price)}
        </div>
      </div>

      {item.description && (
        <div
          className="mt-[0.4cqw] max-w-[80%] text-[1.6cqw] italic leading-relaxed"
          style={{ color: ORNATE_COLORS.ivoryMuted, fontFamily: FONT_BODY }}
        >
          {item.description}
        </div>
      )}

      {item.dietary_tags && item.dietary_tags.length > 0 && (
        <div
          className="mt-[0.2cqw] text-[0.9cqw] font-medium tracking-[0.1em] uppercase"
          style={{ color: ORNATE_COLORS.terracottaSoft, fontFamily: FONT_META }}
        >
          {item.dietary_tags.join(" · ")}
        </div>
      )}
    </div>
  );
}

function CategoryBlock({ category }: { category: Category }) {
  const items = (category.menu_items || []).filter((item) => item.is_available !== false);
  if (!items.length) return null;

  return (
    <section
      className="flex-shrink-0 break-inside-avoid mb-[3.5cqw]"
      style={{ pageBreakInside: "avoid" }}
    >
      <CategoryTitle name={category.name} />
      <div className="flex flex-col gap-[0.6cqw]">
        {items.map((item) => (
          <MenuRow key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

// ============================================================
// CONTENT PAGE — No "CARTE" in header
// ============================================================

function ContentPage({
  menu,
  categories,
  pageNumber,
  totalPages,
}: {
  menu: MenuRecord;
  categories: Category[];
  pageNumber: number;
  totalPages: number;
}) {
  return (
    <OrnatePageFrame pageNumber={pageNumber} totalPages={totalPages}>
      <div className="flex flex-col w-full h-full py-[1%]">
        <header className="flex-shrink-0 flex flex-col items-center gap-[0.8cqw] mb-[3cqw]">
          <div
            className="max-w-[80%] text-[1.6cqw] font-medium tracking-[0.3em] uppercase whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ color: ORNATE_COLORS.gold, fontFamily: FONT_META }}
          >
            {menu.shop_name || "RESTAURANT"}
          </div>
          <OrnamentRule size="small" />
        </header>

        <main className="flex-1 min-h-0 overflow-hidden flex flex-col gap-[0.5cqw]">
          {categories.map((category) => (
            <CategoryBlock key={category.id} category={category} />
          ))}
        </main>

        <footer className="flex-shrink-0 flex justify-center pt-[1.5cqw]">
          <OrnamentRule size="small" />
        </footer>
      </div>
    </OrnatePageFrame>
  );
}

// ============================================================
// SEARCH / FILTER RESULTS — No "RECHERCHE" in header
// ============================================================

function SearchPage({
  menu,
  categories,
  searchQuery,
  filteredDishes,
  totalPages,
}: {
  menu: MenuRecord;
  categories: Category[];
  searchQuery: string;
  filteredDishes: number;
  totalPages: number;
}) {
  return (
    <OrnatePageFrame pageNumber={1} totalPages={totalPages}>
      <div className="flex flex-col w-full h-full py-[1%]">
        <header className="flex-shrink-0 flex flex-col items-center gap-[0.8cqw] mb-[2.5cqw]">
          <div
            className="max-w-[80%] text-[1.6cqw] font-medium tracking-[0.3em] uppercase whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ color: ORNATE_COLORS.gold, fontFamily: FONT_META }}
          >
            {menu.shop_name || "RESTAURANT"}
          </div>
          <OrnamentRule size="small" />
        </header>

        <div className="flex-shrink-0 text-center mb-[2.5cqw]">
          <div
            className="text-[2.8cqw] italic"
            style={{ color: ORNATE_COLORS.ivory, fontFamily: FONT_DISPLAY }}
          >
            {searchQuery ? `"${searchQuery}"` : "Sélection filtrée"}
          </div>
          <div
            className="mt-[0.3cqw] text-[1.2cqw] font-medium tracking-[0.15em] uppercase"
            style={{ color: ORNATE_COLORS.ivoryMuted, fontFamily: FONT_META }}
          >
            {filteredDishes} plat{filteredDishes === 1 ? "" : "s"} trouvé
            {filteredDishes === 1 ? "" : "s"}
          </div>
        </div>

        <main className="flex-1 min-h-0 overflow-hidden">
          {!categories.length ? (
            <div className="pt-[10%] text-center">
              <Rosette className="w-[4cqw] h-[4cqw] mx-auto mb-[1.5cqw] opacity-50" />
              <div
                className="text-[2.8cqw] font-normal"
                style={{ color: ORNATE_COLORS.ivory, fontFamily: FONT_DISPLAY }}
              >
                Aucun résultat
              </div>
              <div
                className="mt-[0.6cqw] text-[1.6cqw] italic"
                style={{ color: ORNATE_COLORS.ivoryMuted, fontFamily: FONT_BODY }}
              >
                Aucun plat ne correspond à votre recherche.
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-[0.5cqw]">
              {categories.map((category) => (
                <CategoryBlock key={category.id} category={category} />
              ))}
            </div>
          )}
        </main>

        <footer className="flex-shrink-0 flex justify-center pt-[1.5cqw]">
          <OrnamentRule size="small" />
        </footer>
      </div>
    </OrnatePageFrame>
  );
}

// ============================================================
// WRAPPER
// ============================================================

function OrnateRoyalTemplateWrapper({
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
}: OrnateRoyalTemplateProps) {
  void displayMode;

  const currentPage = pages?.[currentPageIndex];
  const totalPages = pages?.length || 1;

  if (isFiltering) {
    return (
      <SearchPage
        menu={menu}
        categories={categories}
        searchQuery={searchQuery}
        filteredDishes={filteredDishes}
        totalPages={totalPages}
      />
    );
  }

  if (!currentPage || currentPage.type === "cover") {
    return (
      <CoverPage
        menu={menu}
        categories={categories}
        totalDishes={totalDishes}
        tableNumber={tableNumber}
      />
    );
  }

  const pageCategories = currentPage.categories?.length ? currentPage.categories : categories;

  return (
    <ContentPage
      menu={menu}
      categories={pageCategories}
      pageNumber={currentPageIndex + 1}
      totalPages={totalPages}
    />
  );
}

export default OrnateRoyalTemplateWrapper;