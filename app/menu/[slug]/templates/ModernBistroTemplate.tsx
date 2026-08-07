// app/menu/[slug]/templates/ModernBistroTemplate.tsx

import { TextColors } from "../../constants/templates";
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


type MenuPage =
  | { type: "cover" }
  | { type: "content"; categories: Category[] };

type DisplayMode = "list" | "grid" | "card";
/* -------------------------------------------------------------------------- */
/* DESIGN SYSTEM                                                              */
/* -------------------------------------------------------------------------- */

const DESIGN = {
  paper: "#F1E9D9",
  paperLight: "#F7F1E5",
  paperDeep: "#E7DBC5",

  ink: "#181511",
  inkSoft: "#302A22",

  gold: "#B9965A",
  goldLight: "#D1B477",
  goldDark: "#866A39",

  muted: "#716758",
  mutedLight: "#958977",

  white: "#FFFDF8",

  line: "rgba(106,82,43,.22)",
  lineStrong: "rgba(106,82,43,.42)",
};

/* -------------------------------------------------------------------------- */
/* FONT SYSTEM                                                                */
/* -------------------------------------------------------------------------- */

const FONTS = {
  display:
    '"Cormorant Garamond", "Times New Roman", Georgia, serif',

  displayItalic:
    '"Cormorant Garamond", "Times New Roman", Georgia, serif',

  body:
    '"Montserrat", "Helvetica Neue", Arial, sans-serif',

  arabic:
    '"Noto Naskh Arabic", "Amiri", Tahoma, serif',
};

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */
function safeColor(value: string | undefined | null, fallback: string = DESIGN.gold): string {
  return value?.trim() || fallback;
}
function formatPrice(price: number | string) {
  const numeric = Number(price);

  if (!Number.isFinite(numeric)) {
    return `${price} DT`;
  }

  return `${numeric % 1 === 0 ? numeric : numeric.toFixed(2)} DT`;
}

function getInitials(name?: string | null) {
  const value = (name || "Restaurant").trim();

  if (!value) return "R";

  const words = value
    .split(/\s+/)
    .filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return value[0].toUpperCase();
}

function getDensity(totalItems: number) {
  if (totalItems <= 6) return "sparse";
  if (totalItems <= 16) return "medium";
  return "dense";
}

/* -------------------------------------------------------------------------- */
/* DIAMOND                                                                     */
/* -------------------------------------------------------------------------- */

