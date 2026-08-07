// app/menu/[slug]/components/ItemBadges.tsx
import { Icon } from "./Icon";
import { DIETARY_ICONS, TextColors, FONTS } from "../constants/templates";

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

export function ItemBadges({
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
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1"
        style={{
          color: colors.price,
          background: "rgba(229,190,99,.09)",
          border: "1px solid rgba(229,190,99,.38)",
          fontFamily: FONTS.ui,
          fontSize: 9,
          letterSpacing: ".06em",
          textTransform: "uppercase",
        }}
      >
        <Icon name="star" className="w-3 h-3" />
        Chef&apos;s Selection
      </span>,
    );
  }

  if (item.is_popular) {
    badges.push(
      <span
        key="popular"
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1"
        style={{
          color: colors.metadata,
          background: "rgba(255,255,255,.035)",
          border: "1px solid rgba(229,190,99,.18)",
          fontFamily: FONTS.ui,
          fontSize: 9,
        }}
      >
        <Icon name="flame" className="w-3 h-3" />
        Popular
      </span>,
    );
  }

  (item.dietary_tags || []).forEach((tag) => {
    const meta = DIETARY_ICONS[tag];
    if (!meta) return;

    badges.push(
      <span
        key={tag}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1"
        style={{
          color: colors.metadata,
          background: "rgba(255,255,255,.025)",
          border: "1px solid rgba(229,190,99,.14)",
          fontFamily: FONTS.ui,
          fontSize: 9,
        }}
      >
        {meta.icon} {meta.label}
      </span>,
    );
  });

  if (!badges.length) return null;

  return <div className="flex flex-wrap gap-1.5 mt-3">{badges}</div>;
}