import type { CompoundUnit, PresetCompound } from '../types/periodic';

const SUBSCRIPTS: Record<string, string> = {
  '2': '₂',
  '3': '₃',
  '4': '₄',
};

export interface CompoundStats {
  intelligence: number;
  speed: number;
  agentic: number;
  blendedCostPerM: number;
}

export function buildCompoundFormula(units: CompoundUnit[]): string {
  if (units.length === 0) return '—';
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const u of units) {
    if (!counts.has(u.symbol)) order.push(u.symbol);
    counts.set(u.symbol, (counts.get(u.symbol) ?? 0) + 1);
  }
  const allSingleOrChemical = order.every((s) => ['H', 'C', 'Ne', 'Ar'].includes(s));
  return order
    .map((sym) => {
      const c = counts.get(sym) ?? 1;
      const sub = c > 1 ? SUBSCRIPTS[String(c)] ?? String(c) : '';
      return `${sym}${sub}`;
    })
    .join(allSingleOrChemical ? '' : '·');
}

/** 按无序单元多重集匹配预设配方 */
export function matchCompoundPreset(
  unitIds: string[],
  presets: PresetCompound[],
): PresetCompound | null {
  if (unitIds.length === 0) return null;
  const sorted = [...unitIds].sort().join(',');
  return presets.find((p) => [...p.unitIds].sort().join(',') === sorted) ?? null;
}

/** 若命中预设则优先使用其规范分子式（避免 H+Ne 显示 HNe 而预设为 NeH） */
export function resolveCompoundFormula(
  units: CompoundUnit[],
  matchedPreset: PresetCompound | null,
): string {
  return matchedPreset ? matchedPreset.formula : buildCompoundFormula(units);
}

/**
 * 统一的双端分子合成指标估算：
 * - 综合成本按 75% 输入 + 25% 输出，并在已装填单元间等权平均。
 */
export function computeCompoundStats(units: CompoundUnit[]): CompoundStats {
  if (units.length === 0) {
    return { intelligence: 0, speed: 0, agentic: 0, blendedCostPerM: 0 };
  }
  const maxInt = Math.max(...units.map((u) => u.metrics.intelligence));
  const avgInt = units.reduce((a, u) => a + u.metrics.intelligence, 0) / units.length;
  const maxSpd = Math.max(...units.map((u) => u.metrics.speed));
  const avgSpd = units.reduce((a, u) => a + u.metrics.speed, 0) / units.length;
  const maxAg = Math.max(...units.map((u) => u.metrics.agentic));
  const avgAg = units.reduce((a, u) => a + u.metrics.agentic, 0) / units.length;

  const avgBlendedPerM =
    units.reduce((acc, u) => acc + (u.inputPricePerM * 0.75 + u.outputPricePerM * 0.25), 0) /
    units.length;

  return {
    intelligence: Math.round(maxInt * 0.65 + avgInt * 0.35),
    speed: Math.round(maxSpd * 0.6 + avgSpd * 0.4),
    agentic: Math.round(maxAg * 0.6 + avgAg * 0.4),
    blendedCostPerM: avgBlendedPerM,
  };
}
