import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CaretDown, CaretUp, Flask, Plus, Trash, X } from '@phosphor-icons/react';
import {
  ALL_COMPOUND_UNITS,
  COMPOUND_UNIT_BY_ID,
  PRESET_COMPOUNDS,
} from '../data/ecosystemModels';
import type { CompoundUnit } from '../types/periodic';

interface CompoundBenchProps {
  unitIds: string[];
  expanded: boolean;
  onToggleExpanded: () => void;
  onAddUnit: (id: string) => void;
  onRemoveAt: (index: number) => void;
  onClear: () => void;
  onApplyPreset: (unitIds: string[]) => void;
}

const SUBSCRIPTS: Record<string, string> = {
  '2': '₂',
  '3': '₃',
  '4': '₄',
};

function buildFormula(units: CompoundUnit[]): string {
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

export function CompoundBench({
  unitIds,
  expanded,
  onToggleExpanded,
  onAddUnit,
  onRemoveAt,
  onClear,
  onApplyPreset,
}: CompoundBenchProps) {
  const units = useMemo(
    () => unitIds.map((id) => COMPOUND_UNIT_BY_ID[id]).filter(Boolean),
    [unitIds],
  );

  const formula = useMemo(() => buildFormula(units), [units]);

  const matchedPreset = useMemo(() => {
    const sorted = [...unitIds].sort().join(',');
    return PRESET_COMPOUNDS.find((p) => [...p.unitIds].sort().join(',') === sorted) ?? null;
  }, [unitIds]);

  const stats = useMemo(() => {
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
  }, [units]);

  const quickAddPool = useMemo(
    () =>
      ALL_COMPOUND_UNITS.filter((u) =>
        ['gemini-c', 'gemini-ne', 'gemini-h', 'gemini-ar', 'claude-op', 'ds-flash', 'gpt-sl'].includes(
          u.id,
        ),
      ),
    [],
  );

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 pointer-events-none">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 pointer-events-auto">
        <div className="rounded-t-[10px] glass-dock overflow-hidden">
          {/* Compact 44px Docked Telemetry Strip */}
          <div className="h-11 px-3 sm:px-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onToggleExpanded}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
              aria-expanded={expanded}
            >
              <span className="w-6 h-6 rounded-[5px] bg-gradient-to-br from-[#1D7BFF] to-[#1356C8] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Flask size={13} weight="bold" />
              </span>
              <span className="font-display text-[13px] font-bold text-[#132238] whitespace-nowrap">
                分子合成台
              </span>
              <span className="font-mono-tech text-[12px] font-bold px-2 py-0.5 rounded-[5px] bg-[#FFF1F2] border border-[#FECDD3] text-[#E0282E]">
                {formula}
              </span>
              <span className="hidden md:inline text-[11.5px] text-[#466080] truncate">
                {matchedPreset
                  ? `${matchedPreset.title} · ${matchedPreset.verifiedGain ?? matchedPreset.subtitle}`
                  : units.length > 0
                    ? `已装填 ${units.length}/4 个模型单元 · 均摊 $${stats.blendedCostPerM.toFixed(2)}/M`
                    : '点击任意模型右上角 + 或选择预设，合成多 Agent 协同配方'}
              </span>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="hidden lg:flex items-center gap-1 mr-1">
                {PRESET_COMPOUNDS.slice(0, 3).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onApplyPreset(preset.unitIds);
                      if (!expanded) onToggleExpanded();
                    }}
                    className={`px-2 py-1 rounded-[5px] font-mono-tech text-[11px] font-semibold border transition-all cursor-pointer ${
                      matchedPreset?.id === preset.id
                        ? 'bg-[#1D7BFF] text-white border-[#1D7BFF] shadow-xs'
                        : 'bg-white/85 text-[#132238] border-white hover:border-[#1D7BFF]/60'
                    }`}
                  >
                    {preset.formula}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleExpanded}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] border border-white bg-white/90 hover:border-[#1D7BFF] text-[11.5px] font-semibold text-[#132238] cursor-pointer shadow-2xs"
              >
                <span>{expanded ? '收起' : '展开实验台'}</span>
                {expanded ? <CaretDown size={12} weight="bold" /> : <CaretUp size={12} weight="bold" />}
              </button>
            </div>
          </div>

          {/* Expandable Reaction Bench Drawer */}
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="compound-body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="border-t border-[#D6E6FA]/80 bg-white/75 overflow-hidden"
              >
                <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Left: Active Molecular Slots + Quick Add */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[10.5px] font-bold text-[#466080]">
                        反应槽位 ({units.length} / 4 单元)
                      </span>
                      {units.length > 0 && (
                        <button
                          type="button"
                          onClick={onClear}
                          className="inline-flex items-center gap-1 text-[11px] text-[#5C7696] hover:text-[#E0282E] cursor-pointer"
                        >
                          <Trash size={12} weight="bold" />
                          <span>清空</span>
                        </button>
                      )}
                    </div>

                    <div className="min-h-[54px] p-2 rounded-[7px] bg-[#F2F8FF] border border-[#D6E6FA] flex flex-wrap items-center gap-2">
                      {units.length === 0 ? (
                        <span className="text-[12px] text-[#5C7696] px-1">
                          从下方快捷栏或周期表点击 + 添加 2~4 个模型单元…
                        </span>
                      ) : (
                        units.map((u, idx) => (
                          <div
                            key={`${u.id}-${idx}`}
                            className="inline-flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-[6px] bg-white border border-white shadow-xs"
                            style={{ borderLeftWidth: '3.5px', borderLeftColor: u.accentHex }}
                          >
                            <span className="font-display font-bold text-[13px] text-[#132238]">
                              {u.symbol}
                            </span>
                            <div className="leading-tight">
                              <div className="text-[11px] font-semibold text-[#132238]">{u.name}</div>
                              <div className="text-[9.5px] text-[#5C7696]">{u.compoundRole}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveAt(idx)}
                              aria-label={`移除 ${u.name}`}
                              className="w-4 h-4 rounded hover:bg-[#FFF1F2] text-[#5C7696] hover:text-[#E0282E] flex items-center justify-center cursor-pointer"
                            >
                              <X size={11} weight="bold" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    <div>
                      <div className="font-mono-tech text-[10px] text-[#5C7696] mb-1.5">
                        快速装填常用元素 / 跨厂主力
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {quickAddPool.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            disabled={units.length >= 4}
                            onClick={() => onAddUnit(u.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] bg-white border border-[#D6E6FA] hover:border-[#1D7BFF] text-[11px] font-semibold text-[#132238] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shadow-2xs"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: u.accentHex }}
                            />
                            <span className="font-display font-bold">{u.symbol}</span>
                            <span className="text-[#466080] font-medium">
                              {u.name.replace(/^Gemini 4 |^Claude |^DeepSeek /, '')}
                            </span>
                            <Plus size={10} weight="bold" className="text-[#1D7BFF]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Synthesized Telemetry Readout */}
                  <div className="lg:col-span-4 p-3.5 rounded-[8px] bg-gradient-to-br from-[#F4F9FF] via-white to-[#FFF5F5] border border-white shadow-xs flex flex-col justify-between gap-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <div className="font-mono-tech text-[10px] text-[#5C7696]">合成工作流分子式</div>
                        <div className="font-display text-[25px] font-bold text-[#132238] leading-tight">
                          {formula}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-tech text-[10px] text-[#5C7696]">估算混合单价</div>
                        <div className="font-mono-tech text-[15px] font-bold text-[#E0282E]">
                          ${stats.blendedCostPerM.toFixed(2)}
                          <span className="text-[10.5px] font-normal text-[#5C7696]"> / 1M</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {[
                        { label: '协同推理上限', val: stats.intelligence, hex: '#132238' },
                        { label: '并行执行吞吐', val: stats.speed, hex: '#1D7BFF' },
                        { label: '多步代理稳健度', val: stats.agentic, hex: '#E0282E' },
                      ].map((bar) => (
                        <div key={bar.label} className="flex items-center gap-2 text-[11px]">
                          <span className="w-24 text-[#466080] shrink-0">{bar.label}</span>
                          <div className="flex-1 h-1.5 rounded-full bg-[#DCEBFC] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${bar.val}%`, backgroundColor: bar.hex }}
                            />
                          </div>
                          <span className="font-mono-tech w-7 text-right font-bold text-[#132238]">
                            {bar.val}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-[11px] text-[#466080] leading-relaxed">
                      {matchedPreset
                        ? matchedPreset.architectureNote
                        : units.length > 0
                          ? '自定义多模型编排配方：由最高推理单元承担规划与验收，高吞吐单元并行执行子任务。'
                          : '请选择左侧模型或右侧经典预设，实时测算编排吞吐与混合成本。'}
                    </p>
                  </div>

                  {/* Right: Curated Presets */}
                  <div className="lg:col-span-3 space-y-1.5">
                    <div className="font-mono-tech text-[10.5px] font-bold text-[#466080]">
                      经典多模型编排预设
                    </div>
                    <div className="space-y-1.5">
                      {PRESET_COMPOUNDS.map((preset) => {
                        const isCur = matchedPreset?.id === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onApplyPreset(preset.unitIds)}
                            className={`w-full px-2.5 py-2 rounded-[6px] border text-left transition-all cursor-pointer ${
                              isCur
                                ? 'bg-[#1D7BFF] text-white border-[#1D7BFF] shadow-[0_4px_14px_rgba(29,123,255,0.28)]'
                                : 'bg-white/90 text-[#132238] border-white hover:border-[#1D7BFF]/60 shadow-2xs'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11.5px] font-semibold truncate">
                                {preset.title.split(' · ')[0]}
                              </span>
                              <span
                                className={`font-mono-tech text-[11px] font-bold ${
                                  isCur ? 'text-white' : 'text-[#E0282E]'
                                }`}
                              >
                                {preset.formula}
                              </span>
                            </div>
                            <div
                              className={`text-[10px] mt-0.5 truncate ${
                                isCur ? 'text-white/85' : 'text-[#5C7696]'
                              }`}
                            >
                              {preset.subtitle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
