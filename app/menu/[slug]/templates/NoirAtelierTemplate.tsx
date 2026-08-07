"use client";

import React from "react";
import { TextColors } from "../../constants/templates";
import { ItemBadges } from "../../components/ItemBadges";

/* ============================================================================
   TYPES — MATCHING THE EXISTING TEMPLATE SYSTEM
============================================================================ */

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

type MenuPage =
  | { type: "cover" }
  | { type: "content"; categories: Category[] };

type DisplayMode = "list" | "grid" | "card";

/* ============================================================================
   PROPS — FULL SET (matching the existing template contract)
============================================================================ */

interface NoirAtelierTemplateProps {
  menu: MenuRecord;
  categories: Category[];
  colors: TextColors;
  displayMode: DisplayMode;
  pages: MenuPage[];
  currentPageIndex: number;
  isFiltering: boolean;
  searchQuery: string;
  filteredDishes: number;
  tableNumber: string;
  totalDishes: number;
}

/* ============================================================================
   DESIGN SYSTEM
============================================================================ */

const COLORS = {
  background: "#0B0A09",
  backgroundDeep: "#070605",
  surface: "#12100E",
  surfaceSoft: "#181411",
  surfaceRaised: "#201A15",

  ivory: "#F2E8D6",
  ivoryBright: "#FFF8EA",
  ivoryMuted: "#C8BBA8",

  copper: "#B9824A",
  copperBright: "#D4A36A",
  copperSoft: "#7D5A3B",

  textMuted: "#958979",
  textDim: "#62594F",

  white: "#FFFFFF",

  line: "rgba(212,163,106,.14)",
  lineStrong: "rgba(212,163,106,.28)",
};

/* ============================================================================
   FONTS
============================================================================ */

const FONTS = {
  display: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
  body: '"Montserrat", "Helvetica Neue", Arial, sans-serif',
  arabic: '"Noto Naskh Arabic", "Amiri", Tahoma, serif',
  mono: '"Courier New", Courier, monospace',
};

/* ============================================================================
   HELPERS
============================================================================ */

function formatPrice(value: number | string): string {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return `${value} DT`;
  return `${Number.isInteger(numeric) ? numeric : numeric.toFixed(2)} DT`;
}

function getInitials(name?: string | null): string {
  const value = (name || "NOIR").trim();
  if (!value) return "N";
  const parts = value.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return value.charAt(0).toUpperCase();
}

function safeColor(value: string | undefined | null, fallback: string): string {
  return value?.trim() || fallback;
}

/* ============================================================================
   GLOBAL BACKGROUND
============================================================================ */

function AtmosphericBackground() {
  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `
            radial-gradient(circle at 8% 8%, rgba(185,133,77,.17) 0%, rgba(185,133,77,.06) 15%, transparent 35%),
            radial-gradient(circle at 92% 18%, rgba(205,154,96,.12) 0%, transparent 28%),
            radial-gradient(circle at 50% 58%, rgba(130,83,42,.06) 0%, transparent 34%),
            radial-gradient(circle at 18% 92%, rgba(184,127,66,.09) 0%, transparent 28%)
          `,
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.24,
          pointerEvents: "none",
          backgroundImage: `
            linear-gradient(rgba(220,190,150,.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220,190,150,.045) 1px, transparent 1px)
          `,
          backgroundSize: "74px 74px",
          maskImage: "linear-gradient(to bottom, black 0%, black 70%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 70%, transparent 100%)",
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.09,
          pointerEvents: "none",
          backgroundImage: `
            linear-gradient(rgba(220,190,150,.055) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220,190,150,.055) 1px, transparent 1px)
          `,
          backgroundSize: "18px 18px",
          maskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 75%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 75%, transparent 100%)",
        }}
      />

      {/* Top orbital circle */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -190,
          right: -180,
          width: 620,
          height: 620,
          borderRadius: "50%",
          border: `1px solid ${COLORS.copper}18`,
          boxShadow: `0 0 0 30px rgba(185,133,77,.018), 0 0 0 80px rgba(185,133,77,.012)`,
          pointerEvents: "none",
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -105,
          right: -95,
          width: 450,
          height: 450,
          borderRadius: "50%",
          border: `1px dashed ${COLORS.copper}17`,
          pointerEvents: "none",
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 650,
          left: -280,
          width: 580,
          height: 580,
          borderRadius: "50%",
          border: `1px solid ${COLORS.copper}11`,
          pointerEvents: "none",
        }}
      />

      {/* Copper glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 170,
          left: "50%",
          transform: "translateX(-50%)",
          width: 520,
          height: 250,
          background: "radial-gradient(ellipse, rgba(195,136,73,.09), transparent 70%)",
          filter: "blur(25px)",
          pointerEvents: "none",
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: -150,
          right: "8%",
          width: 520,
          height: 320,
          background: "radial-gradient(ellipse, rgba(174,110,50,.10), transparent 70%)",
          filter: "blur(40px)",
          pointerEvents: "none",
        }}
      />
    </>
  );
}

/* ============================================================================
   TEXTURE
============================================================================ */

function TextureOverlay() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: 0.16,
        mixBlendMode: "soft-light",
        backgroundImage: `radial-gradient(rgba(255,255,255,.55) .55px, transparent .55px)`,
        backgroundSize: "5px 5px",
      }}
    />
  );
}

