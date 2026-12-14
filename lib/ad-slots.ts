/**
 * Ad inventory slots for website + app.
 * Keep in sync with server/src/shared/ad-slots.ts
 */
export const AD_SLOTS = [
  {
    key: "home.top",
    label: "Home — Top",
    page: "Home",
    surface: "website",
    aspect: "21/9",
    recommendedSize: "1200 × 514",
    description: "Wide strip near the top of the home page",
  },
  {
    key: "home.mid",
    label: "Home — Mid",
    page: "Home",
    surface: "website",
    aspect: "16/9",
    recommendedSize: "1200 × 675",
    description: "Mid-page promo between sections",
  },
  {
    key: "home.bottom",
    label: "Home — Bottom",
    page: "Home",
    surface: "website",
    aspect: "16/9",
    recommendedSize: "1200 × 675",
    description: "Lower home page banner before footer CTAs",
  },
  {
    key: "materials.top",
    label: "Materials list — Top",
    page: "Materials",
    surface: "website",
    aspect: "21/9",
    recommendedSize: "1200 × 514",
    description: "Banner above or below materials filters",
  },
  {
    key: "material_detail.below_contributor",
    label: "Material detail — Below contributor",
    page: "Material detail",
    surface: "website",
    aspect: "5/4",
    recommendedSize: "750 × 600",
    description: "Slightly wide sidebar creative under the teacher/contributor card",
  },
  {
    key: "material_detail.bottom",
    label: "Material detail — Bottom",
    page: "Material detail",
    surface: "website",
    aspect: "16/9",
    recommendedSize: "1200 × 675",
    description: "Full-width banner below the main content grid",
  },
  {
    key: "app.home",
    label: "App — Home",
    page: "App home",
    surface: "app",
    aspect: "16/9",
    recommendedSize: "1080 × 608",
    description: "In-app home feed banner",
  },
  {
    key: "app.material_detail",
    label: "App — Material detail",
    page: "App material detail",
    surface: "app",
    aspect: "5/4",
    recommendedSize: "750 × 600",
    description: "In-app material detail promo",
  },
] as const;

export type AdSlotKey = (typeof AD_SLOTS)[number]["key"];

export const AD_SLOT_KEYS = AD_SLOTS.map((slot) => slot.key) as AdSlotKey[];

export const LEGACY_AD_PLACEMENT_MAP: Record<string, AdSlotKey> = {
  material_detail: "material_detail.below_contributor",
  materials_list: "materials.top",
  home: "home.top",
  app_home: "app.home",
  app_material_detail: "app.material_detail",
};

export function getAdSlot(key: string) {
  return AD_SLOTS.find((slot) => slot.key === key) || null;
}

export function slotQueryValues(slot: string): string[] {
  const normalized = LEGACY_AD_PLACEMENT_MAP[slot] || slot;
  const legacy = Object.entries(LEGACY_AD_PLACEMENT_MAP)
    .filter(([, value]) => value === normalized)
    .map(([key]) => key);
  return Array.from(new Set([normalized, ...legacy]));
}
