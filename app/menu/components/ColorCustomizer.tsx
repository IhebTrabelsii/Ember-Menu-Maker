// app/menu/[slug]/components/ColorCustomizer.tsx
import { Icon } from "./Icon";
import { ROYAL, FONTS, TextColors, DEFAULT_TEXT_COLORS } from "../constants/templates";

export function ColorCustomizer({
  colors,
  setColors,
  onSave,
  saving,
  saved,
  templateLabel,
}: {
  colors: TextColors;
  setColors: React.Dispatch<React.SetStateAction<TextColors>>;
  onSave: () => void;
  saving: boolean;
  saved: boolean;
  templateLabel: string;
}) {
  const fields: Array<{
    key: keyof TextColors;
    label: string;
    description: string;
  }> = [
    {
      key: "shopName",
      label: "Restaurant name",
      description: "Main restaurant branding",
    },
    {
      key: "category",
      label: "Category titles",
      description: "Starters, mains, desserts...",
    },
    {
      key: "itemName",
      label: "Dish names",
      description: "Individual menu item names",
    },
    {
      key: "description",
      label: "Descriptions",
      description: "Dish descriptions and details",
    },
    {
      key: "price",
      label: "Prices & accents",
      description: "Prices, gold accents and highlights",
    },
    {
      key: "metadata",
      label: "Secondary text",
      description: "Labels, page metadata and filters",
    },
  ];

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background:
          "linear-gradient(145deg,rgba(23,16,12,.96),rgba(10,7,6,.96))",
        border: `1px solid ${ROYAL.border}`,
        boxShadow: "0 20px 60px rgba(0,0,0,.35)",
        backdropFilter: "blur(20px)",
      }}
    >
      <div className="px-5 py-4 border-b border-[#E5BE63]/10 flex items-center justify-between gap-4">
        <div>
          <div
            className="flex items-center gap-2"
            style={{
              color: ROYAL.gold,
              fontFamily: FONTS.ui,
              fontSize: 10,
              letterSpacing: ".25em",
              textTransform: "uppercase",
            }}
          >
            <Icon name="palette" className="w-4 h-4" />
            {templateLabel} Colors
          </div>

          <h3
            className="mt-1"
            style={{
              color: ROYAL.ivory,
              fontFamily: FONTS.display,
              fontSize: 20,
            }}
          >
            Typography Control
          </h3>
        </div>

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="rounded-lg px-4 py-2 text-xs font-semibold transition disabled:opacity-50"
          style={{
            color: ROYAL.bg,
            background: `linear-gradient(135deg,${ROYAL.goldBright},${ROYAL.gold})`,
            fontFamily: FONTS.ui,
          }}
        >
          {saving ? "Saving..." : saved ? "Saved ✓" : "Save Colors"}
        </button>
      </div>

      <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {fields.map((field) => (
          <label
            key={field.key}
            className="group rounded-xl p-3 flex items-center gap-3 cursor-pointer transition hover:bg-white/[.04]"
            style={{
              background: "rgba(255,255,255,.025)",
              border: "1px solid rgba(229,190,99,.10)",
            }}
          >
            <input
              type="color"
              value={colors[field.key]}
              onChange={(event) =>
                setColors((current) => ({
                  ...current,
                  [field.key]: event.target.value,
                }))
              }
              className="w-10 h-10 rounded-lg border-0 bg-transparent cursor-pointer"
              aria-label={field.label}
            />

            <span className="min-w-0">
              <span
                className="block text-sm"
                style={{
                  color: ROYAL.ivory,
                  fontFamily: FONTS.ui,
                }}
              >
                {field.label}
              </span>

              <span
                className="block text-[10px] mt-0.5"
                style={{
                  color: ROYAL.muted,
                  fontFamily: FONTS.ui,
                }}
              >
                {field.description}
              </span>
            </span>
          </label>
        ))}
      </div>

      <div className="px-5 pb-5">
        <button
          type="button"
          onClick={() => setColors({ ...DEFAULT_TEXT_COLORS })}
          className="text-xs flex items-center gap-2 transition hover:opacity-100 opacity-70"
          style={{
            color: ROYAL.muted,
            fontFamily: FONTS.ui,
          }}
        >
          <Icon name="refresh" className="w-3.5 h-3.5" />
          Reset to default colors
        </button>
      </div>
    </div>
  );
}