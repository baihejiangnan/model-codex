import type { CompoundUnit } from '../types/periodic';

const SUBSCRIPTS: Record<string, string> = {
  '2': '₂',
  '3': '₃',
  '4': '₄',
};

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
