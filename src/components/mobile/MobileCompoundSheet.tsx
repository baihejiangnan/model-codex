import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flask, Plus, Trash, X } from '@phosphor-icons/react';
import {
  ALL_COMPOUND_UNITS,
  COMPOUND_UNIT_BY_ID,
  PRESET_COMPOUNDS,
} from '../../data/ecosystemModels';
import { buildCompoundFormula } from '../../utils/compoundFormula';

interface MobileCompoundSheetProps {
  open: boolean;
  onClose: () => void;
  unitIds: string[];
  onAddUnit: (id: string) => void;
  onRemoveAt: (index: number) => void;
  onClear: () => void;
  onApplyPreset: (unitIds: string[]) => void;
}

export function MobileCompoundSheet({
  open,
  onClose,
  unitIds,
  onAddUnit,
  onRemoveAt,
  onClear,
  onApplyPreset,
}: MobileCompoundSheetProps) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const units = useMemo(
    () => unitIds.map((id) => COMPOUND_UNIT_BY_ID[id]).filter(Boolean),
    [unitIds],
  );

  const formula = useMemo(() => buildCompoundFormula(units), [units]);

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
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="mobile-bench-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#132238]/38 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.section
            key="mobile-bench-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            aria-label="分子合成台底部面板"
            className="fixed inset-x-0 bottom-0 z-50 max-h-[86dvh] rounded-t-[22px] glass-drawer flex flex-col overflow-hidden shadow-[0_-16px_48px_rgba(19,34,56,0.22)]"
          >
            {/* Drag Handle */}
            <div className="pt-2.5 pb-1 flex justify-center shrink-0 bg-white/75">
              <span className="w-10 h-1 rounded-full bg-[#BBD3EC]" aria-hidden="true" />
            </div>

            {/* Header */}
            <div className="px-4 py-2.5 border-b border-[#D6E6FA]/80 bg-white/75 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-[#1D7BFF] to-[#1356C8] text-white flex items-center justify-center shadow-xs">
                  <Flask size={14} weight="bold" />
                </span>
                <div>
                  <h2 className="font-display text-[15px] font-bold text-[#132238] leading-tight">
                    分子合成台
                  </h2>
                  <div className="font-mono-tech text-[10px] text-[#5C7696]">
                    多 Agent 协同编排测算 ({units.length}/4)
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭分子合成台"
                className="w-8 h-8 rounded-[9px] border border-white bg-white/90 text-[#466080] flex items-center justify-center shadow-2xs"
              >
                <X size={15} weight="bold" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4"
              style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 20px)' }}
            >
              {/* Synthesized Telemetry Card */}
              <div className="p-3.5 rounded-[14px] bg-gradient-to-br from-[#F4F9FF] via-white to-[#FFF5F5] border border-white shadow-xs space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="font-mono-tech text-[10px] text-[#5C7696]">合成工作流分子式</div>
                    <div className="font-display text-[28px] font-bold text-[#132238] leading-tight">
                      {formula}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tech text-[10px] text-[#5C7696]">估算混合单价</div>
                    <div className="font-mono-tech text-[16px] font-bold text-[#E0282E]">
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

                <p className="text-[11.5px] text-[#466080] leading-relaxed">
                  {matchedPreset
                    ? matchedPreset.architectureNote
                    : units.length > 0
                      ? '自定义多模型编排配方：由最高推理单元承担规划与验收，高吞吐单元并行执行子任务。'
                      : '点击下方快捷模型或经典预设，实时测算编排吞吐与混合成本。'}
                </p>
              </div>

              {/* Active Reaction Slots */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10.5px] font-bold text-[#466080]">
                    已装填槽位 ({units.length} / 4)
                  </span>
                  {units.length > 0 && (
                    <button
                      type="button"
                      onClick={onClear}
                      className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#E0282E]"
                    >
                      <Trash size={12} weight="bold" />
                      <span>清空</span>
                    </button>
                  )}
                </div>

                <div className="min-h-[56px] p-2.5 rounded-[12px] bg-[#F2F8FF] border border-[#D6E6FA] flex flex-wrap items-center gap-2">
                  {units.length === 0 ? (
                    <span className="text-[12px] text-[#5C7696]">
                      暂未装填单元，点击下方快速添加…
                    </span>
                  ) : (
                    units.map((u, idx) => (
                      <div
                        key={`${u.id}-${idx}`}
                        className="inline-flex items-center gap-2 pl-2.5 pr-1.5 py-1.5 rounded-[9px] bg-white border border-white shadow-xs"
                        style={{ borderLeftWidth: '3.5px', borderLeftColor: u.accentHex }}
                      >
                        <span className="font-display font-bold text-[14px] text-[#132238]">
                          {u.symbol}
                        </span>
                        <span className="text-[11.5px] font-semibold text-[#132238]">
                          {u.name.replace(/^Gemini 4 |^Claude |^DeepSeek /, '')}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveAt(idx)}
                          aria-label={`移除 ${u.name}`}
                          className="w-5 h-5 rounded-full bg-[#FFF1F2] text-[#E0282E] flex items-center justify-center"
                        >
                          <X size={11} weight="bold" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Quick Add Pool */}
              <div className="space-y-1.5">
                <div className="font-mono-tech text-[10.5px] font-bold text-[#466080]">
                  快速装填主力模型
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {quickAddPool.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      disabled={units.length >= 4}
                      onClick={() => onAddUnit(u.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[9px] bg-white border border-[#D6E6FA] text-[11.5px] font-semibold text-[#132238] disabled:opacity-40 shadow-2xs active:scale-95 transition-transform"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: u.accentHex }}
                      />
                      <span className="font-display font-bold">{u.symbol}</span>
                      <span className="text-[#466080]">
                        {u.name.replace(/^Gemini 4 |^Claude |^DeepSeek /, '')}
                      </span>
                      <Plus size={11} weight="bold" className="text-[#1D7BFF]" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Curated Presets */}
              <div className="space-y-2">
                <div className="font-mono-tech text-[10.5px] font-bold text-[#466080]">
                  经典多模型编排预设
                </div>
                <div className="space-y-2">
                  {PRESET_COMPOUNDS.map((preset) => {
                    const isCur = matchedPreset?.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onApplyPreset(preset.unitIds)}
                        className={`w-full p-3 rounded-[12px] border text-left transition-transform active:scale-[0.99] ${
                          isCur
                            ? 'bg-[#1D7BFF] text-white border-[#1D7BFF] shadow-[0_6px_18px_rgba(29,123,255,0.28)]'
                            : 'bg-white/95 text-[#132238] border-white shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-bold truncate">
                            {preset.title.split(' · ')[0]}
                          </span>
                          <span
                            className={`font-mono-tech text-[11.5px] font-bold shrink-0 ${
                              isCur ? 'text-white' : 'text-[#E0282E]'
                            }`}
                          >
                            {preset.formula}
                          </span>
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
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
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
