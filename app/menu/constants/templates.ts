// app/menu/[slug]/constants/templates.ts

import {
  TEMPLATE_REGISTRY,
  resolveTemplate as resolveTemplateFromRegistry,
  getImplementedTemplates,
  getTemplateColors,
  type TemplateConfig,
} from "../../lib/templates";

// ============================================================
// RE-EXPORT FROM REGISTRY (for backward compatibility)
// ============================================================

export { getImplementedTemplates, getTemplateColors };
export type { TemplateConfig };

// Re-export TEMPLATE_CONFIGS from the registry
export const TEMPLATE_CONFIGS = TEMPLATE_REGISTRY;

// Re-export resolveTemplate with the same name
export const resolveTemplate = resolveTemplateFromRegistry;

// Keep the default template
export const DEFAULT_TEMPLATE = TEMPLATE_CONFIGS.royalgold;

// ============================================================
// KEEP EXISTING UTILITIES (used elsewhere in the app)
// ============================================================

export const ROYAL = {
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

export const FONTS = {
  display: "'Cinzel', Georgia, serif",
  accent: "'Cormorant Garamond', Georgia, serif",
  ui: "'Inter', ui-sans-serif, system-ui, sans-serif",
  arabic: "'Cairo', 'Inter', ui-sans-serif, sans-serif",
};

export const MAHOGANY = {
  gold: "#E3CF9A",
  goldDark: "#BFA77A",
  muted: "#B5A78C",
  borderStrong: "rgba(227,207,154,.35)",
};

export type TextColors = {
  shopName: string;
  category: string;
  itemName: string;
  description: string;
  price: string;
  metadata: string;
};

export type SavedColorConfig = Partial<TextColors> & {
  __royal?: boolean;
};

export const DEFAULT_TEXT_COLORS: TextColors = {
  shopName: ROYAL.ivory,
  category: ROYAL.goldBright,
  itemName: ROYAL.ivory,
  description: ROYAL.champagne,
  price: ROYAL.goldBright,
  metadata: ROYAL.muted,
};

export function isHexColor(value: string) {
  return /^#[0-9A-F]{6}$/i.test(value.trim());
}

export function parseSavedColors(value?: string | null): Partial<TextColors> | null {
  if (!value) return null;

  try {
    const parsed = JSON.parse(value) as SavedColorConfig;
    if (parsed && typeof parsed === "object" && parsed.__royal) {
      const customColors: Partial<TextColors> = {};
      
      // Check each possible color field
      const keys: (keyof TextColors)[] = [
        'shopName', 'category', 'itemName', 
        'description', 'price', 'metadata'
      ];
      
      for (const key of keys) {
        const val = parsed[key];
        if (typeof val === 'string') {
          // Only include if it's different from the default
          // (This ensures we only store custom overrides)
          if (val !== DEFAULT_TEXT_COLORS[key]) {
            customColors[key] = val;
          }
        }
      }
      
      return Object.keys(customColors).length > 0 ? customColors : null;
    }
  } catch {
    if (isHexColor(value)) {
      // If it's a single hex color, apply to itemName and shopName
      const color = value.trim();
      if (color !== DEFAULT_TEXT_COLORS.itemName) {
        return { itemName: color, shopName: color };
      }
    }
  }

  return null;
}

export const DIETARY_ICONS: Record<string, { icon: string; label: string }> = {
  vegan: { icon: "🌱", label: "Vegan" },
  vegetarian: { icon: "🥬", label: "Vegetarian" },
  "gluten-free": { icon: "🌾", label: "Gluten-Free" },
  spicy: { icon: "🌶️", label: "Spicy" },
  "dairy-free": { icon: "🥛", label: "Dairy-Free" },
  "nut-free": { icon: "🥜", label: "Nut-Free" },
};