/* ============================================================================
   FRAME
============================================================================ */

function LuxuryFrame() {
  const corners = [
    { top: 24, left: 24 },
    { top: 24, right: 24 },
    { bottom: 24, left: 24 },
    { bottom: 24, right: 24 },
  ];

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 12,
          border: `1px solid ${COLORS.lineStrong}`,
          pointerEvents: "none",
          zIndex: 80,
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 19,
          border: `1px solid ${COLORS.line}`,
          pointerEvents: "none",
          zIndex: 80,
        }}
      />

      {corners.map((corner, index) => (
        <div
          key={index}
          aria-hidden="true"
          style={{
            position: "absolute",
            ...corner,
            width: 22,
            height: 22,
            zIndex: 81,
            pointerEvents: "none",
          }}
        >
          <span style={{ position: "absolute", left: 0, top: 10, width: 22, height: 1, background: COLORS.copper }} />
          <span style={{ position: "absolute", left: 10, top: 0, width: 1, height: 22, background: COLORS.copper }} />
          <span
            style={{
              position: "absolute",
              left: 7,
              top: 7,
              width: 8,
              height: 8,
              border: `1px solid ${COLORS.copper}`,
              transform: "rotate(45deg)",
              background: COLORS.background,
            }}
          />
        </div>
      ))}
    </>
  );
}

/* ============================================================================
   GHOST TYPOGRAPHY
============================================================================ */

