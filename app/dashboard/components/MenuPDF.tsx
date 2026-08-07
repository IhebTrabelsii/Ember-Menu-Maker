"use client";

import { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

/* ==========================================================================
   TYPES
   ========================================================================== */

type MenuItem = {
  id: string;
  name: string;
  description?: string | null;
  price: number | string;
  image_url?: string | null;
  display_order?: number | null;
  category_id?: string;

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

type TextColors = {
  shopName: string;
  category: string;
  itemName: string;
  description: string;
  price: string;
  metadata: string;
};

interface MenuPDFProps {
  menuId: string;
  menuData: any;
  categoriesData: Category[];

  templateStyle?: string;
  accentColor?: string;
  layoutStyle?: string;
  fontFamily?: string;
  fontSize?: string;
}

/* ==========================================================================
   ROYAL GOLD — SAME DESIGN TOKENS AS page.tsx
   ========================================================================== */

const ROYAL = {
  bg: "#090706",
  bgSoft: "#110d0b",

  gold: "#E5BE63",
  goldBright: "#F2D58A",
  goldDark: "#8E6B29",

  ivory: "#F7F0DF",
  cream: "#E8DBC0",
  champagne: "#D9C8A4",

  muted: "#B5A78C",
  mutedDark: "#766C5C",

  border: "rgba(229,190,99,.28)",
  borderStrong: "rgba(229,190,99,.52)",
};

/* ==========================================================================
   MAHOGANY — mirrors the MAHOGANY constants used by MahoganyTemplate.tsx
   ========================================================================== */

const MAHOGANY = {
  bg: "#150605",
  bgSoft: "#1f0b09",

  gold: "#E3CF9A",
  goldBright: "#EFE0B8",
  goldDark: "#8A6B3E",

  ivory: "#F5ECD8",
  cream: "#E7D8B8",
  champagne: "#D8C69C",

  muted: "#BBA98A",
  mutedDark: "#7A6B52",

  border: "rgba(200,170,130,.28)",
  borderStrong: "rgba(200,170,130,.50)",
};

const FONTS = {
  display: "'Cinzel', Georgia, serif",
  accent: "'Cormorant Garamond', Georgia, serif",
  ui: "'Inter', ui-sans-serif, system-ui, sans-serif",
  arabic: "'Cairo', 'Inter', ui-sans-serif, sans-serif",
};

const DEFAULT_TEXT_COLORS: TextColors = {
  shopName: ROYAL.ivory,
  category: ROYAL.goldBright,
  itemName: ROYAL.ivory,
  description: ROYAL.champagne,
  price: ROYAL.goldBright,
  metadata: ROYAL.muted,
};

/* ==========================================================================
   A4
   ========================================================================== */

const A4 = {
  width: 794,
  height: 1123,
};

const ITEMS_PER_PAGE = 8;

/* ==========================================================================
   DIETARY
   ========================================================================== */

const DIETARY_ICONS: Record<
  string,
  {
    icon: string;
    label: string;
  }
> = {
  vegan: {
    icon: "🌱",
    label: "Vegan",
  },
  vegetarian: {
    icon: "🥬",
    label: "Vegetarian",
  },
  "gluten-free": {
    icon: "🌾",
    label: "Gluten-Free",
  },
  spicy: {
    icon: "🌶️",
    label: "Spicy",
  },
  "dairy-free": {
    icon: "🥛",
    label: "Dairy-Free",
  },
  "nut-free": {
    icon: "🥜",
    label: "Nut-Free",
  },
};

/* ==========================================================================
   TEMPLATE DEFINITIONS
   ========================================================================== */

const TEMPLATE_CONFIGS: Record<
  string,
  {
    id: string;
    label: string;
    implemented: boolean;
    background?: string;
  }
> = {
  modern: {
    id: "modern",
    label: "Modern",
    implemented: false,
  },
  vintage: {
    id: "vintage",
    label: "Vintage",
    implemented: false,
  },
  minimalist: {
    id: "minimalist",
    label: "Minimalist",
    implemented: false,
  },
  neon: {
    id: "neon",
    label: "Neon",
    implemented: false,
  },
  artdeco: {
    id: "artdeco",
    label: "Art Deco",
    implemented: false,
  },
  rustic: {
    id: "rustic",
    label: "Rustic",
    implemented: false,
  },
  darkluxe: {
    id: "darkluxe",
    label: "Dark Luxe",
    implemented: false,
  },
  royalgold: {
    id: "royalgold",
    label: "Royal Gold",
    implemented: true,
    background: "/templates/royal.jpg",
  },
  mahogany: {
    id: "mahogany",
    label: "Mahogany",
    implemented: true,
    background: "/templates/brown.png",
  },
  tropical: {
    id: "tropical",
    label: "Tropical",
    implemented: false,
  },
  nordic: {
    id: "nordic",
    label: "Nordic",
    implemented: false,
  },
  cyberpunk: {
    id: "cyberpunk",
    label: "Cyberpunk",
    implemented: false,
  },
};

const DEFAULT_TEMPLATE = TEMPLATE_CONFIGS.royalgold;

function resolveTemplate(templateStyle?: string | null) {
  if (!templateStyle) return DEFAULT_TEMPLATE;

  return TEMPLATE_CONFIGS[templateStyle] ?? DEFAULT_TEMPLATE;
}

/* ==========================================================================
   HELPERS
   ========================================================================== */

function isHexColor(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value.trim())
  );
}

function parseSavedColors(value: unknown): TextColors {
  if (typeof value !== "string") {
    return { ...DEFAULT_TEXT_COLORS };
  }

  try {
    const parsed = JSON.parse(value);

    if (
      parsed &&
      typeof parsed === "object" &&
      parsed.__royal === true
    ) {
      return {
        ...DEFAULT_TEXT_COLORS,
        ...(isHexColor(parsed.shopName)
          ? { shopName: parsed.shopName }
          : {}),
        ...(isHexColor(parsed.category)
          ? { category: parsed.category }
          : {}),
        ...(isHexColor(parsed.itemName)
          ? { itemName: parsed.itemName }
          : {}),
        ...(isHexColor(parsed.description)
          ? { description: parsed.description }
          : {}),
        ...(isHexColor(parsed.price)
          ? { price: parsed.price }
          : {}),
        ...(isHexColor(parsed.metadata)
          ? { metadata: parsed.metadata }
          : {}),
      };
    }

    if (isHexColor(value)) {
      return {
        ...DEFAULT_TEXT_COLORS,
        itemName: value,
        shopName: value,
      };
    }
  } catch {
    // Ignore malformed stored color JSON.
  }

  return { ...DEFAULT_TEXT_COLORS };
}

