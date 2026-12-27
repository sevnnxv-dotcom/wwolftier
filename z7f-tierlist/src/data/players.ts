import swordIcon from "@assets/sword_1793944578229.webp";
import axeIcon from "@assets/axe_1793944578230.webp";
import uhcIcon from "@assets/uhc_1793944578227.webp";
import maceIcon from "@assets/mace_1793944578228.webp";
import vanillaIcon from "@assets/crystal_1793944585241.webp";
import diaSmpIcon from "@assets/diamondsmp_1793944578223.webp";
import spearMaceIcon from "@assets/spearmace_1793944592481.png";

export const ALL_TIERS = ["sword", "axe", "mace", "uhc", "crystal", "dsmp", "spearmace"] as const;
export type Kit = typeof ALL_TIERS[number];

export const tierIcons: Record<Kit, string> = {
  sword: swordIcon,
  axe: axeIcon,
  mace: maceIcon,
  uhc: uhcIcon,
  crystal: vanillaIcon,
  dsmp: diaSmpIcon,
  spearmace: spearMaceIcon,
};

export const TIER_LABELS: Record<Kit, string> = {
  sword: "Sword",
  axe: "Axe",
  mace: "Mace",
  uhc: "Uhc",
  crystal: "Vanilla",
  dsmp: "DiaSmp",
  spearmace: "Spear Mace",
};

export const TIER_POINTS: Record<string, number> = {
  LT5: 5,
  HT5: 10,
  LT4: 15,
  HT4: 20,
  PHT4: 20,
  LT3: 25,
  PLT3: 25,
  HT3: 30,
  LT2: 40,
  HT2: 50,
  LT1: 65,
  HT1: 80,
};

export function formatTierLabel(tier: string): string {
  if (tier === "PHT4") return "Peak HT4";
  if (tier === "PLT3") return "Peak LT3";
  return tier;
}

export type Player = {
  name: string;
  skinName?: string | null;
  power: number;
  region: string;
  tiers: Partial<Record<Kit, string | null>>;
};

export function getPlayerPoints(player: Player): number {
  return ALL_TIERS.reduce((total, kit) => {
    return total + (TIER_POINTS[player.tiers[kit] ?? ""] ?? 0);
  }, 0);
}

export const players: Player[] = [
  {
    name: "NotRealM00N",
    power: 100,
    region: "Europa",
    tiers: {},
  },
  {
    name: "V1yrx",
    skinName: "spotful",
    power: 50,
    region: "Europa",
    tiers: {},
  },
  {
    name: "itsOrian_",
    skinName: "kamifps",
    power: 55,
    region: "Europa",
    tiers: {},
  },
  {
    name: "Itz_FELIX230",
    skinName: "bbbilalll",
    power: 40,
    region: "Europa",
    tiers: {},
  },
  {
    name: "itz2jo",
    skinName: "2jo",
    power: 45,
    region: "Europa",
    tiers: {},
  },
  {
    name: "ZodexExE",
    power: 70,
    region: "Europa",
    tiers: {},
  },
  {
    name: "LightCoree",
    skinName: "Rged13",
    power: 45,
    region: "Europa",
    tiers: {},
  },
  {
    name: "_xMoonLight",
    power: 35,
    region: "Europa",
    tiers: {},
  },
  {
    name: "ItzRealWo1v",
    power: 60,
    region: "Europa",
    tiers: {},
  },
];

export function getSkinUrl(player: Player): string {
  return `https://render.crafty.gg/3d/bust/${encodeURIComponent(player.skinName || player.name)}?width=256&height=256`;
}

export function getTierColor(tier: string): string {
  if (tier === "Unranked") return "#4B5563";
  if (tier.startsWith("HT1")) return "#FFD700";
  if (tier.startsWith("HT2")) return "#E8B923";
  if (tier.startsWith("HT3")) return "#D4A017";
  if (tier === "PHT4") return "#FBBF24";
  if (tier.startsWith("HT4")) return "#F97316";
  if (tier.startsWith("HT5")) return "#EA580C";
  if (tier.startsWith("LT1")) return "#A855F7";
  if (tier.startsWith("LT2")) return "#8B5CF6";
  if (tier === "PLT3") return "#C4B5FD";
  if (tier.startsWith("LT3")) return "#6D6AFA";
  if (tier.startsWith("LT4")) return "#4F86D9";
  if (tier.startsWith("LT5")) return "#3B82F6";
  return "#6B7280";
}