function GhostWord({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        color: "rgba(215,183,139,.025)",
        fontFamily: FONTS.display,
        fontSize: "clamp(110px, 19vw, 230px)",
        fontWeight: 600,
        lineHeight: 0.7,
        letterSpacing: "-.06em",
        whiteSpace: "nowrap",
        userSelect: "none",
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ============================================================================
   ORNAMENT
============================================================================ */

function Ornament({ width = 140 }: { width?: number }) {
  return (
    <div
      aria-hidden="true"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        width,
        margin: "0 auto",
      }}
    >
      <span style={{ flex: 1, height: 1, background: `linear-gradient(90deg, transparent, ${COLORS.copper})` }} />
      <span style={{ width: 7, height: 7, border: `1px solid ${COLORS.copper}`, transform: "rotate(45deg)" }} />
      <span style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${COLORS.copper}, transparent)` }} />
    </div>
  );
}

/* ============================================================================
   BRAND MARK
============================================================================ */

function BrandMark({ menu }: { menu: MenuRecord }) {
  return (
    <div
      style={{
        position: "relative",
        width: 108,
        height: 108,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <div style={{ position: "absolute", inset: 8, border: `1px solid ${COLORS.copper}`, transform: "rotate(45deg)" }} />
      <div style={{ position: "absolute", inset: 20, border: `1px solid ${COLORS.copper}55`, borderRadius: "50%" }} />
      <div style={{ position: "absolute", inset: 29, border: `1px dashed ${COLORS.copper}40`, borderRadius: "50%" }} />

      {menu.logo_url ? (
        <img
          src={menu.logo_url}
          alt={menu.shop_name || "Restaurant logo"}
          style={{
            position: "relative",
            zIndex: 3,
            width: 58,
            height: 58,
            objectFit: "contain",
          }}
        />
      ) : (
        <span
          style={{
            position: "relative",
            zIndex: 3,
            color: COLORS.ivory,
            fontFamily: FONTS.display,
            fontSize: 29,
            letterSpacing: ".08em",
          }}
        >
          {getInitials(menu.shop_name)}
        </span>
      )}
    </div>
  );
}

/* ============================================================================
   HERO — NOW ACCEPTS A PAGE NUMBER
============================================================================ */

function Hero({
  menu,
  isArabic,
  pageNumber,
  totalPages,
}: {
  menu: MenuRecord;
  isArabic: boolean;
  pageNumber?: number;
  totalPages?: number;
}) {
  return (
    <header
      style={{
        position: "relative",
        zIndex: 10,
        padding: "78px clamp(42px, 9vw, 120px) 64px",
      }}
    >
      <GhostWord style={{ top: 82, right: -25 }}>MENU</GhostWord>

      {/* Editorial metadata with page number */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          gap: 24,
          marginBottom: 62,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            color: COLORS.textDim,
            fontFamily: FONTS.mono,
            fontSize: 7,
            letterSpacing: ".26em",
            textTransform: "uppercase",
          }}
        >
          <span style={{ width: 25, height: 1, background: COLORS.copper }} />
          {pageNumber && totalPages ? `Page ${pageNumber}/${totalPages}` : "Vol. 01"}
        </div>

        <div
          style={{
            color: COLORS.copperBright,
            fontFamily: FONTS.mono,
            fontSize: 7,
            letterSpacing: ".38em",
            textTransform: "uppercase",
          }}
        >
          Culinary Atelier
        </div>

        <div
          style={{
            color: COLORS.textDim,
            fontFamily: FONTS.mono,
            fontSize: 7,
            letterSpacing: ".22em",
            textTransform: "uppercase",
            textAlign: "right",
          }}
        >
          EST. / 2026
        </div>
      </div>

      {/* Brand */}
      <div
        className="noir-hero-main"
        style={{
          display: "grid",
          gridTemplateColumns: "120px minmax(0, 1fr)",
          gap: 34,
          alignItems: "center",
        }}
      >
        <BrandMark menu={menu} />

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              color: COLORS.copper,
              fontFamily: FONTS.mono,
              fontSize: 7,
              fontWeight: 700,
              letterSpacing: ".44em",
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            Restaurant · Cuisine · Experience
          </div>

          <h1
            style={{
              margin: 0,
              color: COLORS.ivory,
              fontFamily: isArabic ? FONTS.arabic : FONTS.display,
              fontSize: "clamp(52px, 8.5vw, 104px)",
              fontWeight: 500,
              lineHeight: 0.8,
              letterSpacing: isArabic ? "0" : "-.035em",
              overflowWrap: "anywhere",
              position: "relative",
              zIndex: 2,
            }}
          >
            {menu.shop_name || "Noir Atelier"}
          </h1>
        </div>
      </div>

      {/* Description */}
      <div
        className="noir-hero-description"
        style={{
          display: "grid",
          gridTemplateColumns: "120px minmax(0, 1fr)",
          gap: 34,
          marginTop: 42,
        }}
      >
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ width: 1, height: 58, background: `linear-gradient(${COLORS.copper}, transparent)` }} />
        </div>

        <div>
          <div
            style={{
              height: 1,
              background: `linear-gradient(90deg, ${COLORS.copper}, ${COLORS.line}, transparent)`,
              marginBottom: 18,
            }}
          />

          {menu.shop_description ? (
            <p
              style={{
                margin: 0,
                maxWidth: 650,
                color: COLORS.textMuted,
                fontFamily: isArabic ? FONTS.arabic : FONTS.body,
                fontSize: 10,
                lineHeight: 1.9,
              }}
            >
              {menu.shop_description}
            </p>
          ) : (
            <p
              style={{
                margin: 0,
                color: COLORS.textDim,
                fontFamily: FONTS.display,
                fontStyle: "italic",
                fontSize: 17,
              }}
            >
              A collection of carefully composed flavors.
            </p>
          )}
        </div>
      </div>

      <div style={{ marginTop: 46 }}>
        <Ornament width={145} />
      </div>
    </header>
  );
}

/* ============================================================================
   CATEGORY HEADER
============================================================================ */

function CategoryHeader({ category, index, isArabic }: { category: Category; index: number; isArabic: boolean }) {
  return (
    <div
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: "64px minmax(0, 1fr)",
        gap: 18,
        alignItems: "end",
        marginBottom: 26,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          right: 0,
          bottom: -25,
          color: "rgba(213,174,124,.025)",
          fontFamily: FONTS.display,
          fontSize: 125,
          lineHeight: 0.7,
          pointerEvents: "none",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      <div
        style={{
          position: "relative",
          paddingBottom: 5,
          color: COLORS.copper,
          fontFamily: FONTS.mono,
          fontSize: 10,
          letterSpacing: ".12em",
          textAlign: "center",
        }}
      >
        {String(index + 1).padStart(2, "0")}
        <div style={{ width: 1, height: 30, background: `linear-gradient(${COLORS.copper}, transparent)`, margin: "9px auto 0" }} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div
          style={{
            color: COLORS.copper,
            fontFamily: FONTS.mono,
            fontSize: 6,
            letterSpacing: ".32em",
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          Selection
        </div>

        <h2
          style={{
            position: "relative",
            zIndex: 2,
            margin: 0,
            color: COLORS.ivory,
            fontFamily: isArabic ? FONTS.arabic : FONTS.display,
            fontSize: "clamp(31px, 4.7vw, 48px)",
            fontWeight: 500,
            lineHeight: 0.88,
            overflowWrap: "anywhere",
          }}
        >
          {category.name}
        </h2>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
          <span style={{ width: 48, height: 1, background: COLORS.copper }} />
          <span style={{ width: 5, height: 5, border: `1px solid ${COLORS.copper}`, transform: "rotate(45deg)" }} />
          <span style={{ flex: 1, maxWidth: 230, height: 1, background: COLORS.line }} />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   BADGES
============================================================================ */

function ItemBadgesSafe({ item }: { item: MenuItem }) {
  return (
    <ItemBadges
      item={item}
      colors={{
        shopName: COLORS.ivory,
        category: COLORS.ivory,
        itemName: COLORS.ivory,
        description: COLORS.textMuted,
        price: COLORS.copperBright,
        metadata: COLORS.textMuted,
      }}
    />
  );
}

/* ============================================================================
   FEATURED ITEM
============================================================================ */

function FeaturedDish({ item, isArabic }: { item: MenuItem; isArabic: boolean }) {
  return (
    <article
      className="noir-feature"
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: item.image_url ? "minmax(190px, 44%) minmax(0, 1fr)" : "1fr",
        background: `linear-gradient(135deg, ${COLORS.surfaceRaised}, ${COLORS.surface})`,
        border: `1px solid ${COLORS.lineStrong}`,
        marginBottom: 30,
        overflow: "hidden",
        boxShadow: "0 25px 70px rgba(0,0,0,.25)",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: 280,
          height: 280,
          right: -120,
          bottom: -150,
          borderRadius: "50%",
          border: `1px solid ${COLORS.copper}13`,
        }}
      />

      {item.image_url && (
        <div
          className="noir-feature-image"
          style={{
            position: "relative",
            minHeight: 290,
            overflow: "hidden",
          }}
        >
          <img
            src={item.image_url}
            alt={item.name}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              objectFit: "cover",
              filter: "saturate(.72) contrast(1.06)",
            }}
          />

          <div
            style={{
              position: "absolute",
              inset: 12,
              border: "1px solid rgba(255,255,255,.25)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              padding: "8px 12px",
              background: "rgba(13,12,11,.88)",
              color: COLORS.copperBright,
              fontFamily: FONTS.mono,
              fontSize: 6,
              letterSpacing: ".22em",
              textTransform: "uppercase",
            }}
          >
            Signature
          </div>

          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: 17,
              right: 17,
              width: 22,
              height: 22,
              border: "1px solid rgba(255,255,255,.3)",
              transform: "rotate(45deg)",
            }}
          />
        </div>
      )}

      <div
        style={{
          position: "relative",
          zIndex: 2,
          padding: "clamp(30px, 5vw, 52px)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          direction: isArabic ? "rtl" : "ltr",
          minWidth: 0,
        }}
      >
        <div
          style={{
            color: COLORS.copper,
            fontFamily: FONTS.mono,
            fontSize: 6,
            letterSpacing: ".34em",
            textTransform: "uppercase",
            marginBottom: 13,
          }}
        >
          Chef's Selection
        </div>

        <h3
          style={{
            margin: 0,
            color: COLORS.ivory,
            fontFamily: isArabic ? FONTS.arabic : FONTS.display,
            fontSize: "clamp(28px, 4vw, 43px)",
            fontWeight: 500,
            lineHeight: 0.92,
            overflowWrap: "anywhere",
          }}
        >
          {item.name}
        </h3>

        <div style={{ width: 48, height: 1, background: COLORS.copper, margin: "18px 0 16px" }} />

        {item.description && (
          <p
            style={{
              margin: 0,
              maxWidth: 460,
              color: COLORS.textMuted,
              fontFamily: isArabic ? FONTS.arabic : FONTS.body,
              fontSize: 9,
              lineHeight: 1.85,
            }}
          >
            {item.description}
          </p>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24 }}>
          <span style={{ color: COLORS.ivory, fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>
            {formatPrice(item.price)}
          </span>
          <span style={{ width: 30, height: 1, background: COLORS.copperSoft }} />
          <span
            style={{
              color: COLORS.textDim,
              fontFamily: FONTS.mono,
              fontSize: 6,
              letterSpacing: ".2em",
              textTransform: "uppercase",
            }}
          >
            Atelier Selection
          </span>
        </div>

        <div style={{ marginTop: 18 }}>
          <ItemBadgesSafe item={item} />
        </div>
      </div>
    </article>
  );
}

/* ============================================================================
   NORMAL MENU ITEM
============================================================================ */

function MenuRow({ item, isArabic }: { item: MenuItem; isArabic: boolean }) {
  if (item.is_available === false) return null;

  return (
    <article
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: item.image_url ? "68px minmax(0, 1fr)" : "minmax(0, 1fr)",
        gap: 18,
        padding: "17px 0",
        borderBottom: `1px solid ${COLORS.line}`,
        direction: isArabic ? "rtl" : "ltr",
      }}
    >
      {item.image_url && (
        <div
          style={{
            position: "relative",
            width: 68,
            height: 68,
            overflow: "hidden",
            border: `1px solid ${COLORS.lineStrong}`,
          }}
        >
          <img
            src={item.image_url}
            alt={item.name}
            loading="lazy"
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              objectFit: "cover",
              filter: "saturate(.68) contrast(1.04)",
            }}
          />
          <span
            style={{
              position: "absolute",
              inset: 4,
              border: "1px solid rgba(255,255,255,.17)",
              pointerEvents: "none",
            }}
          />
        </div>
      )}

      <div style={{ minWidth: 0, alignSelf: "center" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, minWidth: 0 }}>
          <h3
            style={{
              margin: 0,
              color: COLORS.ivory,
              fontFamily: isArabic ? FONTS.arabic : FONTS.display,
              fontSize: 21,
              fontWeight: 500,
              lineHeight: 1,
              overflowWrap: "anywhere",
            }}
          >
            {item.name}
          </h3>

          <span
            style={{
              flex: 1,
              minWidth: 12,
              borderBottom: `1px dotted ${COLORS.copperSoft}`,
              transform: "translateY(-3px)",
            }}
          />

          <span
            style={{
              color: COLORS.copperBright,
              fontFamily: FONTS.mono,
              fontSize: 9,
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            {formatPrice(item.price)}
          </span>
        </div>

        {item.description && (
          <p
            style={{
              margin: "7px 0 7px",
              color: COLORS.textMuted,
              fontFamily: isArabic ? FONTS.arabic : FONTS.body,
              fontSize: 9,
              lineHeight: 1.75,
              maxWidth: 700,
            }}
          >
            {item.description}
          </p>
        )}

        <ItemBadgesSafe item={item} />
      </div>

      {item.is_popular && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: isArabic ? "auto" : -1,
            right: isArabic ? -1 : "auto",
            top: "50%",
            transform: "translateY(-50%)",
            width: 2,
            height: 25,
            background: COLORS.copper,
          }}
        />
      )}
    </article>
  );
}

/* ============================================================================
   SECTION DIVIDER
============================================================================ */

function SectionDivider() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "relative",
        height: 68,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${COLORS.lineStrong}, transparent)`,
        }}
      />

      <span
        style={{
          position: "relative",
          zIndex: 2,
          width: 12,
          height: 12,
          background: COLORS.background,
          border: `1px solid ${COLORS.copper}`,
          transform: "rotate(45deg)",
        }}
      />

      <span
        style={{
          position: "absolute",
          width: 5,
          height: 5,
          background: COLORS.copper,
          transform: "rotate(45deg)",
        }}
      />
    </div>
  );
}