function hexToRgba(
  hex: string,
  alpha: number,
  fallback = "229,190,99",
) {
  if (!isHexColor(hex)) {
    return `rgba(${fallback},${alpha})`;
  }

  let clean = hex.replace("#", "");

  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((char) => char + char)
      .join("");
  }

  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);

  return `rgba(${r},${g},${b},${alpha})`;
}

/* ==========================================================================
   ORNAMENTS
   ========================================================================== */

function CornerFlourish({
  corner,
  color,
}: {
  corner: "tl" | "tr" | "bl" | "br";
  color: string;
}) {
  const top = corner === "tl" || corner === "tr";
  const left = corner === "tl" || corner === "bl";

  return (
    <div
      style={{
        position: "absolute",
        top: top ? 24 : undefined,
        bottom: !top ? 24 : undefined,
        left: left ? 24 : undefined,
        right: !left ? 24 : undefined,
        width: 46,
        height: 46,
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: top ? 0 : undefined,
          bottom: !top ? 0 : undefined,
          left: left ? 0 : undefined,
          right: !left ? 0 : undefined,
          width: 30,
          height: 30,
          borderTop: top ? `1px solid ${color}` : undefined,
          borderBottom: !top ? `1px solid ${color}` : undefined,
          borderLeft: left ? `1px solid ${color}` : undefined,
          borderRight: !left ? `1px solid ${color}` : undefined,
          opacity: 0.9,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: top ? 6 : undefined,
          bottom: !top ? 6 : undefined,
          left: left ? 6 : undefined,
          right: !left ? 6 : undefined,
          width: 18,
          height: 18,
          borderTop: top ? `1px solid ${color}` : undefined,
          borderBottom: !top ? `1px solid ${color}` : undefined,
          borderLeft: left ? `1px solid ${color}` : undefined,
          borderRight: !left ? `1px solid ${color}` : undefined,
          opacity: 0.3,
        }}
      />
    </div>
  );
}

function OrnamentDivider({
  color,
  width = 208,
}: {
  color: string;
  width?: number;
}) {
  return (
    <svg
      width={width}
      height="24"
      viewBox="0 0 208 24"
      fill="none"
      style={{
        display: "block",
        margin: "0 auto",
      }}
    >
      <path
        d="M4 12c27-12 43-12 66 0 13 7 22 7 34 0 12-7 21-7 34 0 23 12 39 12 66 0"
        stroke={color}
        strokeWidth="1"
        opacity=".82"
      />

      <circle
        cx="104"
        cy="12"
        r="3"
        fill={color}
      />

      <circle
        cx="104"
        cy="12"
        r="6"
        stroke={color}
        strokeWidth=".7"
        opacity=".45"
      />
    </svg>
  );
}

/* ==========================================================================
   ROYAL PAGE FRAME
   ========================================================================== */

function RoyalPageFrame({
  children,
  pageNumber,
  totalPages,
  colors,
}: {
  children: React.ReactNode;
  pageNumber: number;
  totalPages: number;
  colors: TextColors;
}) {
  return (
    <article
      className="menu-pdf-page"
      style={{
        position: "relative",
        width: A4.width,
        height: A4.height,
        overflow: "hidden",
        boxSizing: "border-box",

        background:
          "linear-gradient(135deg,#090706,#120c0a 55%,#080605)",

        color: colors.itemName,

        fontFamily: FONTS.ui,
      }}
    >
      <img
        src="/templates/royal.jpg"
        alt=""
        aria-hidden="true"
        crossOrigin="anonymous"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
          pointerEvents: "none",
          userSelect: "none",
          zIndex: 0,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 1,
          background:
            "linear-gradient(100deg,rgba(8,5,4,.06) 0%,rgba(9,6,5,.28) 30%,rgba(9,6,5,.72) 62%,rgba(9,6,5,.91) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 2,
          background:
            "radial-gradient(circle at 50% 10%,rgba(229,190,99,.08),transparent 32%),linear-gradient(180deg,transparent 0%,rgba(0,0,0,.28) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 18,
          border: `1px solid ${colors.price === ROYAL.goldBright
            ? ROYAL.borderStrong
            : hexToRgba(colors.price, 0.52)
            }`,
          pointerEvents: "none",
          zIndex: 4,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 24,
          border: "1px solid rgba(229,190,99,.11)",
          pointerEvents: "none",
          zIndex: 4,
        }}
      />

      <CornerFlourish
        corner="tl"
        color={colors.price}
      />

      <CornerFlourish
        corner="tr"
        color={colors.price}
      />

      <CornerFlourish
        corner="bl"
        color={colors.price}
      />

      <CornerFlourish
        corner="br"
        color={colors.price}
      />

      <div
        style={{
          position: "relative",
          zIndex: 10,
          height: "100%",
        }}
      >
        {children}
      </div>

      <div
        style={{
          position: "absolute",
          left: 48,
          right: 48,
          bottom: 28,
          zIndex: 20,

          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",

          color: colors.metadata,
          fontFamily: FONTS.ui,
          fontSize: 9,
          fontWeight: 600,
          letterSpacing: ".24em",
          textTransform: "uppercase",
        }}
      >
        <span>
          {pageNumber === 1
            ? "Fine Dining"
            : "Curated Selection"}
        </span>

        <span
          style={{
            color: colors.price,
          }}
        >
          ◆
        </span>

        <span>
          {String(pageNumber).padStart(2, "0")} /{" "}
          {String(totalPages).padStart(2, "0")}
        </span>
      </div>
    </article>
  );
}

/* ==========================================================================
   MAHOGANY PAGE FRAME – CENTERED (matches browser template)
   ========================================================================== */

