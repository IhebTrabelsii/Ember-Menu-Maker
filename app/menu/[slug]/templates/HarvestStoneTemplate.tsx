"use client";

import React from "react";

/* ============================================================
   HARVEST & STONE — REDESIGNED (v3)
   ------------------------------------------------------------
   HARDCODED FOR LIGHT BACKGROUND | PRINT‑READY | NO SCROLLING
   ============================================================ */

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

/* ============================================================
   HARDCODED COLOR PALETTE — for LIGHT / WHITE background
   ============================================================ */

const HARVEST_COLORS = {
  // Primary text — dark, warm, earthy
  shopName: "#1A1512",
  category: "#1A1512",
  itemName: "#1A1512",
  description: "#4A3F3A",
  price: "#B87333", // copper
  metadata: "#6B5D4F",

  // Accents & decorative
  dark: "#1A1512",
  warmBlack: "#0D0A08",
  white: "#FFFFFF",
  cream: "#F5F0EA",
  beige: "#E8DDD0",
  mutedGold: "#B88A44",
  softGold: "#C49B5C",
  copper: "#B87333",

  // Lines — darker for visibility on white
  lineLight: "rgba(0, 0, 0, 0.08)",
  lineMedium: "rgba(0, 0, 0, 0.15)",
  lineGold: "rgba(184, 115, 51, 0.35)",
};

/* ============================================================
   FONTS — bold serif + clean sans
   ============================================================ */