/* ============================================================================
   FOOTER
============================================================================ */

function Footer({ menu, isArabic }: { menu: MenuRecord; isArabic: boolean }) {
  return (
    <footer
      className="noir-footer"
      style={{
        position: "relative",
        zIndex: 10,
        padding: "50px clamp(42px, 9vw, 120px) 88px",
        overflow: "hidden",
      }}
    >
      <GhostWord style={{ bottom: -15, left: -18, fontSize: "clamp(100px, 17vw, 210px)" }}>ATELIER</GhostWord>

      <Ornament width={180} />

      <div
        className="noir-footer-grid"
        style={{
          position: "relative",
          zIndex: 2,
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          gap: 25,
          alignItems: "center",
          marginTop: 32,
        }}
      >
        <div
          style={{
            color: COLORS.textDim,
            fontFamily: FONTS.mono,
            fontSize: 6,
            lineHeight: 1.8,
            letterSpacing: ".2em",
            textTransform: "uppercase",
          }}
        >
          Culinary
          <br />
          Atelier
        </div>

        <div style={{ textAlign: "center" }}>
          <div
            style={{
              color: COLORS.ivory,
              fontFamily: isArabic ? FONTS.arabic : FONTS.display,
              fontSize: 27,
              lineHeight: 1,
            }}
          >
            {menu.shop_name || "Noir Atelier"}
          </div>

          <div
            style={{
              marginTop: 9,
              color: COLORS.copper,
              fontFamily: FONTS.mono,
              fontSize: 6,
              letterSpacing: ".34em",
              textTransform: "uppercase",
            }}
          >
            Bon Appétit
          </div>
        </div>

        <div
          style={{
            textAlign: "right",
            color: COLORS.textDim,
            fontFamily: FONTS.mono,
            fontSize: 6,
            lineHeight: 1.8,
            letterSpacing: ".2em",
            textTransform: "uppercase",
          }}
        >
          Crafted
          <br />
          with intention
        </div>
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          marginTop: 30,
          textAlign: "center",
          color: COLORS.textDim,
          fontFamily: FONTS.mono,
          fontSize: 6,
          letterSpacing: ".24em",
          textTransform: "uppercase",
        }}
      >
        {new Date().getFullYear()} · All rights reserved
      </div>
    </footer>
  );
}

