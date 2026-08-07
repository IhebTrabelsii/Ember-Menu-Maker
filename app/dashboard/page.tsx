"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import ImageUpload from "./components/ImageUpload";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { useRouter } from "next/navigation";

/* ================================================================== */
/*  DESIGN TOKENS — upgraded with warmth and texture                  */
/* ================================================================== */
const themeVars: React.CSSProperties & Record<string, string> = {
  "--ink": "#0B0A08",
  "--surface": "#161310",
  "--surface-raised": "#1D1914",
  "--line": "#2A241D",
  "--text": "#EDE7DC",
  "--muted": "#93897A",
  "--copper": "#C08552",
  "--copper-soft": "rgba(192,133,82,0.14)",
  "--gold": "#C9A24B",
  "--gold-soft": "rgba(201,162,75,0.10)",
  "--success": "#7E9C82",
  "--error": "#C1594B",
  "--font-display": "'Fraunces', Georgia, serif",
  "--font-sans": "'Inter', ui-sans-serif, system-ui, sans-serif",
  "--font-mono": "'IBM Plex Mono', ui-monospace, monospace",
};

/* Tonal category markers — warmer, more refined */
const ACCENTS = [
  {
    text: "#C79A6B",
    bg: "rgba(199,154,107,0.13)",
    border: "rgba(199,154,107,0.32)",
    solid: "#C79A6B",
  },
  {
    text: "#8FA88F",
    bg: "rgba(143,168,143,0.13)",
    border: "rgba(143,168,143,0.32)",
    solid: "#8FA88F",
  },
  {
    text: "#B98072",
    bg: "rgba(185,128,114,0.13)",
    border: "rgba(185,128,114,0.32)",
    solid: "#B98072",
  },
];
const accentFor = (i: number) => ACCENTS[i % ACCENTS.length];

const TEMPLATE_NAMES = [
  { id: "artdeco", label: "Art Deco" },
  { id: "rustic", label: "Rustic Farmhouse" },
  { id: "darkluxe", label: "Dark Luxe" },
  { id: "royalgold", label: "Royal Gold" },
  { id: "tropical", label: "Tropical" },
  { id: "nordic", label: "Nordic Minimal" },
  { id: "cyberpunk", label: "Cyberpunk" },
  { id: "harvest-stone", label: "Harvest & Stone" },
  { id: "osteria-rosso", label: "Osteria Rosso" },
  { id: "ornate-royal", label: "Ornate Royal" },
  { id: "noir-atelier", label: "Noir Atelier" },
  { id: "modern-bistro", label: "Modern Bistro" },
  { id: "lumiere", label: "Lumière" },
];

/* ================================================================== */
/*  HOOKS & HELPERS                                                    */
/* ================================================================== */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/*  Icons — refined, consistent                                       */
/* ------------------------------------------------------------------ */
function Icon({
  name,
  className = "w-4 h-4",
}: {
  name:
    | "search"
    | "plus"
    | "close"
    | "copy"
    | "trash"
    | "check"
    | "alert"
    | "external"
    | "layers"
    | "grid"
    | "check-circle"
    | "menu"
    | "dot"
    | "palette"
    | "qr-code"
    | "file-text"
    | "home"
    | "chevron-down";
  className?: string;
}) {
  const paths: Record<string, string> = {
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-5.5-5.5",
    plus: "M12 5v14M5 12h14",
    close: "M6 6l12 12M18 6 6 18",
    copy: "M9 9h10v10H9V9Zm-4-4h10v4H7v8H5V5Z",
    trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
    check: "M20 6 9 17l-5-5",
    alert:
      "M12 9v4m0 4h.01M10.29 3.86 1.82 18a1 1 0 0 0 .86 1.5h18.64a1 1 0 0 0 .86-1.5L13.71 3.86a1 1 0 0 0-1.72 0Z",
    external: "M14 3h7v7M21 3l-9 9M5 5h6M5 5v14h14v-6",
    layers: "M12 3 2 8l10 5 10-5-10-5ZM2 14l10 5 10-5M2 11l10 5 10-5",
    grid: "M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z",
    "check-circle":
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm-3-10 2.2 2.2L16 9.5",
    menu: "M4 7h16M4 12h16M4 17h16",
    dot: "M12 12h.01",
    palette:
      "M12 4a8 8 0 0 0-8 8c0 3.5 2.5 6 6 6h1c1 0 2-.5 2-2v-1c0-1.5 1.5-2 2.5-2H17c3 0 6-2 6-6 0-4-4.5-7-8-7Z",
    "qr-code":
      "M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z M8 8h2v2H8V8Zm8 0h2v2h-2V8ZM8 18h2v2H8v-2Zm8 0h2v2h-2v-2Z",
    "file-text":
      "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7l-6-6Zm0 2v4h4M8 13h8M8 17h6",
    home: "M3 12l2-2m0 0 7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m10-11l2 2m-2-2v10a1 1 0 0 1-1 1h-3m-6 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6",
    "chevron-down": "M19 9l-7 7-7-7",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={paths[name]} />
    </svg>
  );
}

