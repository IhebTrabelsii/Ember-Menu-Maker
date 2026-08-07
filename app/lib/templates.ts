// app/lib/templates.ts

export type TemplateConfig = {
  id: string;
  label: string;
  background?: string;
  implemented: boolean;
  category?: string;
  tagline?: string;
  description?: string;
  accentColor?: string;
  textColor?: string;
  mutedColor?: string;
  sampleItems?: Array<{
    name: string;
    price: string;
    description: string;
  }>;
};

export const TEMPLATE_REGISTRY: Record<string, TemplateConfig> = {
  // ============================================================
  // FULLY IMPLEMENTED TEMPLATES
  // ============================================================
  "royalgold": {
    id: "royalgold",
    label: "Royal Gold",
    background: "/templates/royal.jpg",
    implemented: true,
    category: "Luxury",
    tagline: "Navy & gold · Heritage elegance",
    description:
      "Opulent fine dining with ornate flourishes, deep navy velvet, and aged gold accents.",
    accentColor: "#D4AF37",
    textColor: "#F3E9D2",
    mutedColor: "#D8CBAE",
    sampleItems: [
      { name: "Duck Confit", price: "32", description: "Crispy skin, orange gastrique, thyme" },
      { name: "Chateaubriand", price: "58", description: "For two, béarnaise, roasted marrow" },
      { name: "Tarte Tatin", price: "14", description: "Caramelized apple, vanilla ice cream" },
    ],
  },
  "mahogany": {
    id: "mahogany",
    label: "Mahogany",
    background: "/templates/mahogany.png",
    implemented: true,
    category: "Modern Classic",
    tagline: "Warm mahogany · Dark elegance",
    description:
      "Rich, inviting, and contemporary – a modern classic for upscale casual dining.",
    accentColor: "#B8874A",
    textColor: "#F0E6D3",
    mutedColor: "#B0A090",
    sampleItems: [
      { name: "Seared Scallops", price: "28", description: "Brown butter, caper & lemon" },
      { name: "Braised Short Rib", price: "42", description: "Polenta, gremolata, red wine jus" },
    ],
  },
  "harvest-stone": {
    id: "harvest-stone",
    label: "Harvest & Stone",
    background: "/templates/harvest-stone.jpg",
    implemented: true,
    category: "Editorial",
    tagline: "Editorial Nordic-bakery",
    description:
      "A textured, concrete-and-dried-fruit aesthetic — right-aligned, editorial, and deeply seasonal. Built for bakeries, farm-to-table, and artisan concepts.",
    accentColor: "#BD5E2C",
    textColor: "#3A352E",
    mutedColor: "#8A7A6A",
    sampleItems: [
      { name: "Rye Sourdough", price: "12", description: "Cultured butter, sea salt flakes" },
      { name: "Roasted Cauliflower", price: "18", description: "Tahini, pomegranate, mint" },
      { name: "Apple Galette", price: "14", description: "Honey & thyme caramel" },
    ],
  },
  "osteria-rosso": {
    id: "osteria-rosso",
    label: "Osteria Rosso",
    background: "/templates/osteria-rosso.png",
    implemented: true,
    category: "Trattoria",
    tagline: "Trattoria-ticket style",
    description:
      "Warm red gingham and weathered oak – a stitched, trattoria-ticket menu. Perfect for Italian, rustic, and family-style restaurants.",
    accentColor: "#A52422",
    textColor: "#F6ECDA",
    mutedColor: "#C4B8A6",
    sampleItems: [
      { name: "Tagliatelle al Ragu", price: "24", description: "Slow-cooked beef & pork, parmesan" },
      { name: "Bistecca alla Griglia", price: "38", description: "Florentine-style T-bone, rosemary" },
      { name: "Tiramisu", price: "12", description: "Espresso-soaked ladyfingers, mascarpone" },
    ],
  },
  "noir-atelier": {
    id: "noir-atelier",
    label: "Noir Atelier",
    background: "/templates/noir-atelier.jpg",
    implemented: true,
    category: "Editorial",
    tagline: "Dark copper · Culinary atelier",
    description:
      "A moody, editorial aesthetic with copper accents and deep charcoal textures. Built for fine dining, tasting menus, and experiential concepts.",
    accentColor: "#B9824A",
    textColor: "#F2E8D6",
    mutedColor: "#958979",
    sampleItems: [
      { name: "Copper-glazed Salmon", price: "34", description: "Citrus beurre blanc, dill oil" },
      { name: "Wagyu Tartare", price: "28", description: "Smoked egg yolk, crispy shallots" },
      { name: "Dark Chocolate Fondant", price: "16", description: "Salted caramel, vanilla bean ice cream" },
    ],
  },
  "modern-bistro": {
    id: "modern-bistro",
    label: "Modern Bistro",
    // No background image — uses default fallback
    implemented: true,
    category: "Modern",
    tagline: "Warm cream · Contemporary bistro",
    description:
      "A clean, inviting aesthetic with warm cream tones and gold accents. Perfect for modern bistros, cafes, and everyday dining.",
    accentColor: "#B9965A",
    textColor: "#181511",
    mutedColor: "#716758",
    sampleItems: [
      { name: "Steak Frites", price: "26", description: "Hanger steak, herb butter, crispy fries" },
      { name: "Moules Marinières", price: "22", description: "White wine, garlic, parsley, cream" },
      { name: "Crème Brûlée", price: "10", description: "Vanilla bean, caramelized sugar" },
    ],
  },
  "ornate-royal": {
    id: "ornate-royal",
    label: "Ornate Royal",
    background: "/templates/templateBG.jpg",
    implemented: true,
    category: "Royal",
    tagline: "Navy & gold · Royal elegance",
    description:
      "A regal, print‑friendly design with ornate gold frames, medallions, and fine dining typography. Perfect for high-end establishments and special occasions.",
    accentColor: "#E8C65A",
    textColor: "#F8F1DC",
    mutedColor: "#C9C6BA",
    sampleItems: [
      { name: "Crown Jewel", price: "28", description: "Lobster medallions, saffron beurre blanc" },
      { name: "Gold Leaf", price: "34", description: "Beef tenderloin, truffle pomme purée" },
      { name: "Royal Sorbet", price: "12", description: "Champagne & white peach granita" },
    ],
  },
"lumiere": {
  id: "lumiere",
  label: "Lumière",
  background: "/templates/lumiere.jpg",
  implemented: true,
  category: "Fine Dining",
  tagline: "A Taste of Elegance",
  description:
    "A clean, high-contrast cream-and-serif fine-dining menu with a signature radiating spark motif.",
  accentColor: "#A8502F",
  textColor: "#241C16",
  mutedColor: "#7C8464",
  sampleItems: [
    { name: "Seared Scallops", price: "22", description: "Cauliflower purée, brown butter, capers" },
    { name: "Herb-Crusted Lamb Rack", price: "38", description: "Garlic purée, glazed baby carrots" },
    { name: "Chocolate Fondant", price: "14", description: "Hazelnut praline, vanilla bean ice cream" },
  ],
},

  // ============================================================
  // COMING SOON — IMPLEMENTED: false (automatically hidden)
  // ============================================================
  "modern": { id: "modern", label: "Modern", implemented: false },
  "vintage": { id: "vintage", label: "Vintage", implemented: false },
  "minimalist": { id: "minimalist", label: "Minimalist", implemented: false },
  "neon": { id: "neon", label: "Neon", implemented: false },
  "artdeco": { id: "artdeco", label: "Art Deco", implemented: false },
  "rustic": { id: "rustic", label: "Rustic Farmhouse", implemented: false },
  "darkluxe": { id: "darkluxe", label: "Dark Luxe", implemented: false },
  "tropical": { id: "tropical", label: "Tropical", implemented: false },
  "nordic": { id: "nordic", label: "Nordic Minimal", implemented: false },
  "cyberpunk": { id: "cyberpunk", label: "Cyberpunk", implemented: false },
};

// ============================================================
// HELPERS
// ============================================================

export function getImplementedTemplates() {
  return Object.entries(TEMPLATE_REGISTRY)
    .filter(([_, config]) => config.implemented === true)
    .map(([_, config]) => config);  // ← Just return config
}

export function getTemplateConfig(id: string): TemplateConfig | undefined {
  return TEMPLATE_REGISTRY[id];
}

export function resolveTemplate(id?: string | null): TemplateConfig {
  if (!id) return TEMPLATE_REGISTRY["royalgold"];
  return TEMPLATE_REGISTRY[id] ?? TEMPLATE_REGISTRY["royalgold"];
}

export function getTemplateColors(id: string): string {
  const colorMap: Record<string, string> = {
    royalgold: "#D4AF37",
    mahogany: "#B8874A",
    "harvest-stone": "#BD5E2C",
    "osteria-rosso": "#A52422",
    "noir-atelier": "#B9824A",
    "modern-bistro": "#B9965A",
    "ornate-royal": "#E8C65A",
    "lumiere": "#A8502F", 
  };
  return colorMap[id] || "#888888";
}