/* ============================================================================
   CONTENT PAGE RENDERER — RESPECTS PAGINATION
============================================================================ */

function ContentPageRenderer({
  menu,
  page,
  colors,
  isArabic,
}: {
  menu: MenuRecord;
  page: Extract<MenuPage, { type: "content" }>;
  colors: TextColors;
  isArabic: boolean;
}) {
  const categories = page.categories || [];

  const descriptionColor = safeColor(colors.description, COLORS.textMuted);

  // Find a featured dish from this page's categories
  let featured: MenuItem | null = null;
  for (const category of categories) {
    const candidate = category.menu_items.find((item) => item.is_chef_special && item.image_url);
    if (candidate) { featured = candidate; break; }
  }
  if (!featured) {
    for (const category of categories) {
      const candidate = category.menu_items.find((item) => item.is_popular && item.image_url);
      if (candidate) { featured = candidate; break; }
    }
  }
  if (!featured) {
    for (const category of categories) {
      const candidate = category.menu_items.find((item) => Boolean(item.image_url));
      if (candidate) { featured = candidate; break; }
    }
  }

  const totalItems = categories.reduce((sum, cat) => sum + cat.menu_items.length, 0);
  const isSparse = totalItems <= 7;

  return (
    <main
      style={{
        position: "relative",
        zIndex: 10,
        maxWidth: 1080,
        margin: "0 auto",
        padding: "5px clamp(42px, 9vw, 120px) 45px",
      }}
    >
      {!categories.length && (
        <div style={{ padding: "120px 20px", textAlign: "center" }}>
          <Ornament width={130} />
          <p style={{ marginTop: 25, color: descriptionColor, fontFamily: FONTS.body, fontSize: 9 }}>
            No dishes match right now.
          </p>
        </div>
      )}

      {categories.map((category, categoryIndex) => {
        const categoryItems = category.menu_items;
        const categoryFeatured = featured && categoryItems.some((item) => item.id === featured?.id) ? featured : null;
        const regularItems = categoryFeatured ? categoryItems.filter((item) => item.id !== categoryFeatured.id) : categoryItems;

        return (
          <React.Fragment key={category.id}>
            <section
              style={{
                position: "relative",
                marginBottom: categoryIndex === categories.length - 1 ? 0 : isSparse ? 70 : 48,
              }}
            >
              <CategoryHeader category={category} index={categoryIndex} isArabic={isArabic} />

              {categoryFeatured && <FeaturedDish item={categoryFeatured} isArabic={isArabic} />}

              {regularItems.map((item) => (
                <MenuRow key={item.id} item={item} isArabic={isArabic} />
              ))}
            </section>

            {categoryIndex < categories.length - 1 && <SectionDivider />}
          </React.Fragment>
        );
      })}
    </main>
  );
}

