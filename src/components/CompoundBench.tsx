import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CaretDown, CaretUp, Flask, Plus, Trash, X } from '@phosphor-icons/react';
import {
  ALL_COMPOUND_UNITS,
  COMPOUND_UNIT_BY_ID,
  PRESET_COMPOUNDS,
} from '../data/ecosystemModels';
import {
  computeCompoundStats,
  matchCompoundPreset,
  resolveCompoundFormula,
} from '../utils/compoundFormula';

interface CompoundBenchProps {
  unitIds: string[];
  expanded: boolean;
  onToggleExpanded: () => void;
  onAddUnit: (id: string) => void;
  onRemoveAt: (index: number) => void;
  onClear: () => void;
  onApplyPreset: (unitIds: string[]) => void;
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

  const matchedPreset = useMemo(
    () => matchCompoundPreset(unitIds, PRESET_COMPOUNDS),
    [unitIds],
  );

  const formula = useMemo(
    () => resolveCompoundFormula(units, matchedPreset),
    [units, matchedPreset],
  );

  const stats = useMemo(() => computeCompoundStats(units), [units]);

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
        <div className="rounded-t-[12px] glass-dock overflow-hidden">
          {/* Compact 46px Docked Telemetry Strip */}
          <div className="h-[46px] px-3.5 sm:px-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onToggleExpanded}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
              aria-expanded={expanded}
            >
              <span className="w-6.5 h-6.5 rounded-[6px] bg-[#132238] text-[#7CC4FF] flex items-center justify-center shrink-0 shadow-2xs">
                <Flask size={14} weight="bold" aria-hidden="true" />
              </span>
              <span className="font-display text-[13.5px] font-bold text-[#101E33] whitespace-nowrap">
                分子合成台
              </span>
              <span className="font-mono-tech text-[12.5px] font-bold px-2 py-0.5 rounded-[5px] bg-[#FFF1F2] border border-[#FECDD3] text-[#D92329]">
                {formula}
              </span>
              <span className="hidden md:inline text-[12.5px] text-[#3C5470] truncate">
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
                    className={`px-2.5 py-1 rounded-[6px] font-mono-tech text-[11.5px] font-semibold border transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                      matchedPreset?.id === preset.id
                        ? 'bg-[#132238] text-white border-[#132238] shadow-2xs'
                        : 'bg-white/92 text-[#101E33] border-[#D4E5F9] hover:border-[#1D7BFF]'
                    }`}
                  >
                    {preset.formula}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleExpanded}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-[6px] border border-[#D4E5F9] bg-white hover:border-[#1D7BFF] text-[12px] font-semibold text-[#101E33] transition-colors duration-150 cursor-pointer shadow-2xs"
              >
                <span>{expanded ? '收起' : '展开实验台'}</span>
                {expanded ? <CaretDown size={12.5} weight="bold" /> : <CaretUp size={12.5} weight="bold" />}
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
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="border-t border-[#D4E5F9] bg-white/88 overflow-hidden"
              >
                <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain">
                  {/* Left: Active Molecular Slots + Quick Add */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[12px] font-bold text-[#3C5470]">
                        反应槽位 ({units.length} / 4 单元)
                      </span>
                      {units.length > 0 && (
                        <button
                          type="button"
                          onClick={onClear}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#506A87] hover:text-[#D92329] transition-colors cursor-pointer"
                        >
                          <Trash size={13} weight="bold" aria-hidden="true" />
                          <span>清空</span>
                        </button>
                      )}
                    </div>

                    <div className="min-h-[56px] p-2 rounded-[8px] bg-[#F3F8FF] border border-[#D4E5F9] flex flex-wrap items-center gap-2">
                      {units.length === 0 ? (
                        <span className="text-[12.5px] text-[#506A87] px-1">
                          从下方快捷栏或周期表点击 + 添加 2~4 个模型单元…
                        </span>
                      ) : (
                        units.map((u, idx) => (
                          <div
                            key={`${u.id}-${idx}`}
                            className="inline-flex items-center gap-2 pl-2.5 pr-1.5 py-1.5 rounded-[7px] bg-white border border-[#D4E5F9] shadow-2xs"
                            style={{ borderLeftWidth: '3.5px', borderLeftColor: u.accentHex }}
                          >
                            <span className="font-display font-bold text-[14px] text-[#101E33]">
                              {u.symbol}
                            </span>
                            <div className="leading-tight">
                              <div className="text-[12px] font-semibold text-[#101E33]">{u.name}</div>
                              <div className="text-[10.5px] text-[#506A87]">{u.compoundRole}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveAt(idx)}
                              aria-label={`移除 ${u.name}`}
                              className="w-5 h-5 rounded hover:bg-[#FFF1F2] text-[#506A87] hover:text-[#D92329] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <X size={12} weight="bold" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    <div>
                      <div className="text-[11.5px] font-semibold text-[#506A87] mb-1.5">
                        快速装填常用元素 / 跨厂主力
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {quickAddPool.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            disabled={units.length >= 4}
                            onClick={() => onAddUnit(u.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white border border-[#D4E5F9] hover:border-[#1D7BFF] text-[12px] font-semibold text-[#101E33] disabled:opacity-40 transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed shadow-2xs"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: u.accentHex }}
                            />
                            <span className="font-display font-bold">{u.symbol}</span>
                            <span className="text-[#3C5470] font-medium">
                              {u.name.replace(/^Gemini 4 |^Claude |^DeepSeek /, '')}
                            </span>
                            <Plus size={11} weight="bold" className="text-[#1D7BFF]" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Synthesized Telemetry Readout */}
                  <div className="lg:col-span-4 p-4 rounded-[10px] bg-gradient-to-br from-[#F4F9FF] via-white to-[#FFF7F8] border border-[#D4E5F9] flex flex-col justify-between gap-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <div className="text-[11.5px] font-medium text-[#506A87]">合成工作流分子式</div>
                        <div className="font-display text-[26px] font-bold text-[#101E33] leading-tight">
                          {formula}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11.5px] font-medium text-[#506A87]">估算混合单价</div>
                        <div className="font-mono-tech text-[16px] font-bold text-[#D92329]">
                          ${stats.blendedCostPerM.toFixed(2)}
                          <span className="text-[11.5px] font-normal text-[#506A87]"> / 1M</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {[
                        { label: '协同推理上限', val: stats.intelligence, hex: '#132238' },
                        { label: '并行执行吞吐', val: stats.speed, hex: '#1D7BFF' },
                        { label: '多步代理稳健度', val: stats.agentic, hex: '#D92329' },
                      ].map((bar) => (
                        <div key={bar.label} className="flex items-center gap-2 text-[12px]">
                          <span className="w-26 text-[#3C5470] shrink-0">{bar.label}</span>
                          <div className="flex-1 h-1.5 rounded-full bg-[#DCEBFC] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-[width] duration-300 ease-out"
                              style={{ width: `${bar.val}%`, backgroundColor: bar.hex }}
                            />
                          </div>
                          <span className="font-mono-tech w-7 text-right font-bold text-[#101E33]">
                            {bar.val}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-[12px] text-[#3C5470] leading-relaxed">
                      {matchedPreset
                        ? matchedPreset.architectureNote
                        : units.length > 0
                          ? '自定义多模型编排配方：由最高推理单元承担规划与验收，高吞吐单元并行执行子任务。'
                          : '请选择左侧模型或右侧经典预设，实时测算编排吞吐与混合成本。'}
                    </p>
                  </div>

                  {/* Right: Curated Presets */}
                  <div className="lg:col-span-3 space-y-2">
                    <div className="text-[12px] font-bold text-[#3C5470]">经典多模型编排预设</div>
                    <div className="space-y-1.5">
                      {PRESET_COMPOUNDS.map((preset) => {
                        const isCur = matchedPreset?.id === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onApplyPreset(preset.unitIds)}
                            className={`w-full px-3 py-2 rounded-[7px] border text-left transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                              isCur
                                ? 'bg-[#132238] text-white border-[#132238] shadow-xs'
                                : 'bg-white text-[#101E33] border-[#D4E5F9] hover:border-[#1D7BFF]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12.5px] font-semibold truncate">
                                {preset.title.split(' · ')[0]}
                              </span>
                              <span
                                className={`font-mono-tech text-[11.5px] font-bold ${
                                  isCur ? 'text-[#7CC4FF]' : 'text-[#D92329]'
                                }`}
                              >
                                {preset.formula}
                              </span>
                            </div>
                            <div
                              className={`text-[11px] mt-0.5 truncate ${
                                isCur ? 'text-white/80' : 'text-[#506A87]'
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
