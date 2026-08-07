// app/menu/[slug]/templates/LumiereTemplate.tsx
"use client";
//
// LUMIÈRE — Flagship Template
// Designed as a printed luxury object: editorial, silent, confident.
// Warm ivory cotton paper, antique gold accents, refined serif typography,
// soft botanical engravings, double hairline frames, and perfect rhythm.
// Fixed 1 / 1.4 print card, container-query scaled, no scroll, self-contained.
//
import React from "react";

// ============================================================
// DATA CONTRACT (unchanged)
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

type DisplayMode = "list" | "grid" | "card";
type MenuPage = { type: "cover" } | { type: "content"; categories: Category[] };

function money(value: number | string) {
  const n = Number(value);
  if (!Number.isFinite(n)) return `${value} DT`;
  return `${Number.isInteger(n) ? n : n.toFixed(2)} DT`;
}

// ============================================================
// SIGNATURE DEVICES
// ============================================================

/** Small botanical sprig — monochrome, used sparingly as a recurring mark */
function BotanicalSprig({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 64" aria-hidden="true" fill="none">
      <path
        d="M24 60C24 60 22 42 22 32C22 22 24 8 24 8"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M24 28C18 22 10 20 6 22C10 26 16 30 24 32"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 36C30 30 38 28 42 30C38 34 32 38 24 40"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 18C19 14 13 13 9 15"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M24 22C29 18 35 17 39 19"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <circle cx="24" cy="8" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Delicate corner flourish for the frame */
function CornerOrnament({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" fill="none">
      <path
        d="M2 38V28C2 16 10 8 22 6H38"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M8 38V32C8 24 14 18 22 16"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="22" cy="6" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Elegant centered divider with botanical center */
function OrnamentDivider({ width = "medium" }: { width?: "narrow" | "medium" | "wide" }) {
  return (
    <div className={`ornament-divider ornament-divider--${width}`} aria-hidden="true">
      <span className="ornament-line" />
      <BotanicalSprig className="ornament-sprig" />
      <span className="ornament-line" />
    </div>
  );
}

/** Minimal hairline rule with small diamond */
function HairlineRule() {
  return (
    <div className="hairline-rule" aria-hidden="true">
      <span className="hairline" />
      <span className="hairline-diamond" />
      <span className="hairline" />
    </div>
  );
}

// ============================================================
// BADGES — refined outlined capsules
// ============================================================

function ItemBadgeLine({ item }: { item: MenuItem }) {
  const badges: string[] = [];
  if (item.is_chef_special) badges.push("Chef");
  if (item.is_popular) badges.push("Popular");
  (item.dietary_tags || []).forEach((t) => badges.push(t));
  if (!badges.length) return null;

  return (
    <div className="badge-row">
      {badges.map((b, i) => (
        <span key={i} className="badge">
          {b}
        </span>
      ))}
    </div>
  );
}

// ============================================================
// PAGE FRAME — double hairline + corner ornaments + soft paper depth
// ============================================================

function LumierePage({
  children,
  pageNumber,
  totalPages,
  variant = "content",
}: {
  children: React.ReactNode;
  pageNumber?: number;
  totalPages?: number;
  variant?: "cover" | "content";
}) {
  const showPageNumber = pageNumber && totalPages && totalPages > 1;

  return (
    <article className="lumiere-page">
      {/* Paper depth layers */}
      <div className="paper-base" aria-hidden="true" />
      <div className="paper-grain" aria-hidden="true" />
      <div className="paper-vignette" aria-hidden="true" />

      {/* Double frame */}
      <div className="frame-outer" aria-hidden="true" />
      <div className="frame-inner" aria-hidden="true" />

      {/* Corner ornaments */}
      <CornerOrnament className="corner corner--tl" />
      <CornerOrnament className="corner corner--tr" />
      <CornerOrnament className="corner corner--bl" />
      <CornerOrnament className="corner corner--br" />

      {/* Soft ambient light */}
      <div className="ambient-light" aria-hidden="true" />

      <div className={`page-inner ${variant === "cover" ? "page-inner--cover" : ""}`}>
        {children}
      </div>

      {showPageNumber && (
        <div className="page-number">
          <span className="page-number-inner">{String(pageNumber).padStart(2, "0")}</span>
        </div>
      )}
    </article>
  );
}

// ============================================================
// COVER
// ============================================================

function CoverPage({ menu, pageNumber, totalPages }: { menu: MenuRecord; pageNumber: number; totalPages: number }) {
  const quote = menu.shop_description || "A menu written in light and season.";

  return (
    <LumierePage pageNumber={pageNumber} totalPages={totalPages} variant="cover">
      <div className="cover">
        <div className="cover-top">
          {menu.logo_url ? (
            <img src={menu.logo_url} alt="" className="cover-logo" />
          ) : (
            <BotanicalSprig className="cover-mark" />
          )}
          <p className="cover-eyebrow">Table d’hôte</p>
        </div>

        <div className="cover-center">
          <h1 className="brand-name">{menu.shop_name || "Restaurant"}</h1>
          <OrnamentDivider width="wide" />
          <p className="cover-quote">{quote}</p>
        </div>

        <div className="cover-bottom">
          <p className="cover-signature">Bienvenue</p>
          <HairlineRule />
          <p className="cover-est">Established for the evening table</p>
        </div>
      </div>
    </LumierePage>
  );
}

// ============================================================
// CATEGORY + ROW
// ============================================================

function CategoryHeader({ name }: { name: string }) {
  return (
    <header className="category-header">
      <div className="category-rule-top" aria-hidden="true" />
      <h2 className="category-name">{name}</h2>
      <p className="category-sub">Seasonal Selection</p>
      <div className="category-rule-bottom" aria-hidden="true" />
    </header>
  );
}

function MenuRow({ item }: { item: MenuItem }) {
  if (item.is_available === false) return null;

  return (
    <div className="menu-row">
      <div className="row-main">
        <div className="row-left">
          <h3 className="item-name">{item.name}</h3>
          {item.description && <p className="description">{item.description}</p>}
          <ItemBadgeLine item={item} />
        </div>
        <div className="row-right">
          <span className="price">{money(item.price)}</span>
        </div>
      </div>
    </div>
  );
}

function CategoryBlock({ category }: { category: Category }) {
  const items = (category.menu_items || []).filter((item) => item.is_available !== false);
  if (!items.length) return null;

  return (
    <section className="category">
      <CategoryHeader name={category.name} />
      <div className="items">
        {items.map((item) => (
          <MenuRow key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

// ============================================================
// CONTENT PAGE
// ============================================================

function ContentPage({
  categories,
  isLastPage,
  pageNumber,
  totalPages,
}: {
  categories: Category[];
  isLastPage: boolean;
  pageNumber: number;
  totalPages: number;
}) {
  return (
    <LumierePage pageNumber={pageNumber} totalPages={totalPages} variant="content">
      <div className="content">
        {categories.map((category) => (
          <CategoryBlock key={category.id} category={category} />
        ))}

        {isLastPage && (
          <footer className="closing">
            <OrnamentDivider width="narrow" />
            <p className="closing-line">Merci pour votre visite</p>
            <p className="closing-sub">Cuisine · Passion · Tradition</p>
            <p className="closing-note">Prix en dinars tunisiens · Service compris</p>
          </footer>
        )}
      </div>
    </LumierePage>
  );
}

// ============================================================
// SEARCH RESULTS
// ============================================================

function SearchPage({
  menu,
  categories,
  searchQuery,
  filteredDishes,
}: {
  menu: MenuRecord;
  categories: Category[];
  searchQuery: string;
  filteredDishes: number;
}) {
  return (
    <LumierePage variant="content">
      <div className="content">
        <div className="search-header">
          <p className="search-eyebrow">{menu.shop_name || "Restaurant"}</p>
          <h2 className="search-title">{searchQuery ? `“${searchQuery}”` : "Filtered Selection"}</h2>
          <p className="search-count">{filteredDishes} dishes found</p>
          <OrnamentDivider width="narrow" />
        </div>

        {!categories.length ? (
          <div className="empty-state">
            <BotanicalSprig className="empty-mark" />
            <h3>Nothing to savor here</h3>
            <p>Please refine your search, or explore the full carte.</p>
          </div>
        ) : (
          categories.map((category) => <CategoryBlock key={category.id} category={category} />)
        )}
      </div>
    </LumierePage>
  );
}

// ============================================================
// MAIN TEMPLATE — API / props / pagination unchanged
// ============================================================

export function LumiereTemplate({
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
  void displayMode;
  void tableNumber;
  void totalDishes;

  const render = () => {
    if (isFiltering) {
      return (
        <SearchPage menu={menu} categories={categories} searchQuery={searchQuery} filteredDishes={filteredDishes} />
      );
    }

    const page = pages[currentPageIndex];
    if (!page) return null;

    if (page.type === "cover") {
      return <CoverPage menu={menu} pageNumber={currentPageIndex + 1} totalPages={pages.length} />;
    }

    const isLastPage = currentPageIndex === pages.length - 1;

    return (
      <ContentPage
        categories={page.categories}
        isLastPage={isLastPage}
        pageNumber={currentPageIndex + 1}
        totalPages={pages.length}
      />
    );
  };

  return (
    <div className="lumiere">
      {render()}
      <style jsx>{styles}</style>
    </div>
  );
}

export default LumiereTemplate;

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@400;500;600;700&display=swap');

  .lumiere {
    --paper: #F7F3EB;
    --paper-deep: #EFE9DD;
    --ink: #1C1915;
    --ink-soft: rgba(28, 25, 21, 0.58);
    --ink-faint: rgba(28, 25, 21, 0.18);
    --gold: #B89B6A;
    --gold-deep: #9A7B4F;
    --gold-soft: rgba(184, 155, 106, 0.45);
    --rule: rgba(28, 25, 21, 0.11);

    --font-display: 'Cormorant Garamond', 'Times New Roman', serif;
    --font-sans: 'Manrope', system-ui, sans-serif;

    width: 100%;
    display: flex;
    justify-content: center;
    font-family: var(--font-display);
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
  }

  /* ===================== PAGE ===================== */

  .lumiere-page {
    position: relative;
    width: 100%;
    max-width: 560px;
    aspect-ratio: 1 / 1.4;
    overflow: hidden;
    box-sizing: border-box;
    container-type: inline-size;
    background: var(--paper);
    box-shadow:
      0 1px 2px rgba(28, 25, 21, 0.04),
      0 12px 32px rgba(28, 25, 21, 0.08);
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  .paper-base {
    position: absolute;
    inset: 0;
    z-index: 0;
    background: linear-gradient(165deg, #F9F6EF 0%, #F4EFE5 48%, #EFE9DD 100%);
  }

  .paper-grain {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0.035;
    mix-blend-mode: multiply;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }

  .paper-vignette {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: radial-gradient(ellipse 85% 75% at 50% 45%, transparent 40%, rgba(28, 25, 21, 0.035) 100%);
  }

  .ambient-light {
    position: absolute;
    top: -20%;
    right: -15%;
    width: 70%;
    height: 55%;
    z-index: 1;
    pointer-events: none;
    background: radial-gradient(ellipse at center, rgba(184, 155, 106, 0.07) 0%, transparent 70%);
  }

  /* Double frame */
  .frame-outer {
    position: absolute;
    inset: 3.2cqw;
    z-index: 2;
    pointer-events: none;
    border: 1px solid var(--gold-soft);
  }

  .frame-inner {
    position: absolute;
    inset: 4.1cqw;
    z-index: 2;
    pointer-events: none;
    border: 0.5px solid rgba(28, 25, 21, 0.09);
  }

  /* Corners */
  .corner {
    position: absolute;
    z-index: 3;
    width: 7.5cqw;
    height: 7.5cqw;
    color: var(--gold);
    opacity: 0.7;
    pointer-events: none;
  }
  .corner--tl { top: 3.6cqw; left: 3.6cqw; }
  .corner--tr { top: 3.6cqw; right: 3.6cqw; transform: scaleX(-1); }
  .corner--bl { bottom: 3.6cqw; left: 3.6cqw; transform: scaleY(-1); }
  .corner--br { bottom: 3.6cqw; right: 3.6cqw; transform: scale(-1); }

  .page-inner {
    position: relative;
    z-index: 4;
    height: 100%;
    box-sizing: border-box;
    padding: 11cqw 10cqw 13cqw;
    overflow: hidden;
  }

  .page-inner--cover {
    display: flex;
    flex-direction: column;
    justify-content: stretch;
  }

  /* Page number — engraved badge */
  .page-number {
    position: absolute;
    bottom: 5.2cqw;
    left: 50%;
    transform: translateX(-50%);
    z-index: 5;
  }

  .page-number-inner {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 7.2cqw;
    height: 7.2cqw;
    padding: 0 1.5cqw;
    border: 1px solid var(--gold-soft);
    border-radius: 50%;
    font-family: var(--font-sans);
    font-size: clamp(8px, 2.1cqw, 10px);
    font-weight: 600;
    letter-spacing: 0.12em;
    color: var(--gold-deep);
  }

  /* ===================== ORNAMENTS ===================== */

  .ornament-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2.4cqw;
    color: var(--gold);
  }

  .ornament-line {
    height: 0.5px;
    background: linear-gradient(90deg, transparent, var(--gold-soft), transparent);
  }

  .ornament-divider--narrow .ornament-line { width: 10cqw; }
  .ornament-divider--medium .ornament-line { width: 16cqw; }
  .ornament-divider--wide .ornament-line { width: 22cqw; }

  .ornament-sprig {
    width: clamp(14px, 3.8cqw, 18px);
    height: clamp(18px, 5cqw, 24px);
    flex-shrink: 0;
    opacity: 0.85;
  }

  .hairline-rule {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1.6cqw;
    width: 100%;
  }

  .hairline {
    height: 0.5px;
    width: 12cqw;
    background: var(--gold-soft);
  }

  .hairline-diamond {
    width: 3.5px;
    height: 3.5px;
    background: var(--gold);
    transform: rotate(45deg);
    flex-shrink: 0;
    opacity: 0.8;
  }

  /* ===================== COVER ===================== */

  .cover {
    display: flex;
    flex-direction: column;
    height: 100%;
    justify-content: space-between;
    align-items: center;
    text-align: center;
  }

  .cover-top {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2.8cqw;
    padding-top: 2cqw;
  }

  .cover-logo {
    width: clamp(42px, 11cqw, 58px);
    height: clamp(42px, 11cqw, 58px);
    object-fit: contain;
  }

  .cover-mark {
    width: clamp(28px, 7.5cqw, 36px);
    height: clamp(36px, 10cqw, 48px);
    color: var(--gold);
    opacity: 0.75;
  }

  .cover-eyebrow {
    margin: 0;
    font-family: var(--font-sans);
    font-size: clamp(8px, 2.1cqw, 10px);
    font-weight: 600;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--gold-deep);
  }

  .cover-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3.8cqw;
    flex: 1;
    justify-content: center;
    padding: 0 2cqw;
  }

  .brand-name {
    margin: 0;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(36px, 12.5cqw, 68px);
    line-height: 0.98;
    letter-spacing: -0.01em;
    color: var(--ink);
    max-width: 92%;
  }

  .cover-quote {
    margin: 0;
    max-width: 68cqw;
    font-family: var(--font-display);
    font-style: italic;
    font-size: clamp(13px, 3.3cqw, 16.5px);
    font-weight: 400;
    line-height: 1.55;
    color: var(--ink-soft);
  }

  .cover-bottom {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2.2cqw;
    padding-bottom: 1cqw;
  }

  .cover-signature {
    margin: 0;
    font-family: var(--font-display);
    font-style: italic;
    font-size: clamp(15px, 3.9cqw, 19px);
    font-weight: 400;
    color: var(--gold-deep);
    letter-spacing: 0.02em;
  }

  .cover-est {
    margin: 0;
    font-family: var(--font-sans);
    font-size: clamp(7.5px, 1.9cqw, 9px);
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink-soft);
  }

  /* ===================== CATEGORY ===================== */

  .category {
    margin-top: 7.2cqw;
  }

  .category:first-child {
    margin-top: 0;
  }

  .category-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin-bottom: 4.4cqw;
    gap: 1.1cqw;
  }

  .category-rule-top,
  .category-rule-bottom {
    width: 18cqw;
    height: 0.5px;
    background: linear-gradient(90deg, transparent, var(--gold-soft), transparent);
  }

  .category-name {
    margin: 0;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(18px, 5.4cqw, 26px);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink);
    line-height: 1.1;
  }

  .category-sub {
    margin: 0;
    font-family: var(--font-display);
    font-style: italic;
    font-size: clamp(11px, 2.8cqw, 13.5px);
    font-weight: 400;
    color: var(--ink-soft);
    letter-spacing: 0.02em;
  }

  /* ===================== ITEMS ===================== */

  .items {
    display: flex;
    flex-direction: column;
    gap: 4.2cqw;
  }

  .menu-row {
    width: 100%;
  }

  .row-main {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 3cqw;
  }

  .row-left {
    flex: 1;
    min-width: 0;
  }

  .item-name {
    margin: 0;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(15px, 4.1cqw, 19px);
    line-height: 1.25;
    color: var(--ink);
    letter-spacing: 0.01em;
  }

  .description {
    margin: 1cqw 0 0;
    font-family: var(--font-sans);
    font-size: clamp(10.5px, 2.7cqw, 12.5px);
    font-weight: 400;
    line-height: 1.5;
    color: var(--ink-soft);
  }

  .row-right {
    flex-shrink: 0;
    padding-top: 0.3cqw;
  }

  .price {
    display: inline-block;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(14px, 3.8cqw, 17.5px);
    color: var(--gold-deep);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }

  /* Badges — outlined capsules */
  .badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1.2cqw;
    margin-top: 1.6cqw;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    padding: 0.55cqw 1.8cqw;
    border: 0.75px solid var(--gold-soft);
    border-radius: 100px;
    font-family: var(--font-sans);
    font-size: clamp(7.5px, 1.9cqw, 9px);
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--gold-deep);
    line-height: 1.3;
  }

  /* ===================== SEARCH ===================== */

  .search-header {
    text-align: center;
    margin-bottom: 7cqw;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.6cqw;
  }

  .search-eyebrow {
    margin: 0;
    font-family: var(--font-sans);
    font-size: clamp(8.5px, 2.2cqw, 10.5px);
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-soft);
  }

  .search-title {
    margin: 0;
    font-family: var(--font-display);
    font-style: italic;
    font-weight: 400;
    font-size: clamp(22px, 6.5cqw, 30px);
    color: var(--ink);
    line-height: 1.15;
  }

  .search-count {
    margin: 0 0 1.2cqw;
    font-family: var(--font-sans);
    font-size: clamp(10px, 2.5cqw, 12px);
    color: var(--ink-soft);
  }

  .empty-state {
    text-align: center;
    padding: 14cqw 4cqw 0;
    color: var(--ink-soft);
  }

  .empty-mark {
    width: clamp(24px, 6.5cqw, 32px);
    height: clamp(32px, 8.5cqw, 42px);
    color: var(--gold);
    opacity: 0.6;
    margin: 0 auto 3.5cqw;
  }

  .empty-state h3 {
    margin: 0;
    font-family: var(--font-display);
    font-style: italic;
    font-weight: 400;
    font-size: clamp(17px, 4.8cqw, 22px);
    color: var(--ink);
  }

  .empty-state p {
    margin: 1.6cqw 0 0;
    font-family: var(--font-sans);
    font-size: clamp(11px, 2.8cqw, 13px);
  }

  /* ===================== CLOSING ===================== */

  .closing {
    margin-top: 9cqw;
    padding-top: 4cqw;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.8cqw;
    text-align: center;
  }

  .closing-line {
    margin: 0.8cqw 0 0;
    font-family: var(--font-display);
    font-style: italic;
    font-size: clamp(14px, 3.6cqw, 17px);
    font-weight: 400;
    color: var(--ink);
  }

  .closing-sub {
    margin: 0;
    font-family: var(--font-sans);
    font-size: clamp(8px, 2cqw, 9.5px);
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--gold-deep);
  }

  .closing-note {
    margin: 0.6cqw 0 0;
    font-family: var(--font-sans);
    font-size: clamp(7.5px, 1.85cqw, 8.5px);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-soft);
  }

  /* ===================== PRINT ===================== */

  @media print {
    .lumiere-page {
      box-shadow: none;
    }
  }
`;