/* ============================================================================
   SEARCH RESULTS PAGE
============================================================================ */

function SearchResultsPage({
  menu,
  categories,
  colors,
  isArabic,
  searchQuery,
  filteredDishes,
}: {
  menu: MenuRecord;
  categories: Category[];
  colors: TextColors;
  isArabic: boolean;
  searchQuery: string;
  filteredDishes: number;
}) {
  // Find featured dish from search results
  let featured: MenuItem | null = null;
  for (const category of categories) {
    const candidate = category.menu_items.find((item) => item.is_chef_special && item.image_url);
    if (candidate) { featured = candidate; break; }
  }
  if (!featured) {
    for (const category of categories) {
      const candidate = category.menu_items.find((item) => item.is_popular && item.image_url);
      if (candidate) { featured = candidate; break; }
    }
  }

  const totalItems = categories.reduce((sum, cat) => sum + cat.menu_items.length, 0);
  const isSparse = totalItems <= 7;

  return (
    <main
      style={{
        position: "relative",
        zIndex: 10,
        maxWidth: 1080,
        margin: "0 auto",
        padding: "5px clamp(42px, 9vw, 120px) 45px",
      }}
    >
      {/* Search header */}
      <div
        style={{
          padding: "20px 0 40px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: COLORS.copper,
            fontFamily: FONTS.mono,
            fontSize: 7,
            letterSpacing: ".32em",
            textTransform: "uppercase",
          }}
        >
          Search Results
        </div>
        <h2
          style={{
            margin: "12px 0 4px",
            color: COLORS.ivory,
            fontFamily: FONTS.display,
            fontSize: "clamp(32px, 5vw, 52px)",
            fontWeight: 500,
            lineHeight: 1,
          }}
        >
          {searchQuery ? `“${searchQuery}”` : "Filtered Selection"}
        </h2>
        <p
          style={{
            color: COLORS.textMuted,
            fontFamily: FONTS.body,
            fontSize: 10,
          }}
        >
          {filteredDishes} dishes selected
        </p>
        <div style={{ marginTop: 20 }}>
          <Ornament width={120} />
        </div>
      </div>

      {!categories.length && (
        <div style={{ padding: "80px 20px", textAlign: "center" }}>
          <Ornament width={130} />
          <p style={{ marginTop: 25, color: COLORS.textMuted, fontFamily: FONTS.body, fontSize: 9 }}>
            No dishes match your search.
          </p>
        </div>
      )}

      {categories.map((category, categoryIndex) => {
        const categoryItems = category.menu_items;
        const categoryFeatured = featured && categoryItems.some((item) => item.id === featured?.id) ? featured : null;
        const regularItems = categoryFeatured ? categoryItems.filter((item) => item.id !== categoryFeatured.id) : categoryItems;

        return (
          <React.Fragment key={category.id}>
            <section
              style={{
                position: "relative",
                marginBottom: categoryIndex === categories.length - 1 ? 0 : isSparse ? 70 : 48,
              }}
            >
              <CategoryHeader category={category} index={categoryIndex} isArabic={isArabic} />

              {categoryFeatured && <FeaturedDish item={categoryFeatured} isArabic={isArabic} />}

              {regularItems.map((item) => (
                <MenuRow key={item.id} item={item} isArabic={isArabic} />
              ))}
            </section>

            {categoryIndex < categories.length - 1 && <SectionDivider />}
          </React.Fragment>
        );
      })}
    </main>
  );
}