function MahoganyPageFrame({
  children,
  pageNumber,
  totalPages,
  colors,
}: {
  children: React.ReactNode;
  pageNumber: number;
  totalPages: number;
  colors: TextColors;
}) {
  return (
    <article
      className="menu-pdf-page"
      style={{
        position: "relative",
        width: A4.width,
        height: A4.height,
        overflow: "hidden",
        boxSizing: "border-box",

        background:
          "linear-gradient(135deg,#1a0a06,#2a0f0b 55%,#0d0503)",

        color: colors.itemName,

        fontFamily: FONTS.ui,
      }}
    >
      {/* BACKGROUND IMAGE */}
      <img
        src="/templates/brown.png"
        alt=""
        aria-hidden="true"
        crossOrigin="anonymous"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
          pointerEvents: "none",
          userSelect: "none",
          zIndex: 0,
        }}
      />

      {/* READABILITY WASH */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 1,
          background:
            "linear-gradient(180deg, rgba(0,0,0,.10) 0%, transparent 14%, transparent 86%, rgba(0,0,0,.18) 100%)",
        }}
      />

      {/* FRAME BORDERS */}
      <div
        style={{
          position: "absolute",
          inset: 18,
          border: `1px solid ${colors.price === ROYAL.goldBright || colors.price === MAHOGANY.goldBright
            ? MAHOGANY.borderStrong
            : hexToRgba(colors.price, 0.5, "200,170,130")
            }`,
          pointerEvents: "none",
          zIndex: 4,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 24,
          border: "1px solid rgba(200,170,130,.10)",
          pointerEvents: "none",
          zIndex: 4,
        }}
      />

      {/* CORNERS */}
      <CornerFlourish corner="tl" color={colors.price} />
      <CornerFlourish corner="tr" color={colors.price} />
      <CornerFlourish corner="bl" color={colors.price} />
      <CornerFlourish corner="br" color={colors.price} />

      {/* CONTENT – CENTERED */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 580,
            padding: "40px 48px",
          }}
        >
          {children}
        </div>
      </div>

      {/* FOOTER – CENTERED */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 28,
          zIndex: 20,

          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,

          color: colors.metadata,
          fontFamily: FONTS.ui,
          fontSize: 9,
          fontWeight: 600,
          letterSpacing: ".24em",
          textTransform: "uppercase",
        }}
      >
        <span>
          {pageNumber === 1 ? "Fine Dining" : "Curated Selection"}
        </span>

        <span style={{ color: colors.price }}>◆</span>

        <span>
          {String(pageNumber).padStart(2, "0")} /{" "}
          {String(totalPages).padStart(2, "0")}
        </span>
      </div>
    </article>
  );
}

/* ==========================================================================
   BADGES
   ========================================================================== */

function ItemBadges({
  item,
  colors,
}: {
  item: MenuItem;
  colors: TextColors;
}) {
  const badges: React.ReactNode[] = [];

  if (item.is_chef_special) {
    badges.push(
      <span
        key="chef"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          borderRadius: 999,
          padding: "4px 10px",

          color: colors.price,
          background: hexToRgba(colors.price, 0.09),
          border: `1px solid ${hexToRgba(colors.price, 0.38)}`,

          fontFamily: FONTS.ui,
          fontSize: 9,
          letterSpacing: ".06em",
          textTransform: "uppercase",
          lineHeight: 1,
        }}
      >
        ★ Chef&apos;s Selection
      </span>,
    );
  }

  if (item.is_popular) {
    badges.push(
      <span
        key="popular"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          borderRadius: 999,
          padding: "4px 10px",

          color: colors.metadata,
          background: "rgba(255,255,255,.035)",
          border: `1px solid ${hexToRgba(colors.price, 0.18)}`,

          fontFamily: FONTS.ui,
          fontSize: 9,
          lineHeight: 1,
        }}
      >
        🔥 Popular
      </span>,
    );
  }

  (item.dietary_tags || []).forEach((tag) => {
    const meta = DIETARY_ICONS[tag];

    if (!meta) return;

    badges.push(
      <span
        key={tag}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          borderRadius: 999,
          padding: "4px 10px",

          color: colors.metadata,
          background: "rgba(255,255,255,.025)",
          border: `1px solid ${hexToRgba(colors.price, 0.14)}`,

          fontFamily: FONTS.ui,
          fontSize: 9,
          lineHeight: 1,
        }}
      >
        {meta.icon} {meta.label}
      </span>,
    );
  });

  if (!badges.length) return null;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 6,
        marginTop: 12,
      }}
    >
      {badges}
    </div>
  );
}

/* ==========================================================================
   ROYAL MENU ITEM
   ========================================================================== */

