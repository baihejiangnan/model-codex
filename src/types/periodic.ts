export type ElementCategory =
  | 'nonmetal'
  | 'noble-gas'
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'metalloid'
  | 'halogen'
  | 'post-transition'
  | 'transition-metal'
  | 'lanthanide'
  | 'actinide';

export type ElementPhase = 'gas' | 'liquid' | 'solid';

export interface ChemicalElement {
  number: number; // 1..118
  symbol: string;
  name: string;
  zhName: string;
  mass: string;
  /** Visual grid row: 1..7 for main table, 8 for Lanthanides (57..71), 9 for Actinides (89..103) */
  row: number;
  /** Visual grid column: 1..18 */
  col: number;
  category: ElementCategory;
  phase: ElementPhase;
  /** Real electron count per shell, e.g. [2, 8, 8] for Argon */
  shells: number[];
  /** Standard electron configuration shorthand, e.g. "[Ne] 3s² 3p⁶" */
  config: string;
  /** Concise physical / chemical note in Chinese */
  chemNote: string;
}

export type ThinkingLevel = 'low' | 'medium' | 'high' | 'xhigh';

export interface ThinkingTelemetry {
  level: ThinkingLevel;
  label: string;
  intelligenceIndex: number; // Artificial Analysis Intelligence Index
  latencyLabel: string;
  relativeCost: string;
  resonanceRpm: number;
  summary: string;
}

export type CardRarity = 'APEX' | 'PRO' | 'AGENT' | 'SPEED' | 'SPEC';

export interface GeminiModelSpec {
  elementNumber: number; // 1 (H), 6 (C), 10 (Ne), 18 (Ar)
  modelName: string;
  codename: string;
  status: 'released';
  releaseDate: string;
  tierLabel: string;
  rarity: CardRarity;
  verticalSeal: string; // e.g. "水素 · 极速"
  tagline: string;
  spectralHex: string;
  spectralBg: string;
  spectralName: string;
  spectralWavelength: string;
  contextWindow: string;
  maxOutput: string;
  inputPricePerM: number;
  outputPricePerM: number;
  cachedDiscount: string;
  metrics: {
    intelligence: number;
    speed: number;
    value: number;
    agentic: number;
  };
  benchmarks: {
    label: string;
    value: string;
    note?: string;
  }[];
  chemistryMetaphor: string;
  idealFor: string[];
  thinkingLevels: ThinkingTelemetry[];
  compoundRole: string;
}

export interface SpeculativeSlot {
  elementNumber: number;
  hypothesisTitle: string;
  archetype: string;
  probability: '高热猜测' | '社区推演' | '远期彩蛋';
  rationale: string;
  predictedRole: string;
}

export type HeatmapLens = 'default' | 'intelligence' | 'speed' | 'value' | 'mass';
export type ViewMode = 'gemini' | 'cards' | 'leaderboard' | 'atlas' | 'pricing';

export type SubscriptionTierGrade = 'S' | 'A' | 'B' | 'C';
export type SubscriptionBudgetBucket = 'budget' | 'mainstream' | 'heavy';
export type SubscriptionRegion = 'global' | 'cn';

export interface SubscriptionPlan {
  id: string;
  name: string;
  provider: string;
  region: SubscriptionRegion;
  budgetBucket: SubscriptionBudgetBucket;
  grade: SubscriptionTierGrade;
  verdictBadge: string;
  accentHex: string;
  /** Primary display price (e.g. "$19.99/月" or "¥40/月") */
  priceLabel: string;
  /** Normalized monthly RMB equivalent for apples-to-apples sorting */
  monthlyRmbApprox: number;
  /** Annual or first-month promo note */
  promoNote?: string;
  /** Overall cost-performance score (0-100) derived from quota, model tier & API leverage */
  valueScore: number;
  /** Estimated API leverage multiplier for sorting (e.g. 35 means ~35x vs list API) */
  leverageNumeric: number;
  /** Human-readable leverage summary */
  leverageLabel: string;
  /** Flagship / key models included */
  includedModels: string[];
  /** Concise quota & rate-limit headline */
  quotaHeadline: string;
  /** Detailed quota & reset window breakdown */
  quotaDetail: string;
  /** Bundled perks (cloud storage, video credits, IDE, etc.) */
  extras?: string;
  /** Why it's worth buying */
  pros: string;
  /** Honest caveats, caps, or recent shrinkages */
  caveat: string;
  /** Best fit audience tags */
  bestFor: string[];
  /** Scenario filters */
  scenarios: ('coding' | 'daily' | 'cn-direct' | 'caution')[];
  /** Three visual micro-scores (0-100) */
  scores: {
    quota: number;
    modelPower: number;
    leverage: number;
  };
  /** Verification snapshot date */
  verifiedDate: string;
}

export interface ModelRankings {
  /** Deduplicated model rank on Artificial Analysis Intelligence Index v5.0.1 (2026-11-23) */
  aaRank?: number;
  aaScore?: number;
  aaTier?: string;
  aaNote?: string;
  /** Design / Frontend leaderboard rank (primary: LMArena WebDev Arena; fallback: Design Arena) */
  designRank?: number;
  designScore?: number;
  designBoard?: 'WebDev' | 'DA网页' | 'DA代理';
  designNote?: string;
}

export type AtlasArchetype =
  | 'fast-edge'
  | 'daily-driver'
  | 'coding-agent'
  | 'balanced-pro'
  | 'deep-frontier'
  | 'specialist';

export interface AtlasModel {
  id: string;
  symbol: string;
  atomicTag: string;
  name: string;
  lab: string;
  labId: string;
  archetype: AtlasArchetype;
  rarity: CardRarity;
  verticalSeal: string;
  aaIndex?: number; // Artificial Analysis Intelligence Index when publicly benchmarked
  releaseWindow: string;
  accentHex: string;
  openWeight: boolean;
  contextWindow: string;
  inputPricePerM: number | null;
  outputPricePerM: number | null;
  tagline: string;
  strengths: string[];
  metrics: {
    intelligence: number;
    speed: number;
    value: number;
    agentic: number;
  };
  linkedElementNumber?: number;
  compoundRole: string;
}

export interface CompoundUnit {
  id: string;
  symbol: string;
  name: string;
  lab: string;
  accentHex: string;
  inputPricePerM: number;
  outputPricePerM: number;
  metrics: {
    intelligence: number;
    speed: number;
    value: number;
    agentic: number;
  };
  compoundRole: string;
}

export interface PresetCompound {
  id: string;
  formula: string;
  title: string;
  subtitle: string;
  unitIds: string[];
  architectureNote: string;
  verifiedGain?: string;
}