/* ============================================================================
   MAIN TEMPLATE — NOW RESPECTS PAGINATION
============================================================================ */

export function NoirAtelierTemplate({
  menu,
  categories,
  colors,
  displayMode,
  pages,
  currentPageIndex,
  isFiltering,
  searchQuery,
  filteredDishes,
  tableNumber,
  totalDishes,
}: NoirAtelierTemplateProps) {
  const isArabic = menu?.language === "ar";

  // If filtering, show search results
  if (isFiltering) {
    return (
      <div
        className="noir-atelier"
        style={{
          position: "relative",
          width: "100%",
          minHeight: "100%",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${COLORS.background}, ${COLORS.backgroundDeep} 46%, ${COLORS.background})`,
          color: COLORS.ivory,
          fontFamily: FONTS.body,
          boxShadow: "0 45px 120px rgba(0,0,0,.48)",
        }}
      >
        <AtmosphericBackground />
        <TextureOverlay />
        <LuxuryFrame />

        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 470,
            right: 70,
            width: 10,
            height: 10,
            border: `1px solid ${COLORS.copper}50`,
            transform: "rotate(45deg)",
            pointerEvents: "none",
          }}
        />

        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 505,
            right: 104,
            width: 4,
            height: 4,
            background: COLORS.copper,
            transform: "rotate(45deg)",
            pointerEvents: "none",
          }}
        />

        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 920,
            left: 62,
            width: 7,
            height: 7,
            border: `1px solid ${COLORS.copper}40`,
            transform: "rotate(45deg)",
            pointerEvents: "none",
          }}
        />

        <div
          aria-hidden="true"
          className="noir-side-label"
          style={{
            position: "absolute",
            left: 31,
            top: 310,
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            color: COLORS.textDim,
            fontFamily: FONTS.mono,
            fontSize: 6,
            letterSpacing: ".32em",
            textTransform: "uppercase",
            zIndex: 12,
            pointerEvents: "none",
          }}
        >
          Culinary · Atelier · Experience
        </div>

        <div
          aria-hidden="true"
          className="noir-side-label"
          style={{
            position: "absolute",
            right: 31,
            top: 620,
            writingMode: "vertical-rl",
            color: COLORS.textDim,
            fontFamily: FONTS.mono,
            fontSize: 6,
            letterSpacing: ".32em",
            textTransform: "uppercase",
            zIndex: 12,
            pointerEvents: "none",
          }}
        >
          Crafted · Seasonal · Refined
        </div>

        <Hero
          menu={menu}
          isArabic={isArabic}
          pageNumber={1}
          totalPages={1}
        />

        <SearchResultsPage
          menu={menu}
          categories={categories}
          colors={colors}
          isArabic={isArabic}
          searchQuery={searchQuery}
          filteredDishes={filteredDishes}
        />

        <Footer menu={menu} isArabic={isArabic} />
      </div>
    );
  }

  // Get the current page from the pages array
  const page = pages[currentPageIndex];
  if (!page) return null;

  // Render cover page
  if (page.type === "cover") {
    return (
      <div
        className="noir-atelier"
        style={{
          position: "relative",
          width: "100%",
          minHeight: "100%",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${COLORS.background}, ${COLORS.backgroundDeep} 46%, ${COLORS.background})`,
          color: COLORS.ivory,
          fontFamily: FONTS.body,
          boxShadow: "0 45px 120px rgba(0,0,0,.48)",
        }}
      >
        <AtmosphericBackground />
        <TextureOverlay />
        <LuxuryFrame />

        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 470,
            right: 70,
            width: 10,
            height: 10,
            border: `1px solid ${COLORS.copper}50`,
            transform: "rotate(45deg)",
            pointerEvents: "none",
          }}
        />

        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 505,
            right: 104,
            width: 4,
            height: 4,
            background: COLORS.copper,
            transform: "rotate(45deg)",
            pointerEvents: "none",
          }}
        />

        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 920,
            left: 62,
            width: 7,
            height: 7,
            border: `1px solid ${COLORS.copper}40`,
            transform: "rotate(45deg)",
            pointerEvents: "none",
          }}
        />

        <div
          aria-hidden="true"
          className="noir-side-label"
          style={{
            position: "absolute",
            left: 31,
            top: 310,
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            color: COLORS.textDim,
            fontFamily: FONTS.mono,
            fontSize: 6,
            letterSpacing: ".32em",
            textTransform: "uppercase",
            zIndex: 12,
            pointerEvents: "none",
          }}
        >
          Culinary · Atelier · Experience
        </div>

        <div
          aria-hidden="true"
          className="noir-side-label"
          style={{
            position: "absolute",
            right: 31,
            top: 620,
            writingMode: "vertical-rl",
            color: COLORS.textDim,
            fontFamily: FONTS.mono,
            fontSize: 6,
            letterSpacing: ".32em",
            textTransform: "uppercase",
            zIndex: 12,
            pointerEvents: "none",
          }}
        >
          Crafted · Seasonal · Refined
        </div>

        <Hero
          menu={menu}
          isArabic={isArabic}
          pageNumber={1}
          totalPages={pages.length}
        />

        {/* Cover page metadata */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: 1080,
            margin: "0 auto",
            padding: "20px clamp(42px, 9vw, 120px) 60px",
            textAlign: "center",
          }}
        >
          <Ornament width={180} />

          <div
            style={{
              marginTop: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              flexWrap: "wrap",
              color: COLORS.textMuted,
              fontFamily: FONTS.mono,
              fontSize: 7,
              letterSpacing: ".2em",
              textTransform: "uppercase",
            }}
          >
            <span>{categories.reduce((sum, cat) => sum + cat.menu_items.length, 0)} Dishes</span>
            <span style={{ width: 1, height: 12, background: COLORS.lineStrong }} />
            <span>{categories.length} Categories</span>
            {tableNumber && (
              <>
                <span style={{ width: 1, height: 12, background: COLORS.lineStrong }} />
                <span>Table {tableNumber}</span>
              </>
            )}
          </div>

          <div
            style={{
              marginTop: 20,
              color: COLORS.copper,
              fontFamily: FONTS.display,
              fontSize: 14,
              fontStyle: "italic",
            }}
          >
            {menu.shop_description || "A collection of carefully composed flavors."}
          </div>
        </div>

        <Footer menu={menu} isArabic={isArabic} />
      </div>
    );
  }

  // Render content page (with pagination)
  return (
    <div
      className="noir-atelier"
      style={{
        position: "relative",
        width: "100%",
        minHeight: "100%",
        overflow: "hidden",
        background: `linear-gradient(135deg, ${COLORS.background}, ${COLORS.backgroundDeep} 46%, ${COLORS.background})`,
        color: COLORS.ivory,
        fontFamily: FONTS.body,
        boxShadow: "0 45px 120px rgba(0,0,0,.48)",
      }}
    >
      <AtmosphericBackground />
      <TextureOverlay />
      <LuxuryFrame />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 470,
          right: 70,
          width: 10,
          height: 10,
          border: `1px solid ${COLORS.copper}50`,
          transform: "rotate(45deg)",
          pointerEvents: "none",
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 505,
          right: 104,
          width: 4,
          height: 4,
          background: COLORS.copper,
          transform: "rotate(45deg)",
          pointerEvents: "none",
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 920,
          left: 62,
          width: 7,
          height: 7,
          border: `1px solid ${COLORS.copper}40`,
          transform: "rotate(45deg)",
          pointerEvents: "none",
        }}
      />

      <div
        aria-hidden="true"
        className="noir-side-label"
        style={{
          position: "absolute",
          left: 31,
          top: 310,
          writingMode: "vertical-rl",
          transform: "rotate(180deg)",
          color: COLORS.textDim,
          fontFamily: FONTS.mono,
          fontSize: 6,
          letterSpacing: ".32em",
          textTransform: "uppercase",
          zIndex: 12,
          pointerEvents: "none",
        }}
      >
        Culinary · Atelier · Experience
      </div>

      <div
        aria-hidden="true"
        className="noir-side-label"
        style={{
          position: "absolute",
          right: 31,
          top: 620,
          writingMode: "vertical-rl",
          color: COLORS.textDim,
          fontFamily: FONTS.mono,
          fontSize: 6,
          letterSpacing: ".32em",
          textTransform: "uppercase",
          zIndex: 12,
          pointerEvents: "none",
        }}
      >
        Crafted · Seasonal · Refined
      </div>

      <Hero
        menu={menu}
        isArabic={isArabic}
        pageNumber={currentPageIndex + 1}
        totalPages={pages.length}
      />

      <ContentPageRenderer
        menu={menu}
        page={page}
        colors={colors}
        isArabic={isArabic}
      />

      <Footer menu={menu} isArabic={isArabic} />
    </div>
  );
}

export default NoirAtelierTemplate;