function RoyalMenuItem({
  item,
  colors,
  layoutStyle,
}: {
  item: MenuItem;
  colors: TextColors;
  layoutStyle: string;
}) {
  const image =
    item.image_url ? (
      <img
        src={item.image_url}
        alt={item.name || "Menu item"}
        crossOrigin="anonymous"
        style={{
          width:
            layoutStyle === "image-top"
              ? "100%"
              : layoutStyle === "image-right" ||
                layoutStyle === "image-left"
                ? 96
                : 96,

          height:
            layoutStyle === "image-top"
              ? 150
              : 96,

          objectFit: "cover",
          borderRadius: 2,
          flexShrink: 0,
          display: "block",

          border: `1px solid ${hexToRgba(
            colors.price,
            0.35,
          )}`,

          boxShadow:
            "0 8px 24px rgba(0,0,0,.35)",
        }}
      />
    ) : null;

  const title = (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 12,
        minWidth: 0,
        width: "100%",
      }}
    >
      <h3
        style={{
          minWidth: 0,
          margin: 0,

          color: colors.itemName,
          fontFamily: FONTS.display,

          fontSize:
            layoutStyle === "image-top"
              ? 16
              : 16,

          fontWeight: 600,
          letterSpacing: ".035em",
          lineHeight: 1.25,

          textShadow:
            "0 2px 10px rgba(0,0,0,.82)",

          overflowWrap: "break-word",
        }}
      >
        {item.name}
      </h3>

      <span
        style={{
          flex: 1,
          minWidth: 18,
          borderBottom: `1px dotted ${hexToRgba(
            colors.price,
            0.26,
          )}`,
          transform: "translateY(-3px)",
        }}
      />

      <span
        style={{
          flexShrink: 0,
          whiteSpace: "nowrap",

          color: colors.price,
          fontFamily: FONTS.accent,
          fontSize: 20,
          fontWeight: 600,

          textShadow:
            "0 2px 9px rgba(0,0,0,.8)",
        }}
      >
        {item.price} DT
      </span>
    </div>
  );

  const text = (
    <div
      style={{
        flex: 1,
        minWidth: 0,
      }}
    >
      {title}

      {item.description && (
        <p
          style={{
            margin: "8px 0 0",

            color: colors.description,
            fontFamily: FONTS.accent,
            fontSize: 15,
            fontStyle: "italic",
            lineHeight: 1.45,

            textShadow:
              "0 2px 8px rgba(0,0,0,.75)",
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

  if (layoutStyle === "image-top" && image) {
    return (
      <article
        style={{
          padding: "16px 0",
          borderBottom: `1px solid ${hexToRgba(
            colors.price,
            0.09,
          )}`,
        }}
      >
        <div
          style={{
            marginBottom: 12,
          }}
        >
          {image}
        </div>

        {text}
      </article>
    );
  }

  if (layoutStyle === "image-right" && image) {
    return (
      <article
        style={{
          display: "flex",
          gap: 18,
          alignItems: "flex-start",
          padding: "16px 0",

          borderBottom: `1px solid ${hexToRgba(
            colors.price,
            0.09,
          )}`,
        }}
      >
        {text}

        {image}
      </article>
    );
  }

  return (
    <article
      style={{
        display: "flex",
        gap: 18,
        alignItems: "flex-start",
        padding: "16px 0",

        borderBottom: `1px solid ${hexToRgba(
          colors.price,
          0.09,
        )}`,
      }}
    >
      {image}

      {text}
    </article>
  );
}

/* ==========================================================================
   MAHOGANY MENU ITEM – CENTERED
   ========================================================================== */

function MahoganyMenuItem({
  item,
  colors,
  layoutStyle,
}: {
  item: MenuItem;
  colors: TextColors;
  layoutStyle: string;
}) {
  const image =
    item.image_url ? (
      <img
        src={item.image_url}
        alt={item.name || "Menu item"}
        crossOrigin="anonymous"
        style={{
          width:
            layoutStyle === "image-top"
              ? "100%"
              : 80,

          height: layoutStyle === "image-top" ? 140 : 80,

          objectFit: "cover",
          borderRadius: 3,
          flexShrink: 0,
          display: "block",

          border: `1px solid ${hexToRgba(colors.price, 0.3, "200,170,130")}`,
          boxShadow: "0 6px 18px rgba(0,0,0,.3)",
        }}
      />
    ) : null;

  const title = (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 10,
        minWidth: 0,
        width: "100%",
      }}
    >
      <h3
        style={{
          minWidth: 0,
          margin: 0,

          color: colors.itemName,
          fontFamily: FONTS.display,
          fontSize: 18,
          fontWeight: 600,
          letterSpacing: ".02em",
          lineHeight: 1.25,

          textShadow: "0 2px 8px rgba(0,0,0,.85)",
          overflowWrap: "break-word",
        }}
      >
        {item.name}
      </h3>

      <span
        style={{
          flex: 1,
          minWidth: 16,
          borderBottom: `1px dotted ${hexToRgba(colors.price, 0.22, "200,170,130")}`,
          transform: "translateY(-3px)",
        }}
      />

      <span
        style={{
          flexShrink: 0,
          whiteSpace: "nowrap",

          color: colors.price,
          fontFamily: FONTS.accent,
          fontSize: 20,
          fontWeight: 600,

          textShadow: "0 2px 8px rgba(0,0,0,.8)",
        }}
      >
        {item.price} DT
      </span>
    </div>
  );

  const text = (
    <div style={{ flex: 1, minWidth: 0 }}>
      {title}

      {item.description && (
        <p
          style={{
            margin: "6px 0 0",

            color: colors.description,
            fontFamily: FONTS.accent,
            fontSize: 14,
            fontStyle: "italic",
            lineHeight: 1.4,

            textShadow: "0 2px 6px rgba(0,0,0,.75)",
          }}
        >
          {item.description}
        </p>
      )}

      <ItemBadges item={item} colors={colors} />
    </div>
  );

  if (layoutStyle === "image-top" && image) {
    return (
      <article
        style={{
          padding: "13px 0",
          borderBottom: "1px solid rgba(200,170,130,.09)",
        }}
      >
        <div style={{ marginBottom: 10 }}>{image}</div>
        {text}
      </article>
    );
  }

  if (layoutStyle === "image-right" && image) {
    return (
      <article
        style={{
          display: "flex",
          gap: 14,
          alignItems: "flex-start",
          padding: "13px 0",
          borderBottom: "1px solid rgba(200,170,130,.09)",
        }}
      >
        {text}
        {image}
      </article>
    );
  }

  return (
    <article
      style={{
        display: "flex",
        gap: 14,
        alignItems: "flex-start",
        padding: "13px 0",
        borderBottom: "1px solid rgba(200,170,130,.09)",
      }}
    >
      {image}
      {text}
    </article>
  );
}

/* ==========================================================================
   ROYAL CATEGORY HEADER
   ========================================================================== */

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
    <header
      style={{
        position: "relative",
        textAlign: "center",
        marginBottom: 28,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,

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

        <span>
          {String(index + 1).padStart(2, "0")}
        </span>

        <span
          style={{
            width: 24,
            height: 1,
            background: `linear-gradient(90deg,${colors.price},transparent)`,
          }}
        />
      </div>

      <h2
        style={{
          margin: "12px 0 0",

          color: colors.category,
          fontFamily: FONTS.display,
          fontSize: 29,
          fontWeight: 600,
          letterSpacing: ".13em",
          lineHeight: 1.2,
          textTransform: "uppercase",

          textShadow:
            "0 3px 16px rgba(0,0,0,.85)",
        }}
      >
        {category.name}
      </h2>

      <div
        style={{
          marginTop: 7,
        }}
      >
        <OrnamentDivider
          color={colors.price}
          width={176}
        />
      </div>
    </header>
  );
}

/* ==========================================================================
   MAHOGANY CATEGORY HEADER – NO NUMBERS, CENTERED
   ========================================================================== */

function MahoganyCategoryHeader({
  category,
  colors,
}: {
  category: Category;
  colors: TextColors;
}) {
  return (
    <header
      style={{
        position: "relative",
        textAlign: "center",
        marginBottom: 28,
      }}
    >
      {/* Subtle divider above title */}
      <div
        style={{
          width: 48,
          height: 1,
          margin: "0 auto 12px",
          background: `linear-gradient(90deg, transparent, ${colors.price}, transparent)`,
          opacity: 0.4,
        }}
      />

      <h2
        style={{
          margin: 0,

          color: colors.category,
          fontFamily: FONTS.display,
          fontSize: 32,
          fontWeight: 600,
          letterSpacing: ".08em",
          lineHeight: 1.2,
          textTransform: "uppercase",

          textShadow: "0 3px 16px rgba(0,0,0,.85)",
        }}
      >
        {category.name}
      </h2>

      <OrnamentDivider
        color={colors.price}
        width={160}
      />
    </header>
  );
}

/* ==========================================================================
   ROYAL COVER
   ========================================================================== */

function RoyalCover({
  menu,
  categories,
  colors,
  totalPages,
}: {
  menu: any;
  categories: Category[];
  colors: TextColors;
  totalPages: number;
}) {
  const totalDishes = categories.reduce(
    (total, category) =>
      total + (category.menu_items?.length || 0),
    0,
  );

  const firstLetter = (
    menu?.shop_name || "R"
  )
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <RoyalPageFrame
      pageNumber={1}
      totalPages={totalPages}
      colors={colors}
    >
      <div
        style={{
          minHeight: "100%",
          boxSizing: "border-box",

          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",

          textAlign: "center",

          padding:
            "90px 70px 110px",

          fontFamily: FONTS.ui,
        }}
      >
        <div
          style={{
            marginBottom: 28,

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

        {menu?.logo_url ? (
          <div
            style={{
              position: "relative",

              width: 190,
              height: 140,

              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              marginBottom: 32,

              border:
                `1px solid ${colors.price}`,

              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 8,
                border:
                  `1px solid ${hexToRgba(
                    colors.price,
                    0.24,
                  )}`,
              }}
            />

            <img
              src={menu.logo_url}
              alt={
                menu.shop_name ||
                "Restaurant logo"
              }
              crossOrigin="anonymous"
              style={{
                maxWidth: "75%",
                maxHeight: "75%",
                objectFit: "contain",

                filter:
                  "drop-shadow(0 8px 22px rgba(0,0,0,.7))",
              }}
            />
          </div>
        ) : (
          <div
            style={{
              position: "relative",

              width: 105,
              height: 105,

              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              marginBottom: 32,

              border:
                `1px solid ${colors.price}`,

              color: colors.price,
              fontFamily: FONTS.display,
              fontSize: 40,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 8,
                border:
                  "1px solid rgba(229,190,99,.24)",
              }}
            />

            {firstLetter}
          </div>
        )}

        <h1
          style={{
            maxWidth: 650,
            margin: 0,

            color: colors.shopName,
            fontFamily: FONTS.display,
            fontSize: 54,
            lineHeight: 1.05,
            fontWeight: 500,
            letterSpacing: ".12em",
            textTransform: "uppercase",

            textShadow:
              "0 5px 30px rgba(0,0,0,.9)",
          }}
        >
          {menu?.shop_name || "Restaurant"}
        </h1>

        <div
          style={{
            marginTop: 20,
          }}
        >
          <OrnamentDivider
            color={colors.price}
            width={220}
          />
        </div>

        <div
          style={{
            marginTop: 12,

            color: colors.price,
            fontFamily: FONTS.display,
            fontSize: 34,
            letterSpacing: ".32em",
            marginLeft: ".32em",
          }}
        >
          MENU
        </div>

        {menu?.shop_description && (
          <p
            style={{
              maxWidth: 620,

              margin:
                "24px auto 0",

              color: colors.description,
              fontFamily: FONTS.accent,
              fontSize: 20,
              lineHeight: 1.45,
              fontStyle: "italic",
            }}
          >
            {menu.shop_description}
          </p>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,

            marginTop: 48,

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

          <span
            style={{
              color: colors.price,
            }}
          >
            ◆
          </span>

          <span>
            {totalDishes} DISHES
          </span>
        </div>
      </div>
    </RoyalPageFrame>
  );
}

/* ==========================================================================
   MAHOGANY COVER – CENTERED
   ========================================================================== */

function MahoganyCover({
  menu,
  categories,
  colors,
  totalPages,
}: {
  menu: any;
  categories: Category[];
  colors: TextColors;
  totalPages: number;
}) {
  const totalDishes = categories.reduce(
    (total, category) => total + (category.menu_items?.length || 0),
    0,
  );

  const firstLetter = (menu?.shop_name || "M").trim().charAt(0).toUpperCase();

  return (
    <MahoganyPageFrame pageNumber={1} totalPages={totalPages} colors={colors}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",

          textAlign: "center",

          minHeight: A4.height - 80,

          padding: "40px 0",

          fontFamily: FONTS.ui,
        }}
      >
        <div
          style={{
            marginBottom: 24,

            color: colors.metadata,
            fontFamily: FONTS.ui,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: ".4em",
            textTransform: "uppercase",
          }}
        >
          ESTABLISHED
          <span style={{ color: colors.price, margin: "0 10px" }}>•</span>
          FINE DINING
        </div>

        {menu?.logo_url ? (
          <div
            style={{
              position: "relative",
              width: 150,
              height: 110,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
              border: `1px solid ${colors.price}`,
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 8,
                border: `1px solid ${hexToRgba(colors.price, 0.24, "200,170,130")}`,
              }}
            />
            <img
              src={menu.logo_url}
              alt={menu.shop_name || "Restaurant logo"}
              crossOrigin="anonymous"
              style={{
                maxWidth: "75%",
                maxHeight: "75%",
                objectFit: "contain",
                filter: "drop-shadow(0 8px 20px rgba(0,0,0,.7))",
              }}
            />
          </div>
        ) : (
          <div
            style={{
              position: "relative",
              width: 95,
              height: 95,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
              border: `1px solid ${colors.price}`,
              color: colors.price,
              fontFamily: FONTS.display,
              fontSize: 36,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 8,
                border: "1px solid rgba(200,170,130,.2)",
              }}
            />
            {firstLetter}
          </div>
        )}

        <h1
          style={{
            maxWidth: 500,
            margin: 0,

            color: colors.shopName,
            fontFamily: FONTS.display,
            fontSize: 48,
            lineHeight: 1.08,
            fontWeight: 500,
            letterSpacing: ".08em",
            textTransform: "uppercase",

            textShadow: "0 5px 24px rgba(0,0,0,.9)",
          }}
        >
          {menu?.shop_name || "Restaurant"}
        </h1>

        <div style={{ marginTop: 18 }}>
          <OrnamentDivider color={colors.price} width={180} />
        </div>

        <div
          style={{
            marginTop: 10,
            color: colors.price,
            fontFamily: FONTS.display,
            fontSize: 30,
            letterSpacing: ".28em",
            marginLeft: ".28em",
          }}
        >
          MENU
        </div>

        {menu?.shop_description && (
          <p
            style={{
              maxWidth: 420,
              margin: "20px auto 0",

              color: colors.description,
              fontFamily: FONTS.accent,
              fontSize: 17,
              lineHeight: 1.5,
              fontStyle: "italic",
            }}
          >
            {menu.shop_description}
          </p>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            marginTop: 40,

            color: colors.metadata,
            fontFamily: FONTS.ui,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: ".2em",
          }}
        >
          <span>{categories.length} CATEGORIES</span>
          <span style={{ color: colors.price }}>◆</span>
          <span>{totalDishes} DISHES</span>
        </div>
      </div>
    </MahoganyPageFrame>
  );
}

/* ==========================================================================
   ROYAL CONTENT PAGE
   ========================================================================== */

function RoyalContentPage({
  menu,
  categories,
  colors,
  pageNumber,
  totalPages,
  layoutStyle,
}: {
  menu: any;
  categories: Category[];
  colors: TextColors;
  pageNumber: number;
  totalPages: number;
  layoutStyle: string;
}) {
  return (
    <RoyalPageFrame
      pageNumber={pageNumber}
      totalPages={totalPages}
      colors={colors}
    >
      <div
        style={{
          boxSizing: "border-box",
          height: "100%",

          padding:
            "64px 70px 100px",

          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",

            paddingBottom: 12,
            marginBottom: 32,

            borderBottom:
              "1px solid rgba(229,190,99,.20)",

            color: colors.metadata,
            fontFamily: FONTS.ui,
            fontSize: 9,
            fontWeight: 600,
            letterSpacing: ".24em",
            textTransform: "uppercase",
          }}
        >
          <span>
            {menu?.shop_name ||
              "Restaurant"}
          </span>

          <span
            style={{
              color: colors.price,
            }}
          >
            MENU
          </span>
        </div>

        <div>
          {categories.map(
            (category, categoryIndex) => (
              <section
                key={category.id}
                style={{
                  marginBottom:
                    categoryIndex <
                    categories.length - 1
                      ? 44
                      : 0,
                }}
              >
                <RoyalCategoryHeader
                  category={category}
                  colors={colors}
                  index={categoryIndex}
                />

                <div>
                  {category.menu_items.map(
                    (item) => (
                      <RoyalMenuItem
                        key={item.id}
                        item={item}
                        colors={colors}
                        layoutStyle={
                          layoutStyle
                        }
                      />
                    ),
                  )}
                </div>
              </section>
            ),
          )}
        </div>
      </div>
    </RoyalPageFrame>
  );
}

/* ==========================================================================
   MAHOGANY CONTENT PAGE – CENTERED
   ========================================================================== */

function MahoganyContentPage({
  menu,
  categories,
  colors,
  pageNumber,
  totalPages,
  layoutStyle,
}: {
  menu: any;
  categories: Category[];
  colors: TextColors;
  pageNumber: number;
  totalPages: number;
  layoutStyle: string;
}) {
  return (
    <MahoganyPageFrame
      pageNumber={pageNumber}
      totalPages={totalPages}
      colors={colors}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 580,
          margin: "0 auto",
          padding: "20px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",

            paddingBottom: 10,
            marginBottom: 28,

            borderBottom: "1px solid rgba(200,170,130,.16)",

            color: colors.metadata,
            fontFamily: FONTS.ui,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: ".2em",
            textTransform: "uppercase",
          }}
        >
          <span>{menu?.shop_name || "Restaurant"}</span>
          <span style={{ color: colors.price }}>MENU</span>
        </div>

        <div>
          {categories.map((category, categoryIndex) => (
            <section
              key={category.id}
              style={{
                marginBottom:
                  categoryIndex < categories.length - 1 ? 38 : 0,
              }}
            >
              <MahoganyCategoryHeader
                category={category}
                colors={colors}
              />

              <div>
                {category.menu_items.map((item) => (
                  <MahoganyMenuItem
                    key={item.id}
                    item={item}
                    colors={colors}
                    layoutStyle={layoutStyle}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </MahoganyPageFrame>
  );
}

/* ==========================================================================
   GENERIC TEMPLATE
   ========================================================================== */

function GenericMenuPage({
  menu,
  categories,
  colors,
  pageNumber,
  totalPages,
  layoutStyle,
  fontFamily,
  fontSize,
}: {
  menu: any;
  categories: Category[];
  colors: TextColors;
  pageNumber: number;
  totalPages: number;
  layoutStyle: string;
  fontFamily: string;
  fontSize: string;
}) {
  const uiFont = fontFamily || FONTS.ui;

  return (
    <article
      className="menu-pdf-page"
      style={{
        width: A4.width,
        height: A4.height,

        boxSizing: "border-box",

        position: "relative",
        overflow: "hidden",

        background:
          "linear-gradient(135deg,#111827,#0f172a)",

        color: colors.itemName,

        fontFamily: uiFont,
      }}
    >
      <div
        style={{
          height: 160,

          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",

          textAlign: "center",

          padding: "25px 70px",

          borderBottom:
            "1px solid rgba(255,255,255,.08)",
        }}
      >
        {menu?.logo_url ? (
          <img
            src={menu.logo_url}
            alt={
              menu.shop_name ||
              "Restaurant logo"
            }
            crossOrigin="anonymous"
            style={{
              maxWidth: 100,
              maxHeight: 55,
              objectFit: "contain",
              marginBottom: 12,
            }}
          />
        ) : null}

        <h1
          style={{
            margin: 0,

            color: colors.shopName,
            fontFamily: uiFont,
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          {menu?.shop_name ||
            "Restaurant"}
        </h1>

        {menu?.shop_description && (
          <p
            style={{
              margin: "8px 0 0",
              maxWidth: 520,

              color: colors.description,
              fontFamily: uiFont,
              fontSize: 12,
              lineHeight: 1.4,
            }}
          >
            {menu.shop_description}
          </p>
        )}
      </div>

      <div
        style={{
          padding:
            "38px 58px 80px",
          boxSizing: "border-box",
        }}
      >
        {categories.map(
          (category, categoryIndex) => (
            <section
              key={category.id}
              style={{
                marginBottom:
                  categoryIndex <
                  categories.length - 1
                    ? 38
                    : 0,
              }}
            >
              <h2
                style={{
                  margin:
                    "0 0 20px",

                  paddingBottom: 8,

                  color: colors.category,
                  fontFamily: uiFont,
                  fontSize: 20,
                  fontWeight: 600,

                  borderBottom:
                    "1px solid rgba(255,255,255,.08)",
                }}
              >
                {category.name}
              </h2>

              <div>
                {category.menu_items.map(
                  (item) => {
                    const image =
                      item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          crossOrigin="anonymous"
                          style={{
                            width:
                              layoutStyle ===
                              "image-top"
                                ? "100%"
                                : 64,

                            height:
                              layoutStyle ===
                              "image-top"
                                ? 110
                                : 64,

                            objectFit:
                              "cover",

                            borderRadius: 8,

                            flexShrink: 0,
                          }}
                        />
                      ) : null;

                    const text = (
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems:
                              "baseline",
                            gap: 12,
                          }}
                        >
                          <h3
                            style={{
                              margin: 0,
                              minWidth: 0,

                              color:
                                colors.itemName,
                              fontFamily:
                                uiFont,
                              fontSize:
                                parseInt(
                                  fontSize ||
                                    "16",
                                  10,
                                ) || 16,
                              fontWeight: 500,
                            }}
                          >
                            {item.name}
                          </h3>

                          <span
                            style={{
                              flex: 1,
                              borderBottom:
                                "1px dotted rgba(255,255,255,.15)",
                              transform:
                                "translateY(-3px)",
                            }}
                          />

                          <span
                            style={{
                              flexShrink: 0,

                              color:
                                colors.price,
                              fontFamily:
                                uiFont,
                              fontSize: 16,
                              fontWeight: 600,
                            }}
                          >
                            {item.price} DT
                          </span>
                        </div>

                        {item.description && (
                          <p
                            style={{
                              margin:
                                "5px 0 0",

                              color:
                                colors.description,
                              fontFamily:
                                uiFont,
                              fontSize: 13,
                              lineHeight: 1.4,
                            }}
                          >
                            {
                              item.description
                            }
                          </p>
                        )}

                        <ItemBadges
                          item={item}
                          colors={colors}
                        />
                      </div>
                    );

                    if (
                      layoutStyle ===
                        "image-top" &&
                      image
                    ) {
                      return (
                        <div
                          key={item.id}
                          style={{
                            padding:
                              "12px 0",
                            borderBottom:
                              "1px solid rgba(255,255,255,.06)",
                          }}
                        >
                          <div
                            style={{
                              marginBottom: 9,
                            }}
                          >
                            {image}
                          </div>

                          {text}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        style={{
                          display: "flex",

                          flexDirection:
                            layoutStyle ===
                            "image-right"
                              ? "row-reverse"
                              : "row",

                          gap: 16,
                          alignItems:
                            "flex-start",

                          padding:
                            "12px 0",

                          borderBottom:
                            "1px solid rgba(255,255,255,.06)",
                        }}
                      >
                        {image}

                        {text}
                      </div>
                    );
                  },
                )}
              </div>
            </section>
          ),
        )}
      </div>

      <div
        style={{
          position: "absolute",
          left: 58,
          right: 58,
          bottom: 28,

          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",

          color: colors.metadata,
          fontFamily: uiFont,
          fontSize: 8,
          letterSpacing: ".18em",
          textTransform: "uppercase",
        }}
      >
        <span>
          {menu?.shop_name ||
            "Restaurant"}
        </span>

        <span>
          {String(pageNumber).padStart(
            2,
            "0",
          )}{" "}
          /{" "}
          {String(totalPages).padStart(
            2,
            "0",
          )}
        </span>
      </div>
    </article>
  );
}

/* ==========================================================================
   COMPONENT
   ========================================================================== */

export default function MenuPDF({
  menuId,
  menuData,
  categoriesData,
  templateStyle = "royalgold",
  accentColor = ROYAL.goldBright,
  layoutStyle = "image-left",
  fontFamily = "Inter",
  fontSize = "16px",
}: MenuPDFProps) {
  const [loading, setLoading] =
    useState(false);

  const pagesRef =
    useRef<HTMLDivElement>(null);

  const template =
    resolveTemplate(templateStyle);

  const isRoyal =
    template.implemented && template.id === "royalgold";

  const isMahogany =
    template.implemented && template.id === "mahogany";

  const colors = useMemo(() => {
    const saved =
      parseSavedColors(
        menuData?.primary_color,
      );

    if (
      isHexColor(accentColor) &&
      !menuData?.primary_color
    ) {
      saved.price = accentColor;
      saved.category = accentColor;
    }

    return saved;
  }, [
    menuData?.primary_color,
    accentColor,
  ]);

  const categories = useMemo(() => {
    return (categoriesData || [])
      .map((category) => ({
        ...category,

        menu_items: [
          ...(category.menu_items || []),
        ]
          .filter(
            (item) =>
              item.is_available !== false,
          )
          .sort(
            (a, b) =>
              (a.display_order ?? 0) -
              (b.display_order ?? 0),
          ),
      }))
      .filter(
        (category) =>
          category.menu_items.length > 0,
      );
  }, [categoriesData]);

  const pages = useMemo(() => {
    const result: Array<{
      type: "cover";
    } | {
      type: "content";
      categories: Category[];
    }> = [
      {
        type: "cover",
      },
    ];

    let currentCategories: Category[] =
      [];

    let currentCount = 0;

    const flush = () => {
      if (!currentCategories.length) {
        return;
      }

      result.push({
        type: "content",
        categories:
          currentCategories,
      });

      currentCategories = [];
      currentCount = 0;
    };

    categories.forEach((category) => {
      const itemCount =
        category.menu_items.length;

      if (
        currentCategories.length &&
        currentCount + itemCount >
          ITEMS_PER_PAGE
      ) {
        flush();
      }

      currentCategories.push(
        category,
      );

      currentCount += itemCount;
    });

    flush();

    return result;
  }, [categories]);

  const generatePDF = async () => {
    if (!pagesRef.current) {
      return;
    }

    setLoading(true);

    try {
      if (
        typeof document !==
          "undefined" &&
        (document as any).fonts?.ready
      ) {
        await (
          document as any
        ).fonts.ready;
      }

      const images =
        Array.from(
          pagesRef.current.querySelectorAll<HTMLImageElement>(
            "img",
          ),
        );

      await Promise.all(
        images.map(
          (img) =>
            new Promise<void>(
              (resolve) => {
                if (
                  img.complete
                ) {
                  resolve();
                  return;
                }

                const done = () =>
                  resolve();

                img.addEventListener(
                  "load",
                  done,
                  {
                    once: true,
                  },
                );

                img.addEventListener(
                  "error",
                  done,
                  {
                    once: true,
                  },
                );
              },
            ),
        ),
      );

      await new Promise(
        (resolve) =>
          window.setTimeout(
            resolve,
            350,
          ),
      );

      const pageElements =
        Array.from(
          pagesRef.current.querySelectorAll<HTMLElement>(
            ".menu-pdf-page",
          ),
        );

      if (!pageElements.length) {
        throw new Error(
          "No PDF pages were rendered.",
        );
      }

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pdfWidth =
        pdf.internal.pageSize.getWidth();

      const pdfHeight =
        pdf.internal.pageSize.getHeight();

      const canvasBackground = isRoyal
        ? ROYAL.bg
        : isMahogany
          ? MAHOGANY.bg
          : "#111827";

      for (
        let i = 0;
        i < pageElements.length;
        i++
      ) {
        const page =
          pageElements[i];

        const canvas =
          await html2canvas(page, {
            scale: 3,

            useCORS: true,
            allowTaint: false,

            backgroundColor:
              canvasBackground,

            logging: false,

            imageTimeout: 30000,

            width: A4.width,
            height: A4.height,

            windowWidth:
              A4.width,
            windowHeight:
              A4.height,

            scrollX: 0,
            scrollY: 0,
          });

        const image =
          canvas.toDataURL(
            "image/jpeg",
            0.97,
          );

        if (i > 0) {
          pdf.addPage(
            "a4",
            "portrait",
          );
        }

        pdf.addImage(
          image,
          "JPEG",
          0,
          0,
          pdfWidth,
          pdfHeight,
          undefined,
          "FAST",
        );
      }

      const safeName =
        String(
          menuData?.shop_name ||
            "menu",
        )
          .trim()
          .replace(
            /[\\/:*?"<>|]+/g,
            "-",
          )
          .replace(
            /\s+/g,
            "-",
          );

      pdf.save(
        `${
          safeName || "menu"
        }-menu.pdf`,
      );
    } catch (error) {
      console.error(
        "PDF generation error:",
        error,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div
        ref={pagesRef}
        style={{
          position: "fixed",
          left: "-20000px",
          top: 0,

          width: A4.width,

          pointerEvents: "none",

          opacity: 1,
        }}
      >
        {pages.map(
          (page, pageIndex) => {
            if (
              page.type ===
              "cover"
            ) {
              if (isRoyal) {
                return (
                  <RoyalCover
                    key={`cover-${menuId}`}
                    menu={menuData}
                    categories={
                      categories
                    }
                    colors={colors}
                    totalPages={
                      pages.length
                    }
                  />
                );
              }

              if (isMahogany) {
                return (
                  <MahoganyCover
                    key={`cover-${menuId}`}
                    menu={menuData}
                    categories={categories}
                    colors={colors}
                    totalPages={pages.length}
                  />
                );
              }

              return (
                <GenericMenuPage
                  key={`cover-${menuId}`}
                  menu={menuData}
                  categories={
                    categories
                  }
                  colors={colors}
                  pageNumber={1}
                  totalPages={
                    pages.length
                  }
                  layoutStyle={
                    layoutStyle
                  }
                  fontFamily={
                    fontFamily
                  }
                  fontSize={
                    fontSize
                  }
                />
              );
            }

            if (isRoyal) {
              return (
                <RoyalContentPage
                  key={`content-${pageIndex}`}
                  menu={menuData}
                  categories={
                    page.categories
                  }
                  colors={colors}
                  pageNumber={
                    pageIndex + 1
                  }
                  totalPages={
                    pages.length
                  }
                  layoutStyle={
                    layoutStyle
                  }
                />
              );
            }

            if (isMahogany) {
              return (
                <MahoganyContentPage
                  key={`content-${pageIndex}`}
                  menu={menuData}
                  categories={page.categories}
                  colors={colors}
                  pageNumber={pageIndex + 1}
                  totalPages={pages.length}
                  layoutStyle={layoutStyle}
                />
              );
            }

            return (
              <GenericMenuPage
                key={`generic-${pageIndex}`}
                menu={menuData}
                categories={
                  page.categories
                }
                colors={colors}
                pageNumber={
                  pageIndex + 1
                }
                totalPages={
                  pages.length
                }
                layoutStyle={
                  layoutStyle
                }
                fontFamily={
                  fontFamily
                }
                fontSize={
                  fontSize
                }
              />
            );
          },
        )}
      </div>

      <button
        type="button"
        onClick={generatePDF}
        disabled={loading}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50"
        style={{
          color: colors.itemName,
          background:
            "rgba(26,21,18,.95)",
          border:
            `1px solid ${hexToRgba(
              colors.price,
              0.4,
            )}`,
          fontFamily: FONTS.ui,
        }}
      >
        {loading ? (
          <>
            <span
              className="animate-spin inline-block w-4 h-4 border-2 rounded-full"
              style={{
                borderColor:
                  hexToRgba(
                    colors.price,
                    0.32,
                  ),
                borderTopColor:
                  colors.price,
              }}
            />

            Preparing PDF…
          </>
        ) : (
          <>
            <span
              style={{
                color:
                  colors.price,
                fontSize: 18,
                lineHeight: 1,
              }}
            >
              ↓
            </span>

            Download Menu PDF
          </>
        )}
      </button>

      <p
        className="text-xs mt-2"
        style={{
          color: colors.metadata,
          fontFamily: FONTS.ui,
        }}
      >
        A4-ready PDF • matching template,
        background, typography, colors,
        spacing, categories and pricing.
      </p>
    </div>
  );
}