function Diamond({
  size = 8,
  color = DESIGN.gold,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width: size,
        height: size,
        border: `1px solid ${color}`,
        transform: "rotate(45deg)",
        flexShrink: 0,
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* ORNAMENT                                                                    */
/* -------------------------------------------------------------------------- */

function Ornament({
  color = DESIGN.gold,
  width = 130,
}: {
  color?: string;
  width?: number;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        width: "100%",
      }}
    >
      <span
        style={{
          width: width / 2,
          height: 1,
          background: `linear-gradient(
            90deg,
            transparent,
            ${color}
          )`,
        }}
      />

      <Diamond
        size={5}
        color={color}
      />

      <span
        style={{
          position: "relative",
          width: 14,
          height: 14,
          borderRadius: "50%",
          border: `1px solid ${color}`,
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: "absolute",
            width: 4,
            height: 4,
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: color,
          }}
        />
      </span>

      <Diamond
        size={5}
        color={color}
      />

      <span
        style={{
          width: width / 2,
          height: 1,
          background: `linear-gradient(
            90deg,
            ${color},
            transparent
          )`,
        }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CORNER DECORATION                                                           */
/* -------------------------------------------------------------------------- */

function CornerDecoration({
  corner,
  color,
}: {
  corner:
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right";
  color: string;
}) {
  const right = corner.includes("right");
  const bottom = corner.includes("bottom");

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        width: 105,
        height: 105,
        top: bottom ? "auto" : 17,
        bottom: bottom ? 17 : "auto",
        left: right ? "auto" : 17,
        right: right ? 17 : "auto",
        pointerEvents: "none",
        zIndex: 20,
        opacity: 0.8,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderTop:
            bottom
              ? "none"
              : `1px solid ${color}65`,
          borderBottom:
            bottom
              ? `1px solid ${color}65`
              : "none",
          borderLeft:
            right
              ? "none"
              : `1px solid ${color}65`,
          borderRight:
            right
              ? `1px solid ${color}65`
              : "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 62,
          height: 62,
          top: bottom ? "auto" : 0,
          bottom: bottom ? 0 : "auto",
          left: right ? "auto" : 0,
          right: right ? 0 : "auto",
          borderRadius: "50%",
          border: `1px solid ${color}35`,
        }}
      />

      <span
        style={{
          position: "absolute",
          width: 7,
          height: 7,
          top: bottom ? "auto" : 6,
          bottom: bottom ? 6 : "auto",
          left: right ? "auto" : 6,
          right: right ? 6 : "auto",
          borderRadius: "50%",
          background: color,
          boxShadow: `0 0 0 4px ${color}12`,
        }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SIDE RAIL                                                                   */
/* -------------------------------------------------------------------------- */

function SideRail({
  side,
  accent,
}: {
  side: "left" | "right";
  accent: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 145,
        bottom: 145,
        [side]: 27,
        width: 1,
        background: `linear-gradient(
          180deg,
          transparent,
          ${accent}40 15%,
          ${accent}40 85%,
          transparent
        )`,
        pointerEvents: "none",
        zIndex: 4,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: "50%",
          [side === "left" ? "left" : "right"]: -4,
          width: 8,
          height: 8,
          border: `1px solid ${accent}`,
          transform: "translateY(-50%) rotate(45deg)",
          background: DESIGN.paper,
        }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CREST                                                                       */
/* -------------------------------------------------------------------------- */

function RestaurantCrest({
  menu,
  accent,
}: {
  menu: MenuRecord;
  accent: string;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: 132,
        height: 132,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 13,
          border: `1px solid ${accent}`,
          transform: "rotate(45deg)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 22,
          borderRadius: "50%",
          border: `1px solid ${accent}70`,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 29,
          borderRadius: "50%",
          border: `1px solid ${accent}30`,
        }}
      />

      <span
        style={{
          position: "absolute",
          top: 3,
          left: "50%",
          width: 6,
          height: 6,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          background: accent,
        }}
      />

      <span
        style={{
          position: "absolute",
          bottom: 3,
          left: "50%",
          width: 6,
          height: 6,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          background: accent,
        }}
      />

      {menu.logo_url ? (
        <img
          src={menu.logo_url}
          alt={
            menu.shop_name ||
            "Restaurant logo"
          }
          style={{
            position: "relative",
            zIndex: 2,
            width: 67,
            height: 67,
            objectFit: "contain",
            borderRadius: "50%",
          }}
        />
      ) : (
        <span
          style={{
            position: "relative",
            zIndex: 2,
            color: accent,
            fontFamily: FONTS.display,
            fontSize: 34,
            fontWeight: 500,
            letterSpacing: ".04em",
          }}
        >
          {getInitials(
            menu.shop_name
          )}
        </span>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* BACKGROUND WORD                                                             */
/* -------------------------------------------------------------------------- */

function BackgroundWord({
  text,
  side,
  color,
}: {
  text: string;
  side: "left" | "right";
  color: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 105,
        [side]: -35,
        color,
        opacity: 0.035,
        fontFamily: FONTS.display,
        fontSize: 120,
        fontWeight: 600,
        letterSpacing: ".08em",
        lineHeight: 1,
        whiteSpace: "nowrap",
        transform:
          side === "right"
            ? "rotate(90deg)"
            : "rotate(-90deg)",
        transformOrigin: "center",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      {text}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CATEGORY HEADER                                                             */
/* -------------------------------------------------------------------------- */

function CategoryHeader({
  category,
  index,
  accent,
  isArabic,
}: {
  category: Category;
  index: number;
  accent: string;
  isArabic: boolean;
}) {
  return (
    <div
      style={{
        position: "relative",
        marginBottom: 24,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <span
          style={{
            flex: 1,
            height: 1,
            background: `linear-gradient(
              90deg,
              transparent,
              ${accent}80
            )`,
          }}
        />

        <div
          style={{
            textAlign: "center",
            minWidth: 150,
          }}
        >
          <div
            style={{
              marginBottom: 5,
              color: accent,
              fontFamily: FONTS.body,
              fontSize: 7,
              fontWeight: 700,
              letterSpacing: ".4em",
            }}
          >
            {String(index + 1).padStart(
              2,
              "0"
            )}
          </div>

          <h2
            style={{
              margin: 0,
              color: DESIGN.ink,
              fontFamily: isArabic
                ? FONTS.arabic
                : FONTS.display,
              fontSize:
                "clamp(27px, 4vw, 38px)",
              fontWeight: 500,
              lineHeight: 0.95,
              letterSpacing:
                isArabic ? "0" : ".015em",
            }}
          >
            {category.name}
          </h2>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: 10,
            }}
          >
            <Diamond
              size={5}
              color={accent}
            />
          </div>
        </div>

        <span
          style={{
            flex: 1,
            height: 1,
            background: `linear-gradient(
              90deg,
              ${accent}80,
              transparent
            )`,
          }}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* NORMAL ITEM                                                                 */
/* -------------------------------------------------------------------------- */

function MenuItemRow({
  item,
  accent,
  isArabic,
}: {
  item: MenuItem;
  accent: string;
  isArabic: boolean;
}) {
  if (item.is_available === false) {
    return null;
  }

  return (
    <article
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns:
          item.image_url
            ? "78px minmax(0,1fr)"
            : "minmax(0,1fr)",
        gap: 17,
        padding: "15px 0",
        direction: isArabic
          ? "rtl"
          : "ltr",
        borderBottom:
          `1px solid ${DESIGN.line}`,
      }}
    >
      {item.image_url && (
        <div
          style={{
            position: "relative",
            width: 78,
            height: 78,
            overflow: "hidden",
            background:
              DESIGN.paperDeep,
            border:
              `1px solid ${accent}55`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 4,
              border:
                `1px solid ${accent}35`,
              zIndex: 2,
              pointerEvents: "none",
            }}
          />

          <img
            src={item.image_url}
            alt={item.name}
            loading="lazy"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>
      )}

      <div
        style={{
          minWidth: 0,
          alignSelf: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 10,
          }}
        >
          <h3
            style={{
              margin: 0,
              minWidth: 0,
              color: DESIGN.ink,
              fontFamily: isArabic
                ? FONTS.arabic
                : FONTS.display,
              fontSize: 20,
              fontWeight: 600,
              lineHeight: 1.05,
              overflowWrap:
                "anywhere",
            }}
          >
            {item.name}
          </h3>

          <span
            aria-hidden="true"
            style={{
              flex: 1,
              minWidth: 18,
              height: 1,
              borderBottom:
                `1px dotted ${DESIGN.goldDark}70`,
              transform:
                "translateY(-3px)",
            }}
          />

          <span
            style={{
              flexShrink: 0,
              color: DESIGN.ink,
              fontFamily: FONTS.body,
              fontSize: 10,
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
              margin: "6px 0 8px",
              maxWidth: 650,
              color: DESIGN.muted,
              fontFamily: isArabic
                ? FONTS.arabic
                : FONTS.body,
              fontSize: 10,
              lineHeight: 1.65,
            }}
          >
            {item.description}
          </p>
        )}

        <ItemBadges
          item={item}
          colors={{
            shopName: DESIGN.ink,
            category: DESIGN.ink,
            itemName: DESIGN.ink,
            description: DESIGN.muted,
            price: accent,
            metadata: DESIGN.muted,
          }}
        />
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* CHEF SPECIAL                                                                */
/* -------------------------------------------------------------------------- */

function ChefSpecial({
  item,
  accent,
  isArabic,
}: {
  item: MenuItem;
  accent: string;
  isArabic: boolean;
}) {
  if (
    item.is_available === false ||
    !item.is_chef_special
  ) {
    return null;
  }

  return (
    <article
      style={{
        position: "relative",
        margin:
          "26px 0 30px",
        padding: 15,
        background:
          `linear-gradient(
            135deg,
            ${DESIGN.paperLight},
            ${DESIGN.paperDeep}
          )`,
        border:
          `1px solid ${accent}65`,
        boxShadow:
          "0 18px 40px rgba(55,42,24,.08)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 5,
          border:
            `1px solid ${accent}25`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            item.image_url
              ? "minmax(150px, 38%) minmax(0,1fr)"
              : "1fr",
          gap: 25,
          alignItems: "center",
          position: "relative",
          zIndex: 1,
          direction: isArabic
            ? "rtl"
            : "ltr",
        }}
      >
        {item.image_url && (
          <div
            style={{
              position: "relative",
              aspectRatio: "1.15",
              overflow: "hidden",
              border:
                `1px solid ${accent}55`,
            }}
          >
            <img
              src={item.image_url}
              alt={item.name}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />

            <div
              style={{
                position: "absolute",
                inset: 7,
                border:
                  `1px solid rgba(255,255,255,.45)`,
                pointerEvents: "none",
              }}
            />
          </div>
        )}

        <div
          style={{
            padding:
              item.image_url
                ? "10px 8px 10px 0"
                : "25px",
            textAlign: isArabic
              ? "right"
              : "left",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              marginBottom: 12,
              justifyContent:
                isArabic
                  ? "flex-end"
                  : "flex-start",
            }}
          >
            <Diamond
              size={6}
              color={accent}
            />

            <span
              style={{
                color: accent,
                fontFamily: FONTS.body,
                fontSize: 7,
                fontWeight: 700,
                letterSpacing: ".3em",
                textTransform:
                  "uppercase",
              }}
            >
              Chef's Selection
            </span>
          </div>

          <h3
            style={{
              margin: 0,
              color: DESIGN.ink,
              fontFamily: isArabic
                ? FONTS.arabic
                : FONTS.display,
              fontSize:
                "clamp(25px, 4vw, 34px)",
              fontWeight: 600,
              lineHeight: 1,
            }}
          >
            {item.name}
          </h3>

          {item.description && (
            <p
              style={{
                margin:
                  "11px 0 14px",
                color: DESIGN.muted,
                fontFamily: isArabic
                  ? FONTS.arabic
                  : FONTS.body,
                fontSize: 10,
                lineHeight: 1.7,
                maxWidth: 430,
              }}
            >
              {item.description}
            </p>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 13,
              justifyContent:
                isArabic
                  ? "flex-end"
                  : "flex-start",
            }}
          >
            <span
              style={{
                color: DESIGN.ink,
                fontFamily: FONTS.body,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {formatPrice(item.price)}
            </span>

            <span
              style={{
                width: 35,
                height: 1,
                background: accent,
              }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* SPARSE DECORATION                                                           */
/* -------------------------------------------------------------------------- */

function SparseDecoration({
  accent,
}: {
  accent: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "12px 0 24px",
      }}
    >
      <div
        style={{
          width: 130,
          height: 50,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: 1,
            background: `linear-gradient(
              90deg,
              transparent,
              ${accent}60,
              transparent
            )`,
          }}
        />

        <div
          style={{
            position: "absolute",
            width: 32,
            height: 32,
            left: "50%",
            top: "50%",
            transform:
              "translate(-50%, -50%) rotate(45deg)",
            border:
              `1px solid ${accent}80`,
            background: DESIGN.paper,
          }}
        />

        <div
          style={{
            position: "absolute",
            width: 8,
            height: 8,
            left: "50%",
            top: "50%",
            transform:
              "translate(-50%, -50%)",
            background: accent,
          }}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN TEMPLATE                                                               */
/* -------------------------------------------------------------------------- */
interface ModernBistroTemplateProps {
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
export function ModernBistroTemplate({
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
}: ModernBistroTemplateProps) {
  const accent =
    menu.accent_color ||
    menu.primary_color ||
    colors.price ||
    DESIGN.gold;
const isArabic = menu?.language === "ar";

// Get the current page's categories (or use all categories when filtering)
const currentCategories = isFiltering 
  ? categories 
  : (pages[currentPageIndex]?.type === "content" 
      ? pages[currentPageIndex].categories 
      : []);

const visibleCategories = currentCategories
  .map((category) => ({
    ...category,
    menu_items: category.menu_items.filter(
      (item) => item.is_available !== false
    ),
  }))
  .filter((category) => category.menu_items.length > 0);

  const totalItems =
    visibleCategories.reduce(
      (total, category) =>
        total + category.menu_items.length,
      0
    );

  const density =
    getDensity(totalItems);

  const isSparse =
    density === "sparse";

  const isMedium =
    density === "medium";

  const isDense =
    density === "dense";

  const direction = isArabic
    ? "rtl"
    : "ltr";

  const spacing = {
    section: isSparse
      ? 72
      : isMedium
        ? 52
        : 34,

    item: isSparse
      ? 20
      : isMedium
        ? 14
        : 8,

    headerTop: isSparse
      ? 70
      : isMedium
        ? 52
        : 42,
  };

  /*
   * Pick one chef special for the editorial feature.
   * Remaining chef specials stay as normal rows.
   */
  let featuredChefSpecial: MenuItem | null =
    null;

  for (const category of visibleCategories) {
    const candidate =
      category.menu_items.find(
        (item) =>
          item.is_chef_special &&
          item.image_url
      );

    if (candidate) {
      featuredChefSpecial =
        candidate;
      break;
    }
  }

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Montserrat:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap');

          .generic-editorial-menu,
          .generic-editorial-menu * {
            box-sizing: border-box;
          }

          .generic-editorial-menu {
            -webkit-font-smoothing: antialiased;
            text-rendering: optimizeLegibility;
          }

          .generic-editorial-menu img {
            max-width: 100%;
          }

          @media print {
            .generic-editorial-menu {
              box-shadow: none !important;
            }
          }

          @media (max-width: 640px) {
            .generic-editorial-side-rail {
              display: none !important;
            }
          }
        `}
      </style>

      <div
        className="generic-editorial-menu"
        dir={direction}
        style={{
          position: "relative",
          width: "100%",
          overflow: "hidden",
          background: DESIGN.paper,
          color: DESIGN.ink,
          fontFamily: FONTS.body,
          boxShadow:
            "0 40px 100px rgba(35,27,17,.28)",
        }}
      >
        {/* ================================================================ */}
        {/* FRAME                                                             */}
        {/* ================================================================ */}

        <div
          style={{
            position: "absolute",
            inset: 10,
            border:
              `1px solid ${accent}70`,
            pointerEvents: "none",
            zIndex: 30,
          }}
        />

        <div
          style={{
            position: "absolute",
            inset: 16,
            border:
              `1px solid ${accent}25`,
            pointerEvents: "none",
            zIndex: 30,
          }}
        />

        <CornerDecoration
          corner="top-left"
          color={accent}
        />

        <CornerDecoration
          corner="top-right"
          color={accent}
        />

        <CornerDecoration
          corner="bottom-left"
          color={accent}
        />

        <CornerDecoration
          corner="bottom-right"
          color={accent}
        />

        <div className="generic-editorial-side-rail">
          <SideRail
            side="left"
            accent={accent}
          />
        </div>

        <div className="generic-editorial-side-rail">
          <SideRail
            side="right"
            accent={accent}
          />
        </div>

        {/* ================================================================ */}
        {/* PAPER TEXTURE                                                     */}
        {/* ================================================================ */}

        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: 0.15,
            backgroundImage: `
              radial-gradient(
                rgba(75,55,28,.35) .65px,
                transparent .65px
              )
            `,
            backgroundSize: "5px 5px",
            mixBlendMode: "multiply",
          }}
        />

        {/* ================================================================ */}
        {/* HEADER                                                            */}
        {/* ================================================================ */}

        <header
          style={{
            position: "relative",
            zIndex: 5,
            padding:
              `${spacing.headerTop}px clamp(35px, 8vw, 110px) 45px`,
            textAlign: "center",
          }}
        >
          <BackgroundWord
            text="CUISINE"
            side="left"
            color={DESIGN.ink}
          />

          <BackgroundWord
            text="MENU"
            side="right"
            color={DESIGN.ink}
          />

          <Ornament
            color={accent}
            width={125}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: 28,
              marginBottom: 27,
            }}
          >
            <RestaurantCrest
              menu={menu}
              accent={accent}
            />
          </div>

          <div
            style={{
              color: DESIGN.goldDark,
              fontFamily: FONTS.body,
              fontSize: 7,
              fontWeight: 700,
              letterSpacing: ".42em",
              textTransform:
                "uppercase",
              marginBottom: 9,
            }}
          >
            ESTABLISHED
          </div>

          <h1
            style={{
              margin: 0,
              color: DESIGN.ink,
              fontFamily: isArabic
                ? FONTS.arabic
                : FONTS.display,
              fontSize:
                "clamp(42px, 7vw, 70px)",
              fontWeight: 500,
              lineHeight: 0.88,
              letterSpacing:
                isArabic
                  ? "0"
                  : ".01em",
            }}
          >
            {menu.shop_name ||
              "Restaurant"}
          </h1>

          <div
            style={{
              marginTop: 23,
            }}
          >
            <Ornament
              color={accent}
              width={95}
            />
          </div>

          {menu.shop_description && (
            <p
              style={{
                maxWidth: 600,
                margin:
                  "19px auto 0",
                color: DESIGN.muted,
                fontFamily: isArabic
                  ? FONTS.arabic
                  : FONTS.body,
                fontSize: 10.5,
                lineHeight: 1.8,
              }}
            >
              {menu.shop_description}
            </p>
          )}

          <div
            style={{
              marginTop: 22,
              color: accent,
              fontFamily: FONTS.body,
              fontSize: 7,
              fontWeight: 700,
              letterSpacing: ".55em",
              textTransform:
                "uppercase",
            }}
          >
            MENU
          </div>
        </header>

        {/* ================================================================ */}
        {/* CONTENT                                                           */}
        {/* ================================================================ */}

        <main
          style={{
            position: "relative",
            zIndex: 5,
            maxWidth: 1000,
            margin: "0 auto",
            padding:
              "10px clamp(35px, 8vw, 105px) 65px",
          }}
        >
          {!visibleCategories.length && (
            <div
              style={{
                padding:
                  "100px 20px",
                textAlign: "center",
              }}
            >
              <Diamond
                size={14}
                color={accent}
              />

              <p
                style={{
                  marginTop: 22,
                  color: DESIGN.muted,
                  fontFamily:
                    FONTS.body,
                  fontSize: 10,
                }}
              >
                No dishes match right
                now.
              </p>
            </div>
          )}

          {visibleCategories.map(
            (category, categoryIndex) => {
              const items =
                category.menu_items;

              /*
               * Don't render the featured item twice.
               */
              const regularItems =
                items.filter(
                  (item) =>
                    item.id !==
                    featuredChefSpecial?.id
                );

              return (
                <section
                  key={category.id}
                  style={{
                    position: "relative",
                    marginBottom:
                      categoryIndex ===
                      visibleCategories.length - 1
                        ? 0
                        : spacing.section,
                  }}
                >
                  <CategoryHeader
                    category={category}
                    index={categoryIndex}
                    accent={accent}
                    isArabic={isArabic}
                  />

                  {/*
                   * Feature the chef's special only
                   * in the category where it belongs.
                   */}
                  {featuredChefSpecial &&
                    items.some(
                      (item) =>
                        item.id ===
                        featuredChefSpecial?.id
                    ) && (
                      <ChefSpecial
                        item={
                          featuredChefSpecial
                        }
                        accent={accent}
                        isArabic={isArabic}
                      />
                    )}

                  <div>
                    {regularItems.map(
                      (item) => (
                        <div
                          key={item.id}
                          style={{
                            marginBottom:
                              spacing.item,
                          }}
                        >
                          <MenuItemRow
                            item={item}
                            accent={accent}
                            isArabic={
                              isArabic
                            }
                          />
                        </div>
                      )
                    )}
                  </div>

                  {/*
                   * Extra editorial decoration for
                   * sparse menus.
                   */}
                  {isSparse &&
                    categoryIndex <
                      visibleCategories.length -
                        1 && (
                      <SparseDecoration
                        accent={accent}
                      />
                    )}
                </section>
              );
            }
          )}
        </main>

        {/* ================================================================ */}
        {/* LARGE EMPTY-SPACE COMPOSITION                                     */}
        {/* ================================================================ */}

        {isSparse && (
          <section
            aria-hidden="true"
            style={{
              position: "relative",
              minHeight: 210,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin:
                "0 clamp(35px, 8vw, 105px)",
            }}
          >
            <div
              style={{
                position: "absolute",
                width: 250,
                height: 250,
                borderRadius: "50%",
                border:
                  `1px solid ${accent}18`,
              }}
            />

            <div
              style={{
                position: "absolute",
                width: 190,
                height: 190,
                borderRadius: "50%",
                border:
                  `1px solid ${accent}22`,
              }}
            />

            <div
              style={{
                position: "absolute",
                width: 125,
                height: 125,
                transform:
                  "rotate(45deg)",
                border:
                  `1px solid ${accent}35`,
              }}
            />

            <div
              style={{
                position: "relative",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  color: accent,
                  fontFamily:
                    FONTS.display,
                  fontSize: 40,
                  lineHeight: 1,
                }}
              >
                ❦
              </div>

              <div
                style={{
                  marginTop: 9,
                  color: DESIGN.muted,
                  fontFamily:
                    FONTS.displayItalic,
                  fontSize: 17,
                  fontStyle: "italic",
                }}
              >
                Crafted with
                intention
              </div>
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* FOOTER                                                            */}
        {/* ================================================================ */}

        <footer
          style={{
            position: "relative",
            zIndex: 5,
            padding:
              "45px clamp(35px, 8vw, 105px) 70px",
            textAlign: "center",
          }}
        >
          <Ornament
            color={accent}
            width={115}
          />

          <div
            style={{
              marginTop: 20,
              color: DESIGN.goldDark,
              fontFamily: FONTS.body,
              fontSize: 7,
              fontWeight: 700,
              letterSpacing: ".35em",
              textTransform:
                "uppercase",
            }}
          >
            {menu.shop_name ||
              "Restaurant"}
          </div>

          <div
            style={{
              marginTop: 8,
              color: DESIGN.muted,
              fontFamily:
                isArabic
                  ? FONTS.arabic
                  : FONTS.displayItalic,
              fontSize: 15,
              fontStyle: "italic",
            }}
          >
            Bon Appétit
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: 20,
            }}
          >
            <Diamond
              size={7}
              color={accent}
            />
          </div>
        </footer>
      </div>
    </>
  );
}