/* ================================================================== */
/*  UI COMPONENTS — upgraded with glass & texture                    */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/*  Reveal — scroll-triggered entrance                                */
/* ------------------------------------------------------------------ */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
        delay: delay / 1000,
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Avatar — with elegant fallback                                   */
/* ------------------------------------------------------------------ */
function Avatar({
  src,
  name,
  accent,
  size = 28,
  radius = 8,
}: {
  src?: string | null;
  name: string;
  accent: { text: string; bg: string; border: string };
  size?: number;
  radius?: number;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;
  return (
    <span
      className="inline-flex items-center justify-center shrink-0 overflow-hidden border"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: accent.bg,
        borderColor: accent.border,
        color: accent.text,
      }}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          className="text-[11px] font-semibold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {name?.[0]?.toUpperCase() || "?"}
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Perforated Edge — decorative detail                              */
/* ------------------------------------------------------------------ */
function PerforatedEdge({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute top-0 bottom-0 w-px ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 8px, var(--ink) 2.5px, transparent 3px)",
        backgroundSize: "1px 16px",
        backgroundRepeat: "repeat-y",
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  SidebarStat — animated numbers                                   */
/* ------------------------------------------------------------------ */
function SidebarStat({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number;
  icon: any;
  accent: { text: string; bg: string; border: string };
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced) {
      node.textContent = String(value);
      return;
    }
    const from = Number(node.textContent) || 0;
    const controls = animate(from, value, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (node) node.textContent = String(Math.round(v));
      },
    });
    return controls.stop;
  }, [value, reduced]);

  return (
    <div className="flex items-center gap-2.5 py-1.5 group">
      <span
        className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors group-hover:scale-105"
        style={{ background: accent.bg, color: accent.text }}
      >
        <Icon name={icon} className="w-3.5 h-3.5" />
      </span>
      <span className="text-[13px] text-[var(--muted)] flex-1">{label}</span>
      <span
        ref={ref}
        className="text-sm font-semibold text-[var(--text)] tabular-nums"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SidebarLink — refined quick actions                              */
/* ------------------------------------------------------------------ */
function SidebarLink({
  href,
  label,
  icon,
  external = false,
}: {
  href: string;
  label: string;
  icon: any;
  external?: boolean;
}) {
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="flex items-center gap-2.5 py-2 px-3 rounded-lg text-[13px] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--copper-soft)] transition-all duration-300 group"
    >
      <span className="text-[var(--copper)] transition-transform group-hover:scale-110">
        <Icon name={icon} className="w-3.5 h-3.5" />
      </span>
      <span className="flex-1">{label}</span>
      {external && <Icon name="external" className="w-3 h-3 opacity-50" />}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*  SortableCategory — glass card with warmth                        */
/* ------------------------------------------------------------------ */
function SortableCategory({
  category,
  index,
  hidden,
  itemCount,
  coverImage,
  onDelete,
  children,
}: {
  category: any;
  index: number;
  hidden?: boolean;
  itemCount: number;
  coverImage?: string | null;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });
  const accent = accentFor(index);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={hidden ? "hidden" : ""}
    >
      <div
        className={`group/cat relative bg-[var(--surface)]/72 backdrop-blur-md rounded-2xl border p-4 md:p-6 transition-all duration-300 ${
          isDragging
            ? "shadow-2xl shadow-black/40 scale-[1.02]"
            : "hover:shadow-xl hover:shadow-black/20 hover:border-[var(--copper)]/30"
        }`}
        style={{ borderColor: "var(--line)" }}
      >
        {/* Left accent bar */}
        <span
          aria-hidden
          className="absolute left-0 top-5 bottom-5 w-[3px] rounded-full transition-opacity duration-300"
          style={{ background: accent.solid }}
        />

        {/* Top gold glow */}
        <span className="absolute -top-px left-8 right-8 h-px bg-gradient-to-r from-transparent via-[var(--gold)]/30 to-transparent opacity-0 group-hover/cat:opacity-100 transition-opacity duration-500" />

        <div className="flex justify-between items-center mb-4 pl-2">
          <h2
            className="text-lg font-semibold text-[var(--text)] flex items-center gap-2.5"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-[var(--muted)] hover:text-[var(--text)] select-none touch-none transition-colors"
              aria-label="Drag to reorder category"
            >
              ⠿
            </span>
            <Avatar
              src={coverImage}
              name={category.name}
              accent={accent}
              size={26}
            />
            {category.name}
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded-full uppercase tracking-wide"
              style={{
                fontFamily: "var(--font-mono)",
                background: accent.bg,
                color: accent.text,
                border: `1px solid ${accent.border}`,
              }}
            >
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          </h2>
          <button
            onClick={onDelete}
            className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-[var(--muted)] hover:text-[var(--error)] transition-colors opacity-0 group-hover/cat:opacity-100 focus:opacity-100"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <Icon name="trash" className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SortableItem — refined with better spacing                       */
/* ------------------------------------------------------------------ */
function SortableItem({
  item,
  hidden,
  selectMode,
  selected,
  accent,
  onToggleSelect,
  onToggleAvailability,
  onDuplicate,
  onDelete,
  children,
}: {
  item: any;
  hidden?: boolean;
  selectMode: boolean;
  selected: boolean;
  accent: { text: string; bg: string; border: string };
  onToggleSelect: () => void;
  onToggleAvailability: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });
  const reduced = usePrefersReducedMotion();

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isAvailable = item.is_available !== false;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`group/item ${hidden ? "hidden" : ""}`}
    >
      <div
        className={`bg-[var(--ink)]/58 backdrop-blur-md px-3 py-2.5 rounded-xl border transition-all duration-200 ${
          selected
            ? "border-[var(--copper)] shadow-[0_0_20px_rgba(192,133,82,0.10)]"
            : isDragging
              ? "border-[var(--copper)]/50"
              : "border-[var(--line)]"
        }`}
      >
        <div className="flex justify-between items-start gap-2">
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            {selectMode && (
              <input
                type="checkbox"
                checked={selected}
                onChange={onToggleSelect}
                className="mt-1.5 accent-[var(--copper)] w-4 h-4 shrink-0 cursor-pointer"
              />
            )}
            <span
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-[var(--muted)] hover:text-[var(--text)] mt-1 select-none touch-none shrink-0 opacity-0 group-hover/item:opacity-100 focus:opacity-100 transition-opacity"
              aria-label="Drag to reorder item"
            >
              ⠿
            </span>
            <Avatar
              src={item.image_url}
              name={item.name}
              accent={accent}
              size={32}
              radius={7}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium text-[var(--text)] truncate">
                  {item.name}
                </p>
                <button
                  type="button"
                  onClick={onToggleAvailability}
                  className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full shrink-0 transition-all duration-200 hover:scale-105 ${
                    isAvailable
                      ? "bg-[var(--success)]/15 text-[var(--success)]"
                      : "bg-[var(--error)]/15 text-[var(--error)]"
                  }`}
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {isAvailable ? "Available" : "Out of stock"}
                </button>
              </div>
              {item.description && (
                <p className="text-sm text-[var(--muted)] mt-0.5 line-clamp-1">
                  {item.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span
              className="font-semibold text-[var(--text)] tabular-nums"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {item.price}{" "}
              <span className="text-[var(--gold)] text-xs">DT</span>
            </span>
            <button
              onClick={onDuplicate}
              title="Duplicate item"
              className="text-[var(--muted)] hover:text-[var(--text)] transition-colors opacity-0 group-hover/item:opacity-100 focus:opacity-100"
            >
              <Icon name="copy" className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              title="Delete item"
              className="text-[var(--muted)] hover:text-[var(--error)] transition-colors opacity-0 group-hover/item:opacity-100 focus:opacity-100"
            >
              <Icon name="close" className="w-4 h-4" />
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Skeleton — refined loading state                                */
/* ------------------------------------------------------------------ */
function CategorySkeleton() {
  return (
    <div className="bg-[var(--surface)]/60 backdrop-blur-sm rounded-2xl border border-[var(--line)] p-4 md:p-6 animate-pulse">
      <div className="h-5 w-32 bg-[var(--line)] rounded mb-4" />
      <div className="space-y-2">
        <div className="h-14 bg-[var(--ink)]/50 rounded-xl" />
        <div className="h-14 bg-[var(--ink)]/50 rounded-xl" />
      </div>
    </div>
  );
}

function RowReveal({
  children,
  reduced,
}: {
  children: React.ReactNode;
  reduced: boolean;
}) {
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={
        reduced ? undefined : { opacity: 0, transition: { duration: 0.15 } }
      }
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */
export default function DashboardPage() {
  const router = useRouter();
  const [menuId, setMenuId] = useState<string | null>(null);
  const [menu, setMenu] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [newItem, setNewItem] = useState({
    name: "",
    description: "",
    price: "",
  });
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectMode, setSelectMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Record<string, string>>(
    {},
  );
  const [savingCount, setSavingCount] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [primaryColor, setPrimaryColor] = useState("#D6482F");

  // --- Navbar scroll state ---

  const reduced = usePrefersReducedMotion();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // ========== DATA LOADING ==========
  useEffect(() => {
    const loadData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: menuData } = await supabase
        .from("menus")
        .select("*")
        .eq("profile_id", user.id)
        .single();

      if (menuData) {
        setMenuId(menuData.id);
        setMenu(menuData);
        setPrimaryColor(menuData.primary_color || "#D6482F");
        loadCategories(menuData.id);
      } else {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const loadCategories = async (id: string) => {
    setLoading(true);
    const { data } = await supabase
      .from("categories")
      .select(
        `
        *,
        menu_items (*)
      `,
      )
      .eq("menu_id", id)
      .order("display_order");

    setCategories(data || []);
    setLoading(false);
  };

  // ========== SAVE HELPER ==========
  const withSaving = async <T,>(fn: () => Promise<T>): Promise<T> => {
    setSavingCount((n) => n + 1);
    try {
      const result = await fn();
      setLastSavedAt(new Date());
      return result;
    } finally {
      setSavingCount((n) => Math.max(0, n - 1));
    }
  };

  // ========== COLOR UPDATES ==========
  const updatePrimaryColor = async (color: string) => {
    if (!menuId) return;
    setPrimaryColor(color);
    setMenu((prev: any) => ({ ...prev, primary_color: color }));
    await supabase
      .from("menus")
      .update({ primary_color: color })
      .eq("id", menuId);
  };

  // ========== TEMPLATE ==========
  const applyTemplateFromSidebar = async (templateId: string) => {
    if (!menuId) return;
    if (templateId === menu.template_style) {
      setShowTemplates(false);
      return;
    }
    await supabase
      .from("menus")
      .update({ template_style: templateId })
      .eq("id", menuId);
    window.location.reload();
  };

  // ========== CRUD OPERATIONS ==========
  const addCategory = async () => {
    if (!newCategory.trim() || !menuId) return;

    const { data, error } = await withSaving(
      async () =>
        await supabase
          .from("categories")
          .insert({
            menu_id: menuId,
            name: newCategory,
            display_order: categories.length,
          })
          .select()
          .single(),
    );

    if (!error && data) {
      setCategories([...categories, { ...data, menu_items: [] }]);
      setNewCategory("");
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("Delete this category and all its items?")) return;

    await withSaving(
      async () => await supabase.from("categories").delete().eq("id", id),
    );
    setCategories(categories.filter((c) => c.id !== id));
  };

  const addItem = async () => {
    if (!selectedCategory || !newItem.name || !newItem.price) return;

    const { data, error } = await withSaving(
      async () =>
        await supabase
          .from("menu_items")
          .insert({
            category_id: selectedCategory,
            name: newItem.name,
            description: newItem.description,
            price: parseFloat(newItem.price),
            is_available: true,
            display_order: 0,
          })
          .select()
          .single(),
    );

    if (!error && data) {
      const updatedCategories = categories.map((cat) => {
        if (cat.id === selectedCategory) {
          return { ...cat, menu_items: [...cat.menu_items, data] };
        }
        return cat;
      });
      setCategories(updatedCategories);
      setNewItem({ name: "", description: "", price: "" });
      setSelectedCategory(null);
    }
  };

  const deleteItem = async (categoryId: string, itemId: string) => {
    await withSaving(
      async () => await supabase.from("menu_items").delete().eq("id", itemId),
    );

    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id === categoryId) {
          return {
            ...cat,
            menu_items: cat.menu_items.filter((i: any) => i.id !== itemId),
          };
        }
        return cat;
      }),
    );
  };

  const confirmDeleteItem = (categoryId: string, itemId: string) => {
    if (!confirm("Delete this item?")) return;
    deleteItem(categoryId, itemId);
  };

  const toggleItemAvailability = async (categoryId: string, item: any) => {
    const nextAvailable = !(item.is_available !== false);

    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id !== categoryId) return cat;
        return {
          ...cat,
          menu_items: cat.menu_items.map((i: any) =>
            i.id === item.id ? { ...i, is_available: nextAvailable } : i,
          ),
        };
      }),
    );

    await withSaving(
      async () =>
        await supabase
          .from("menu_items")
          .update({ is_available: nextAvailable })
          .eq("id", item.id),
    );
  };

  const duplicateItem = async (category: any, item: any) => {
    const { data, error } = await withSaving(
      async () =>
        await supabase
          .from("menu_items")
          .insert({
            category_id: category.id,
            name: `${item.name} (Copy)`,
            description: item.description,
            price: item.price,
            image_url: item.image_url ?? null,
            is_available: item.is_available !== false,
            display_order: category.menu_items.length,
          })
          .select()
          .single(),
    );

    if (!error && data) {
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === category.id
            ? { ...cat, menu_items: [...cat.menu_items, data] }
            : cat,
        ),
      );
    }
  };

  const toggleItemSelected = (itemId: string, categoryId: string) => {
    setSelectedItems((prev) => {
      const next = { ...prev };
      if (next[itemId]) delete next[itemId];
      else next[itemId] = categoryId;
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedItems({});
    setSelectMode(false);
  };

  const bulkDeleteSelected = async () => {
    const entries = Object.entries(selectedItems);
    if (entries.length === 0) return;
    if (
      !confirm(
        `Delete ${entries.length} selected item${entries.length > 1 ? "s" : ""}?`,
      )
    )
      return;

    await withSaving(
      async () =>
        await Promise.all(
          entries.map(([itemId]) =>
            supabase.from("menu_items").delete().eq("id", itemId),
          ),
        ),
    );

    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        menu_items: cat.menu_items.filter((i: any) => !selectedItems[i.id]),
      })),
    );
    clearSelection();
  };

  // ========== DRAG & DROP ==========
  const handleCategoryDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = categories.findIndex((c) => c.id === active.id);
      const newIndex = categories.findIndex((c) => c.id === over?.id);

      const newCategories = arrayMove(categories, oldIndex, newIndex);
      setCategories(newCategories);

      withSaving(() =>
        Promise.all(
          newCategories.map((cat, index) =>
            supabase
              .from("categories")
              .update({ display_order: index })
              .eq("id", cat.id),
          ),
        ),
      );
    }
  };

  const handleItemDragEnd = (event: any, categoryId: string) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const category = categories.find((c) => c.id === categoryId);
      if (!category) return;

      const oldIndex = category.menu_items.findIndex(
        (i: any) => i.id === active.id,
      );
      const newIndex = category.menu_items.findIndex(
        (i: any) => i.id === over?.id,
      );

      const newItems = arrayMove(category.menu_items, oldIndex, newIndex);

      const updatedCategories = categories.map((cat) => {
        if (cat.id === categoryId) {
          return { ...cat, menu_items: newItems };
        }
        return cat;
      });
      setCategories(updatedCategories);

      withSaving(() =>
        Promise.all(
          newItems.map((item: any, index: number) =>
            supabase
              .from("menu_items")
              .update({ display_order: index })
              .eq("id", item.id),
          ),
        ),
      );
    }
  };

  // ========== STATS ==========
  const stats = useMemo(() => {
    const allItems = categories.flatMap((c) => c.menu_items || []);
    return {
      categories: categories.length,
      items: allItems.length,
      available: allItems.filter((i: any) => i.is_available !== false).length,
      outOfStock: allItems.filter((i: any) => i.is_available === false).length,
    };
  }, [categories]);

  const query = searchQuery.trim().toLowerCase();
  const isSearching = query.length > 0;
  const itemMatches = (item: any) =>
    !query ||
    item.name.toLowerCase().includes(query) ||
    (item.description || "").toLowerCase().includes(query);
  const categoryHasMatch = (cat: any) =>
    !query || (cat.menu_items || []).some(itemMatches);
  const visibleCategoryCount = categories.filter(categoryHasMatch).length;

  const saveStatusLabel =
    savingCount > 0
      ? "Saving…"
      : lastSavedAt
        ? `Saved ${lastSavedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
        : "No changes yet";

  // ========== SIGN OUT ==========
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  // ========== LOADING STATE ==========
  if (loading) {
    return (
      <div style={themeVars} className="min-h-screen bg-[var(--ink)] flex">
        <div className="hidden lg:block w-72 shrink-0 border-r border-[var(--line)] p-6 bg-[var(--surface)]/50">
          <div className="h-6 w-28 bg-[var(--line)] rounded animate-pulse mb-8" />
          <div className="space-y-3">
            <div className="h-8 bg-[var(--line)] rounded animate-pulse" />
            <div className="h-8 bg-[var(--line)] rounded animate-pulse" />
            <div className="h-8 bg-[var(--line)] rounded animate-pulse" />
          </div>
        </div>
        <div className="flex-1 p-6 md:p-10">
          <div className="h-8 w-56 bg-[var(--line)] rounded animate-pulse mb-2" />
          <div className="h-4 w-64 bg-[var(--line)] rounded animate-pulse mb-8" />
          <div className="space-y-4 max-w-3xl">
            <CategorySkeleton />
            <CategorySkeleton />
          </div>
        </div>
      </div>
    );
  }

  // ========== SIDEBAR CONTENT ==========
  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-6 pt-7 pb-6">
        <div className="flex items-center gap-2.5">
          <span
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink)] font-bold text-sm shrink-0"
            style={{
              background: "var(--copper)",
              fontFamily: "var(--font-display)",
            }}
          >
            E
          </span>
          <div className="min-w-0">
            <p
              className="text-[var(--text)] font-semibold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Ember
            </p>
            <p
              className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Menu Studio
            </p>
          </div>
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--line)] to-transparent mx-6" />

      {/* Quick Stats */}
      <div className="px-6 py-5">
        <p
          className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mb-3"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Overview
        </p>
        <SidebarStat
          label="Categories"
          value={stats.categories}
          icon="layers"
          accent={ACCENTS[0]}
        />
        <SidebarStat
          label="Items"
          value={stats.items}
          icon="grid"
          accent={ACCENTS[1]}
        />
        <SidebarStat
          label="Available"
          value={stats.available}
          icon="check-circle"
          accent={ACCENTS[2]}
        />
        <SidebarStat
          label="Out of stock"
          value={stats.outOfStock}
          icon="alert"
          accent={{
            text: "var(--error)",
            bg: "rgba(193,89,74,0.14)",
            border: "transparent",
          }}
        />
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--line)] to-transparent mx-6" />

      {/* Quick Add Category */}
      <div className="px-6 py-5">
        <p
          className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mb-2.5"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          New category
        </p>
        <div className="space-y-2">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addCategory();
            }}
            placeholder="e.g. Drinks"
            className="w-full rounded-lg border border-[var(--line)] bg-[var(--ink)]/50 backdrop-blur-sm px-3 py-2 text-sm text-[var(--text)] placeholder-[var(--muted)] outline-none focus:border-[var(--copper)] transition-colors"
            style={{ fontFamily: "var(--font-sans)" }}
          />
          <button
            onClick={addCategory}
            className="w-full flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--ink)] transition-all hover:opacity-90 hover:scale-[1.01] active:scale-[0.98]"
            style={{
              background: "var(--copper)",
              fontFamily: "var(--font-sans)",
            }}
          >
            <Icon name="plus" className="w-3.5 h-3.5" /> Add category
          </button>
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--line)] to-transparent mx-6" />

      {/* Templates */}
      <div className="px-6 py-5">
        <button
          onClick={() => setShowTemplates(!showTemplates)}
          className="flex items-center justify-between w-full text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] hover:text-[var(--text)] transition-colors group"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span className="flex items-center gap-2">
            <Icon name="palette" className="w-3.5 h-3.5 text-[var(--copper)]" />
            Templates
          </span>
          <Icon
            name="chevron-down"
            className={`w-3.5 h-3.5 transition-transform duration-200 ${showTemplates ? "rotate-180" : ""}`}
          />
        </button>
        <AnimatePresence>
          {showTemplates && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-2 max-h-56 overflow-y-auto space-y-1 pr-1 custom-scroll">
                {TEMPLATE_NAMES.map((tpl) => {
                  const isActive = menu?.template_style === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => applyTemplateFromSidebar(tpl.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                        isActive
                          ? "bg-[var(--copper-soft)] text-[var(--text)] border border-[var(--copper)]/40 shadow-[0_0_20px_rgba(192,133,82,0.05)]"
                          : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--copper-soft)]"
                      }`}
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      {tpl.label}{" "}
                      {isActive && (
                        <span className="text-[var(--copper)] text-xs ml-2">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--line)] to-transparent mx-6" />

      <div className="px-6 py-5">
        <p
          className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mb-2.5"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Heading Color
        </p>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={primaryColor}
            onChange={(e) => updatePrimaryColor(e.target.value)}
            className="w-10 h-10 rounded-lg border border-[var(--line)] bg-[var(--ink)] cursor-pointer p-1 shrink-0 hover:scale-105 transition-transform"
          />
          <input
            type="text"
            value={primaryColor}
            onChange={(e) => updatePrimaryColor(e.target.value)}
            className="flex-1 rounded-lg border border-[var(--line)] bg-[var(--ink)]/50 backdrop-blur-sm px-3 py-2 text-sm text-[var(--text)] placeholder-[var(--muted)] outline-none focus:border-[var(--copper)] transition-colors font-mono"
            style={{ fontFamily: "var(--font-mono)" }}
            placeholder="#D6482F"
          />
        </div>
        <p className="text-[10px] text-[var(--muted)] mt-1.5">
          Applies to titles, categories &amp; item names
        </p>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--line)] to-transparent mx-6" />

      {/* Quick Actions */}
      <div className="px-6 py-5">
        <p
          className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mb-2.5"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Quick actions
        </p>
        <div className="space-y-0.5">
          <SidebarLink
            href="/dashboard/qr-code"
            label="QR Code"
            icon="qr-code"
          />
          <SidebarLink
            href={`/menu/${menuId}`}
            label="View live menu"
            icon="external"
            external
          />
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--line)] to-transparent mx-6" />



      <div className="h-px bg-gradient-to-r from-transparent via-[var(--line)] to-transparent mx-6" />

      {/* Status */}
      <div className="mt-auto px-6 py-5 border-t border-[var(--line)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={saveStatusLabel}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-1.5 text-xs text-[var(--muted)] mb-3"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{
                background:
                  savingCount > 0
                    ? "var(--gold)"
                    : lastSavedAt
                      ? "var(--success)"
                      : "var(--line)",
              }}
            />
            {saveStatusLabel}
          </motion.div>
        </AnimatePresence>

        {menuId && menu && (
          <a
            href={`/menu/${menuId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--text)] border border-[var(--line)] hover:border-[var(--copper)]/60 hover:text-[var(--copper)] hover:bg-[var(--copper-soft)] transition-all duration-300 group"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            View live menu{" "}
            <Icon
              name="external"
              className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </a>
        )}
      </div>
    </div>
  );

  // ========== RENDER ==========
  return (
    <div
      style={themeVars}
      className="min-h-screen text-[var(--text)] relative overflow-x-hidden bg-[var(--ink)]"
    >
      {/* ===== BACKGROUND IMAGE ===== */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#0B0A08]">
        <img
          src="/templates/dashboardBG.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 block h-full w-full object-cover"
          style={{
            objectPosition: "center center",
            maxWidth: "none",
          }}
        />
      </div>

      {/* Overlays */}
      <div className="fixed inset-0 z-[1] bg-[#0B0A08]/34 pointer-events-none" />
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,7,6,0.30) 0%, rgba(8,7,6,0.14) 34%, rgba(8,7,6,0.46) 100%)",
        }}
      />
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(75% 70% at 50% 25%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.05) 52%, rgba(0,0,0,0.36) 100%)",
        }}
      />

      {/* Ambient warmth */}
      <div className="fixed inset-0 z-[2] pointer-events-none overflow-hidden">
        <div
          className="absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl opacity-[0.07]"
          style={{
            background: primaryColor,
            animation: reduced ? undefined : "breathe 9s ease-in-out infinite",
          }}
        />
        <div
          className="absolute -right-24 top-[30%] h-80 w-80 rounded-full bg-[#C9A24B] blur-3xl opacity-[0.045]"
          style={
            reduced
              ? undefined
              : { animation: "breathe 11s ease-in-out infinite 1s" }
          }
        />
      </div>

      <header className="sticky top-0 z-30 px-3 sm:px-5 lg:px-8 pt-3">
        <nav className="mx-auto max-w-[1500px] rounded-2xl border border-white/[0.10] bg-[#100E0B]/72 backdrop-blur-2xl shadow-[0_18px_55px_rgba(0,0,0,0.22)]">
          <div className="min-h-[68px] px-3 sm:px-4 lg:px-5 flex items-center gap-2">
            {/* Brand */}
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 shrink-0 group"
            >
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--ink)] font-bold shadow-lg transition-transform duration-300 group-hover:scale-105"
                style={{
                  background: primaryColor,
                  fontFamily: "var(--font-display)",
                }}
              >
                E
              </span>

              <span className="hidden sm:block leading-none">
                <span
                  className="block text-sm font-semibold text-[var(--text)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Ember
                </span>
                <span
                  className="block mt-1 text-[9px] uppercase tracking-[0.22em] text-[var(--muted)]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  Menu Studio
                </span>
              </span>
            </Link>

            <div className="hidden xl:block h-8 w-px bg-white/[0.09] mx-2" />

            {/* Current menu */}
            <div className="hidden md:block min-w-0 max-w-[260px]">
              <p className="text-xs font-medium text-[var(--text)] truncate">
                {menu?.shop_name || "Menu editor"}
              </p>
              <p
                className="text-[9px] text-[var(--muted)] mt-1"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {stats.items} items · {stats.categories} categories
              </p>
            </div>

            {/* Desktop nav */}
            <div className="hidden lg:flex flex w-[70%] justify-center gap-1">

              <Link
                href="/dashboard/qr-code"
                className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/[0.045] transition-all"
              >
                <Icon name="qr-code" className="w-3.5 h-3.5" />
                QR Code
              </Link>

              {menuId && (
                <a
                  href={`/menu/${menuId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/[0.045] transition-all"
                >
                  <Icon name="external" className="w-3.5 h-3.5" />
                  Live menu
                </a>
              )}

              <div className="h-7 w-px bg-white/[0.09] mx-1" />
            </div>

            {/* Mobile/tablet menu */}
            <div className="ml-auto flex items-center gap-2 lg:hidden">
              <span
                className="hidden sm:block text-[9px] text-[var(--muted)]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {stats.items} items
              </span>

              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="w-10 h-10 rounded-xl border border-white/[0.09] bg-white/[0.045] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] transition-all"
                aria-label="Open dashboard menu"
              >
                <Icon name="menu" className="w-5 h-5" />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* ============================================================
          MOBILE MANAGEMENT DRAWER
      ============================================================ */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />

            <motion.aside
              className="fixed inset-y-0 left-0 w-[min(90vw,380px)] z-50 bg-[#15120F]/98 backdrop-blur-2xl border-r border-white/[0.08] lg:hidden overflow-y-auto"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "tween",
                duration: 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="absolute top-5 right-4 w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.07] text-[var(--muted)] hover:text-[var(--text)] flex items-center justify-center"
                aria-label="Close menu"
              >
                <Icon name="close" className="w-4 h-4" />
              </button>

              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ============================================================
          MAIN DASHBOARD
      ============================================================ */}
      <main className="relative z-10 w-full max-w-[1500px] mx-auto px-3 sm:px-5 lg:px-8 py-6 sm:py-8 lg:py-10 pt-24 lg:pt-28">
        {/* Add top padding to account for fixed navbar */}

        {/* HERO / DASHBOARD OVERVIEW */}
        <Reveal>
          <section className="rounded-[28px] border border-white/[0.10] bg-[#15120F]/62 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.22)] overflow-hidden">
            <div className="p-5 sm:p-7 lg:p-8">
              <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-7">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className="w-2 h-2 rounded-full shadow-[0_0_14px_currentColor]"
                      style={{ color: primaryColor, background: primaryColor }}
                    />
                    <span
                      className="text-[9px] uppercase tracking-[0.22em] text-[var(--muted)]"
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      Menu dashboard
                    </span>
                  </div>

                  <h1
                    className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-none"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: primaryColor,
                    }}
                  >
                    {menu?.shop_name || "Menu editor"}
                  </h1>

                  <p className="text-[var(--muted)] text-sm mt-3 max-w-2xl leading-relaxed">
                    Build and maintain your menu in one place. Reorder
                    categories, manage availability, add images and keep
                    everything ready for your live menu.
                  </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0 xl:min-w-[430px]">
                  {[
                    {
                      label: "Categories",
                      value: stats.categories,
                      icon: "layers",
                      accent: ACCENTS[0],
                    },
                    {
                      label: "Items",
                      value: stats.items,
                      icon: "grid",
                      accent: ACCENTS[1],
                    },
                    {
                      label: "Available",
                      value: stats.available,
                      icon: "check-circle",
                      accent: ACCENTS[2],
                    },
                    {
                      label: "Out",
                      value: stats.outOfStock,
                      icon: "alert",
                      accent: {
                        text: "var(--error)",
                        bg: "rgba(193,89,74,0.14)",
                        border: "transparent",
                      },
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/[0.07] bg-black/20 px-3.5 py-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{
                            background: stat.accent.bg,
                            color: stat.accent.text,
                          }}
                        >
                          <Icon
                            name={stat.icon as any}
                            className="w-3.5 h-3.5"
                          />
                        </span>

                        <span
                          className="text-lg font-semibold text-[var(--text)] tabular-nums"
                          style={{ fontFamily: "var(--font-mono)" }}
                        >
                          {stat.value}
                        </span>
                      </div>

                      <p
                        className="text-[9px] uppercase tracking-wider text-[var(--muted)] mt-2"
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* TOOLBAR */}
              <div className="mt-7 pt-5 border-t border-white/[0.07] flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Icon
                    name="search"
                    className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search items by name or description…"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-white/[0.08] bg-black/20 text-[var(--text)] placeholder-[var(--muted)] text-sm outline-none focus:border-[var(--copper)]/60 focus:bg-black/25 transition-all"
                    style={{ fontFamily: "var(--font-sans)" }}
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      selectMode ? clearSelection() : setSelectMode(true)
                    }
                    className={`px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                      selectMode
                        ? "border-[var(--copper)] text-[var(--text)] bg-[var(--copper-soft)]"
                        : "border-white/[0.08] text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/[0.04]"
                    }`}
                  >
                    {selectMode ? "Cancel selection" : "Select items"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    className="lg:hidden px-4 py-3 rounded-xl text-sm font-medium border border-white/[0.08] text-[var(--muted)] hover:text-[var(--text)] bg-white/[0.03]"
                  >
                    Manage
                  </button>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* SECTION HEADER */}
        <Reveal
          delay={90}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mt-8 mb-4 px-1"
        >
          <div>
            <p
              className="text-[9px] uppercase tracking-[0.22em] text-[var(--muted)]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Menu structure
            </p>
            <h2
              className="text-xl sm:text-2xl text-[var(--text)] mt-1"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Categories & items
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="text-[10px] text-[var(--muted)] px-3 py-1.5 rounded-full border border-white/[0.07] bg-black/15"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {isSearching
                ? `${visibleCategoryCount} matching categor${
                    visibleCategoryCount === 1 ? "y" : "ies"
                  }`
                : `${stats.categories} categor${
                    stats.categories === 1 ? "y" : "ies"
                  }`}
            </span>

            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-[10px] text-[var(--muted)] px-3 py-1.5 rounded-full border border-white/[0.07] bg-black/15"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background:
                    savingCount > 0
                      ? "var(--gold)"
                      : lastSavedAt
                        ? "var(--success)"
                        : "var(--line)",
                }}
              />
              {saveStatusLabel}
            </span>
          </div>
        </Reveal>

        {isSearching && visibleCategoryCount === 0 && (
          <motion.p
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[var(--muted)] text-center py-10"
          >
            No items match &quot;{searchQuery}&quot;.
          </motion.p>
        )}

        {/* Drag & Drop Context */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleCategoryDragEnd}
        >
          <SortableContext
            items={categories.map((c) => c.id)}
            strategy={verticalListSortingStrategy}
          >
            <Reveal delay={140} className="space-y-5">
              {categories.length === 0 ? (
                <div className="text-center py-14 bg-[var(--surface)]/50 backdrop-blur-sm rounded-2xl border border-dashed border-[var(--line)]">
                  <Icon
                    name="layers"
                    className="w-6 h-6 mb-3 mx-auto text-[var(--copper)]"
                  />
                  <p className="text-[var(--muted)]">
                    No categories yet — add your first one from the sidebar.
                  </p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {categories.map((category, categoryIndex) => {
                    const accent = accentFor(categoryIndex);
                    const cover =
                      (category.menu_items || []).find((i: any) => i.image_url)
                        ?.image_url || null;
                    return (
                      <RowReveal key={category.id} reduced={reduced}>
                        <SortableCategory
                          category={category}
                          index={categoryIndex}
                          hidden={!categoryHasMatch(category)}
                          itemCount={(category.menu_items || []).length}
                          coverImage={cover}
                          onDelete={() => deleteCategory(category.id)}
                        >
                          {/* Items */}
                          <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={(event) =>
                              handleItemDragEnd(event, category.id)
                            }
                          >
                            <SortableContext
                              items={
                                category.menu_items?.map((i: any) => i.id) || []
                              }
                              strategy={verticalListSortingStrategy}
                            >
                              <div className="space-y-2 pl-2">
                                <AnimatePresence initial={false}>
                                  {category.menu_items?.map((item: any) => (
                                    <RowReveal key={item.id} reduced={reduced}>
                                      <SortableItem
                                        item={item}
                                        hidden={!itemMatches(item)}
                                        selectMode={selectMode}
                                        selected={!!selectedItems[item.id]}
                                        accent={accent}
                                        onToggleSelect={() =>
                                          toggleItemSelected(
                                            item.id,
                                            category.id,
                                          )
                                        }
                                        onToggleAvailability={() =>
                                          toggleItemAvailability(
                                            category.id,
                                            item,
                                          )
                                        }
                                        onDuplicate={() =>
                                          duplicateItem(category, item)
                                        }
                                        onDelete={() =>
                                          confirmDeleteItem(
                                            category.id,
                                            item.id,
                                          )
                                        }
                                      >
                                        <ImageUpload
                                          itemId={item.id}
                                          currentImageUrl={item.image_url}
                                          onImageUpdate={(url: string) => {
                                            const updatedCategories =
                                              categories.map((cat) => {
                                                if (cat.id === category.id) {
                                                  return {
                                                    ...cat,
                                                    menu_items:
                                                      cat.menu_items.map(
                                                        (i: any) =>
                                                          i.id === item.id
                                                            ? {
                                                                ...i,
                                                                image_url: url,
                                                              }
                                                            : i,
                                                      ),
                                                  };
                                                }
                                                return cat;
                                              });
                                            setCategories(updatedCategories);
                                          }}
                                          onImageRemove={() => {
                                            const updatedCategories =
                                              categories.map((cat) => {
                                                if (cat.id === category.id) {
                                                  return {
                                                    ...cat,
                                                    menu_items:
                                                      cat.menu_items.map(
                                                        (i: any) =>
                                                          i.id === item.id
                                                            ? {
                                                                ...i,
                                                                image_url: null,
                                                              }
                                                            : i,
                                                      ),
                                                  };
                                                }
                                                return cat;
                                              });
                                            setCategories(updatedCategories);
                                          }}
                                        />
                                      </SortableItem>
                                    </RowReveal>
                                  ))}
                                </AnimatePresence>
                              </div>
                            </SortableContext>
                          </DndContext>

                          {/* Add Item Form */}
                          <div
                            className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-3 pl-2"
                            onKeyDown={(e) => {
                              if (
                                (e.ctrlKey || e.metaKey) &&
                                e.key === "Enter"
                              ) {
                                e.preventDefault();
                                if (selectedCategory === category.id) addItem();
                              }
                            }}
                          >
                            <input
                              type="text"
                              placeholder="Item name"
                              className="rounded-lg border border-[var(--line)]/50 bg-[var(--ink)]/50 backdrop-blur-sm px-3 py-1.5 text-sm text-[var(--text)] placeholder-[var(--muted)] outline-none focus:border-[var(--copper)] transition-colors"
                              style={{ fontFamily: "var(--font-sans)" }}
                              value={
                                selectedCategory === category.id
                                  ? newItem.name
                                  : ""
                              }
                              onChange={(e) => {
                                setSelectedCategory(category.id);
                                setNewItem({
                                  ...newItem,
                                  name: e.target.value,
                                });
                              }}
                            />
                            <input
                              type="text"
                              placeholder="Description (optional)"
                              className="rounded-lg border border-[var(--line)]/50 bg-[var(--ink)]/50 backdrop-blur-sm px-3 py-1.5 text-sm text-[var(--text)] placeholder-[var(--muted)] outline-none focus:border-[var(--copper)] transition-colors"
                              style={{ fontFamily: "var(--font-sans)" }}
                              value={
                                selectedCategory === category.id
                                  ? newItem.description
                                  : ""
                              }
                              onChange={(e) => {
                                setSelectedCategory(category.id);
                                setNewItem({
                                  ...newItem,
                                  description: e.target.value,
                                });
                              }}
                            />
                            <input
                              type="number"
                              placeholder="Price (DT)"
                              className="rounded-lg border border-[var(--line)]/50 bg-[var(--ink)]/50 backdrop-blur-sm px-3 py-1.5 text-sm text-[var(--text)] placeholder-[var(--muted)] outline-none focus:border-[var(--copper)] transition-colors"
                              style={{ fontFamily: "var(--font-sans)" }}
                              value={
                                selectedCategory === category.id
                                  ? newItem.price
                                  : ""
                              }
                              onChange={(e) => {
                                setSelectedCategory(category.id);
                                setNewItem({
                                  ...newItem,
                                  price: e.target.value,
                                });
                              }}
                            />
                            <button
                              onClick={() => {
                                if (selectedCategory === category.id) {
                                  addItem();
                                } else {
                                  setSelectedCategory(category.id);
                                }
                              }}
                              className="w-full flex items-center justify-center gap-1.5 bg-[var(--success)] hover:opacity-90 text-[var(--ink)] font-medium px-4 py-1.5 rounded-lg text-sm transition-all hover:scale-[1.01] active:scale-[0.98]"
                            >
                              <Icon name="plus" className="w-3.5 h-3.5" /> Add
                              item
                            </button>
                          </div>
                          <p
                            className="text-[10px] text-[var(--muted)] mt-1.5 pl-2"
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            Tip: Ctrl+Enter (⌘+Enter) saves the item.
                          </p>
                        </SortableCategory>
                      </RowReveal>
                    );
                  })}
                </AnimatePresence>
              )}
            </Reveal>
          </SortableContext>
        </DndContext>

        <div className="h-16" />
      </main>

      {/* ===== BULK SELECTION BAR ===== */}
      <AnimatePresence>
        {selectMode && Object.keys(selectedItems).length > 0 && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: 30 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 left-0 right-0 z-40 flex justify-center px-4 pb-4"
          >
            <div className="flex items-center gap-3 bg-[var(--surface-raised)]/90 backdrop-blur-xl border border-[var(--line)] rounded-xl px-4 py-3 shadow-2xl">
              <span
                className="text-sm text-[var(--text)]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {Object.keys(selectedItems).length} selected
              </span>
              <button
                type="button"
                onClick={clearSelection}
                className="text-sm text-[var(--muted)] hover:text-[var(--text)] px-3 py-1.5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={bulkDeleteSelected}
                className="flex items-center gap-1.5 bg-[var(--error)] hover:opacity-90 text-white px-5 py-1.5 rounded-lg text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Icon name="trash" className="w-3.5 h-3.5" /> Delete selected
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== KEYFRAMES ===== */}
      <style jsx global>{`
        @keyframes breathe {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.06;
          }
          50% {
            transform: scale(1.15);
            opacity: 0.12;
          }
        }
        .custom-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: var(--line);
          border-radius: 999px;
        }
        .custom-scroll::-webkit-scrollbar-thumb:hover {
          background: var(--muted);
        }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
      `}</style>
    </div>
  );
}