const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400;1,600&family=Inter:wght@300;400;500;600;700&display=swap');
`;

const DISPLAY_FONT = "'Playfair Display', 'Georgia', serif";
const UI_FONT = "'Inter', 'Helvetica Neue', Arial, sans-serif";

/* ============================================================
   GEOMETRIC SHAPES — decorative framing
   ============================================================ */

function CircularFrame({
  size = 80,
  strokeColor = "rgba(0,0,0,0.06)",
  strokeWidth = 1.5,
}: {
  size?: number;
  strokeColor?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      <circle
        cx="50"
        cy="50"
        r="45"
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
      <circle
        cx="50"
        cy="50"
        r="38"
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth * 0.5}
        opacity={0.5}
      />
    </svg>
  );
}

function DecorativeLine({
  color = HARVEST_COLORS.lineGold,
  width = "40%",
}: {
  color?: string;
  width?: string;
}) {
  return (
    <div
      style={{
        width: width,
        height: "1px",
        background: color,
        margin: "0 auto",
      }}
    />
  );
}

function Diamond({
  color = HARVEST_COLORS.mutedGold,
  size = 8,
}: {
  color?: string;
  size?: number;
}) {
  return (
    <span
      style={{
        display: "inline-block",
        width: size,
        height: size,
        background: color,
        transform: "rotate(45deg)",
        flexShrink: 0,
      }}
    />
  );
}

/* ============================================================
   BADGES
   ============================================================ */

function ItemBadges({ item }: { item: MenuItem }) {
  const badges: string[] = [];
  if (item.is_chef_special) badges.push("Chef's Pick");
  if (item.is_popular) badges.push("Popular");
  if (item.dietary_tags?.length) item.dietary_tags.forEach((tag) => tag && badges.push(tag));
  if (!badges.length) return null;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.4cqw",
        marginTop: "0.3cqw",
        justifyContent: "center",
      }}
    >
      {badges.map((badge, index) => (
        <span
          key={`${badge}-${index}`}
          style={{
            fontFamily: UI_FONT,
            fontSize: "0.5cqw",
            fontWeight: 600,
            letterSpacing: ".06em",
            textTransform: "uppercase",
            color: HARVEST_COLORS.mutedGold,
            border: `1px solid ${HARVEST_COLORS.lineGold}`,
            padding: "0.2cqw 0.6cqw",
            lineHeight: 1.1,
          }}
        >
          {badge}
        </span>
      ))}
    </div>
  );
}

/* ============================================================
   PAGE FRAME — centered content, NO SCROLLING, print-ready
   ============================================================ */


function HarvestPageFrame({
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
        aspectRatio: "3280 / 4075",
        containerType: "inline-size",
        background: "#FFFFFF",
        boxShadow: "0 30px 80px rgba(0,0,0,0.08)",
        isolation: "isolate",
      }}
    >
      <style>{FONT_IMPORT}</style>

      {/* Background Image — white/stone with shadows (NO extra overlay) */}
      <div
        className="absolute inset-0"
        style={{
          zIndex: 0,
          backgroundImage: "url('/templates/harvest-stone.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Geometric frame — large circle */}
      <CircularFrame strokeColor="rgba(0,0,0,0.05)" strokeWidth={1.2} />

      {/* Content Safe Area — 25% left / 15% bottom / CENTERED, NO SCROLL */}
      <div
        className="absolute"
        style={{
          zIndex: 5,
          left: "25%",
          right: "5%",
          top: "8%",
          bottom: "15%",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>

      {/* Page Number — dark for light background */}
      {pageNumber && totalPages ? (
        <div
          className="absolute pointer-events-none"
          style={{
            zIndex: 10,
            right: "7.5%",
            bottom: "5.5%",
            display: "flex",
            alignItems: "center",
            gap: "0.8cqw",
            color: HARVEST_COLORS.metadata,
            fontFamily: UI_FONT,
            fontSize: "0.7cqw",
            fontWeight: 500,
            letterSpacing: ".16em",
          }}
        >
          <span>{String(pageNumber).padStart(2, "0")}</span>
          <span
            style={{
              width: "3cqw",
              height: "1px",
              background: HARVEST_COLORS.lineGold,
            }}
          />
          <span>{String(totalPages).padStart(2, "0")}</span>
          <Diamond size={6} color={HARVEST_COLORS.mutedGold} />
        </div>
      ) : null}
    </article>
  );
}
/* ============================================================
   RESTAURANT HEADER — centered, bold, elegant (dark text)
   ============================================================ */

function RestaurantHeader({ menu }: { menu: MenuRecord }) {
  return (
    <header
      style={{
        width: "100%",
        maxWidth: "80%",
        textAlign: "center",
        flexShrink: 0,
        position: "relative",
        zIndex: 2,
      }}
    >
      {/* Decorative line + diamond */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.8cqw",
          marginBottom: "1.5cqw",
        }}
      >
        <DecorativeLine color={HARVEST_COLORS.lineGold} width="30%" />
        <Diamond color={HARVEST_COLORS.mutedGold} size={10} />
        <DecorativeLine color={HARVEST_COLORS.lineGold} width="30%" />
      </div>

      {/* Logo (optional) */}
      {menu.logo_url ? (
        <div
          style={{
            width: "8cqw",
            height: "8cqw",
            margin: "0 auto 1.5cqw",
            borderRadius: "50%",
            overflow: "hidden",
            border: `1px solid ${HARVEST_COLORS.lineGold}`,
          }}
        >
          <img
            src={menu.logo_url}
            alt={menu.shop_name || "Restaurant logo"}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </div>
      ) : null}

      {/* Restaurant Name — dark, bold */}
      <h1
        style={{
          margin: 0,
          color: HARVEST_COLORS.shopName,
          fontFamily: DISPLAY_FONT,
          fontSize: "7.5cqw",
          fontWeight: 700,
          lineHeight: 0.95,
          letterSpacing: "-0.02em",
          textShadow: "none",
        }}
      >
        {menu.shop_name || "Harvest & Stone"}
      </h1>

      {/* Tagline */}
      {menu.shop_description ? (
        <p
          style={{
            margin: "1.2cqw auto 0",
            maxWidth: "70%",
            color: HARVEST_COLORS.description,
            fontFamily: DISPLAY_FONT,
            fontSize: "1.8cqw",
            fontStyle: "italic",
            fontWeight: 400,
            lineHeight: 1.3,
          }}
        >
          {menu.shop_description}
        </p>
      ) : (
        <p
          style={{
            margin: "1.2cqw auto 0",
            maxWidth: "70%",
            color: HARVEST_COLORS.description,
            fontFamily: DISPLAY_FONT,
            fontSize: "1.6cqw",
            fontStyle: "italic",
            fontWeight: 400,
          }}
        >
          Seasonal flavours, thoughtfully prepared.
        </p>
      )}

      {/* Cover Meta */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "1cqw",
          marginTop: "2cqw",
          color: HARVEST_COLORS.metadata,
          fontFamily: UI_FONT,
          fontSize: "0.8cqw",
          fontWeight: 500,
          letterSpacing: ".12em",
          textTransform: "uppercase",
        }}
      >
        <span>Menu</span>
        <Diamond size={5} color={HARVEST_COLORS.mutedGold} />
        <span>Seasonal</span>
      </div>

      {/* Decorative bottom line */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.8cqw",
          marginTop: "1.5cqw",
        }}
      >
        <DecorativeLine color={HARVEST_COLORS.lineLight} width="20%" />
      </div>
    </header>
  );
}

/* ============================================================
   CONTENT PAGE HEADER
   ============================================================ */

function ContentPageHeader({ menu }: { menu: MenuRecord }) {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: "85%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingBottom: "0.8cqw",
        marginBottom: "1.5cqw",
        borderBottom: `1px solid ${HARVEST_COLORS.lineMedium}`,
        flexShrink: 0,
      }}
    >
      <span
        style={{
          color: HARVEST_COLORS.metadata,
          fontFamily: UI_FONT,
          fontSize: "0.7cqw",
          fontWeight: 600,
          letterSpacing: ".2em",
          textTransform: "uppercase",
        }}
      >
        Menu
      </span>
      <span
        style={{
          color: HARVEST_COLORS.metadata,
          fontFamily: UI_FONT,
          fontSize: "0.7cqw",
          fontWeight: 400,
          letterSpacing: ".08em",
        }}
      >
        {menu.shop_name || "Harvest & Stone"}
      </span>
    </div>
  );
}

/* ============================================================
   CATEGORY HEADER — centered, geometric (dark text)
   ============================================================ */

function HarvestCategoryHeader({ category }: { category: Category }) {
  return (
    <header
      style={{
        width: "100%",
        maxWidth: "85%",
        margin: "0 auto 1cqw",
        textAlign: "center",
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.8cqw",
          marginBottom: "0.4cqw",
        }}
      >
        <DecorativeLine color={HARVEST_COLORS.lineLight} width="15%" />
        <h2
          style={{
            margin: 0,
            color: HARVEST_COLORS.category,
            fontFamily: DISPLAY_FONT,
            fontSize: "2.6cqw",
            fontWeight: 600,
            lineHeight: 1,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          {category.name}
        </h2>
        <DecorativeLine color={HARVEST_COLORS.lineLight} width="15%" />
      </div>
      <div
        style={{
          width: "30%",
          height: "1px",
          margin: "0.4cqw auto 0",
          background: HARVEST_COLORS.lineGold,
        }}
      />
    </header>
  );
}

/* ============================================================
   MENU ITEM — clean, centered, geometric (dark text)
   ============================================================ */

function HarvestMenuItem({
  item,
  mode,
}: {
  item: MenuItem;
  mode: DisplayMode;
}) {
  // Grid / Card modes (for compatibility)
  if (mode === "grid" || mode === "card") {
    return (
      <article
        style={{
          width: "100%",
          marginBottom: "0.8cqw",
          padding: "0.8cqw",
          border: `1px solid ${HARVEST_COLORS.lineLight}`,
          background: "rgba(255,255,255,0.50)",
          backdropFilter: "blur(2px)",
          boxSizing: "border-box",
          textAlign: "center",
        }}
      >
        {item.image_url ? (
          <div
            style={{
              width: "100%",
              aspectRatio: mode === "grid" ? "4 / 3" : "16 / 9",
              overflow: "hidden",
              marginBottom: "0.6cqw",
            }}
          >
            <img
              src={item.image_url}
              alt={item.name}
              loading="lazy"
              decoding="async"
              draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        ) : null}
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: "0.7cqw",
              flexWrap: "wrap",
            }}
          >
            <h3
              style={{
                margin: 0,
                color: HARVEST_COLORS.itemName,
                fontFamily: DISPLAY_FONT,
                fontSize: "1.6cqw",
                fontWeight: 600,
                lineHeight: 1.1,
              }}
            >
              {item.name}
            </h3>
            <span
              style={{
                color: HARVEST_COLORS.price,
                fontFamily: UI_FONT,
                fontSize: "1.4cqw",
                fontWeight: 700,
              }}
            >
              {item.price} DT
            </span>
          </div>
          {item.description ? (
            <p
              style={{
                margin: "0.3cqw 0 0",
                color: HARVEST_COLORS.description,
                fontFamily: DISPLAY_FONT,
                fontSize: "1cqw",
                fontStyle: "italic",
                lineHeight: 1.2,
              }}
            >
              {item.description}
            </p>
          ) : null}
          <ItemBadges item={item} />
        </div>
      </article>
    );
  }

  /* ============================================================
     LIST MODE — centered, framed, elegant (dark text)
     ============================================================ */

  return (
    <article
      style={{
        width: "100%",
        maxWidth: "85%",
        margin: "0 auto 0.6cqw",
        padding: "0.6cqw 0",
        borderBottom: `1px solid ${HARVEST_COLORS.lineLight}`,
        boxSizing: "border-box",
        textAlign: "center",
        position: "relative",
      }}
    >
      {/* Name + Price */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          gap: "0.8cqw",
          flexWrap: "wrap",
        }}
      >
        <h3
          style={{
            margin: 0,
            color: HARVEST_COLORS.itemName,
            fontFamily: DISPLAY_FONT,
            fontSize: "1.8cqw",
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: "0.01em",
          }}
        >
          {item.name}
        </h3>

        {/* Dot leader — geometric touch */}
        <span
          aria-hidden="true"
          style={{
            flex: 1,
            minWidth: "2cqw",
            maxWidth: "10cqw",
            borderBottom: "1px dotted rgba(0,0,0,0.15)",
            transform: "translateY(-0.2cqw)",
          }}
        />

        <span
          style={{
            color: HARVEST_COLORS.price,
            fontFamily: UI_FONT,
            fontSize: "1.7cqw",
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          {item.price} DT
        </span>
      </div>

      {/* Description */}
      {item.description ? (
        <p
          style={{
            margin: "0.2cqw 0 0",
            color: HARVEST_COLORS.description,
            fontFamily: DISPLAY_FONT,
            fontSize: "1.2cqw",
            fontStyle: "italic",
            fontWeight: 400,
            lineHeight: 1.2,
          }}
        >
          {item.description}
        </p>
      ) : null}

      <ItemBadges item={item} />
    </article>
  );
}

/* ============================================================
   RENDER CATEGORY LIST
   ============================================================ */

function renderCategoryList(list: Category[], displayMode: DisplayMode) {
  return (
    <>
      {list.map((category) => (
        <section
          key={category.id}
          style={{
            width: "100%",
            marginBottom: "1.2cqw",
            flexShrink: 0,
          }}
        >
          <HarvestCategoryHeader category={category} />
          <div
            style={
              displayMode === "grid"
                ? {
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    gap: "0.6cqw",
                    width: "100%",
                    maxWidth: "85%",
                    margin: "0 auto",
                  }
                : {
                    width: "100%",
                  }
            }
          >
            {category.menu_items.map((item) => (
              <HarvestMenuItem key={item.id} item={item} mode={displayMode} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

/* ============================================================
   COVER PAGE
   ============================================================ */

function renderCoverPage({
  menu,
  categories,
  tableNumber,
  totalDishes,
  pages,
}: {
  menu: MenuRecord;
  categories: Category[];
  tableNumber: string;
  totalDishes: number;
  pages: MenuPage[];
}) {
  return (
    <HarvestPageFrame pageNumber={1} totalPages={pages.length}>
      <RestaurantHeader menu={menu} />

      {/* Footer info on cover */}
      <div
        style={{
          position: "absolute",
          bottom: "2cqw",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "1cqw",
          color: HARVEST_COLORS.metadata,
          fontFamily: UI_FONT,
          fontSize: "0.65cqw",
          fontWeight: 500,
          letterSpacing: ".1em",
          textTransform: "uppercase",
        }}
      >
        <span>{categories.length} Categories</span>
        <Diamond size={4} color={HARVEST_COLORS.mutedGold} />
        <span>{totalDishes} Dishes</span>
        {tableNumber ? (
          <>
            <Diamond size={4} color={HARVEST_COLORS.mutedGold} />
            <span>Table {tableNumber}</span>
          </>
        ) : null}
      </div>
    </HarvestPageFrame>
  );
}

/* ============================================================
   CONTENT PAGE
   ============================================================ */

function renderContentPage({
  page,
  pageIndex,
  menu,
  displayMode,
  pages,
}: {
  page: { type: "content"; categories: Category[] };
  pageIndex: number;
  menu: MenuRecord;
  displayMode: DisplayMode;
  pages: MenuPage[];
}) {
  return (
    <HarvestPageFrame pageNumber={pageIndex + 1} totalPages={pages.length}>
      <ContentPageHeader menu={menu} />

      <div
        style={{
          width: "100%",
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {page.categories.map((category) => (
          <div key={category.id}>
            {renderCategoryList([category], displayMode)}
          </div>
        ))}
      </div>
    </HarvestPageFrame>
  );
}

/* ============================================================
   SEARCH RESULTS
   ============================================================ */

function renderSearchResults({
  menu,
  categories,
  displayMode,
  searchQuery,
  filteredDishes,
}: {
  menu: MenuRecord;
  categories: Category[];
  displayMode: DisplayMode;
  searchQuery: string;
  filteredDishes: number;
}) {
  return (
    <HarvestPageFrame>
      <ContentPageHeader menu={menu} />

      <div
        style={{
          width: "100%",
          flexShrink: 0,
          marginBottom: "1.5cqw",
          textAlign: "center",
        }}
      >
        <span
          style={{
            color: HARVEST_COLORS.metadata,
            fontFamily: UI_FONT,
            fontSize: "0.7cqw",
            fontWeight: 600,
            letterSpacing: ".18em",
            textTransform: "uppercase",
          }}
        >
          Search Results
        </span>
        <h1
          style={{
            margin: "0.4cqw 0 0",
            color: HARVEST_COLORS.shopName,
            fontFamily: DISPLAY_FONT,
            fontSize: "3.5cqw",
            fontWeight: 700,
            fontStyle: "italic",
            lineHeight: 1,
          }}
        >
          {searchQuery ? `"${searchQuery}"` : "Filtered Selection"}
        </h1>
        <p
          style={{
            margin: "0.4cqw 0 0",
            color: HARVEST_COLORS.description,
            fontFamily: DISPLAY_FONT,
            fontSize: "1.2cqw",
            fontStyle: "italic",
          }}
        >
          {filteredDishes} dishes selected
        </p>
        <div
          style={{
            width: "30%",
            height: "1px",
            margin: "0.8cqw auto 0",
            background: HARVEST_COLORS.lineGold,
          }}
        />
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
        {categories.length ? (
          renderCategoryList(categories, displayMode)
        ) : (
          <div style={{ textAlign: "center", paddingTop: "4cqw" }}>
            <Diamond color={HARVEST_COLORS.mutedGold} size={16} />
            <h2
              style={{
                margin: "1cqw 0 0",
                color: HARVEST_COLORS.shopName,
                fontFamily: DISPLAY_FONT,
                fontSize: "2.8cqw",
                fontWeight: 600,
                fontStyle: "italic",
              }}
            >
              Nothing found
            </h2>
            <p
              style={{
                margin: "0.4cqw 0 0",
                color: HARVEST_COLORS.description,
                fontFamily: DISPLAY_FONT,
                fontSize: "1.2cqw",
                fontStyle: "italic",
              }}
            >
              No dishes match your current search.
            </p>
          </div>
        )}
      </div>
    </HarvestPageFrame>
  );
}

/* ============================================================
   MAIN COMPONENT
   ============================================================ */

export function HarvestStoneTemplate({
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
  if (isFiltering) {
    return renderSearchResults({
      menu,
      categories,
      displayMode,
      searchQuery,
      filteredDishes,
    });
  }

  const page = pages[currentPageIndex];
  if (!page) return null;

  if (page.type === "cover") {
    return renderCoverPage({
      menu,
      categories,
      tableNumber,
      totalDishes,
      pages,
    });
  }

  return renderContentPage({
    page,
    pageIndex: currentPageIndex,
    menu,
    displayMode,
    pages,
  });
}

export default HarvestStoneTemplate;