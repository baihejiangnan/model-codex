import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Flask,
  Lightning,
  LockOpen,
  Palette,
  Plus,
  SlidersHorizontal,
  Trophy,
  X,
} from '@phosphor-icons/react';
import { CATEGORY_LABELS, ELEMENT_BY_NUMBER } from '../../data/elements118';
import { GEMINI_MODEL_BY_NUMBER, SPECULATIVE_BY_NUMBER } from '../../data/geminiModels';
import { getElementRankings, RANKINGS_BY_MODEL_ID } from '../../data/leaderboards';
import type { AtlasModel, ThinkingLevel } from '../../types/periodic';
import { BohrAtom } from '../BohrAtom';
import { ModalLayer } from '../ModalLayer';
import { formatPricePair } from '../../utils/format';
import type { InspectorTarget } from '../SpecimenInspector';

interface MobileInspectorSheetProps {
  target: InspectorTarget;
  onClose: () => void;
  onNavigateElement: (nextNumber: number) => void;
  onJumpToElement: (elementNumber: number) => void;
  onAddCompoundUnit: (unitId: string) => void;
}

const PHASE_ZH = {
  gas: '气态',
  liquid: '液态',
  solid: '固态',
} as const;

const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];

function getElementCompoundId(num: number): string | null {
  if (num === 1) return 'gemini-h';
  if (num === 6) return 'gemini-c';
  if (num === 10) return 'gemini-ne';
  if (num === 18) return 'gemini-ar';
  return null;
}

export function MobileInspectorSheet({
  target,
  onClose,
  onNavigateElement,
  onJumpToElement,
  onAddCompoundUnit,
}: MobileInspectorSheetProps) {
  const [thinkingLevel, setThinkingLevel] = useState<ThinkingLevel>('high');
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setThinkingLevel('high');
  }, [target]);

  // 滚动锁 / Esc / 焦点陷阱 / 焦点归还统一交给 ModalLayer（退场动画结束后才解锁滚动）
  return (
    <AnimatePresence>
      {target && (
        <>
          <ModalLayer panelRef={panelRef} onClose={onClose} lockScroll />
          <motion.div
            key="mobile-inspector-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#132238]/38 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            key="mobile-inspector-sheet"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            aria-label="标本详情底部抽屉"
            className="fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] rounded-t-[22px] glass-drawer flex flex-col overflow-hidden shadow-[0_-16px_48px_rgba(19,34,56,0.22)] focus:outline-none"
          >
            {/* Drag Handle Pill */}
            <div className="pt-2.5 pb-1 flex justify-center shrink-0 bg-white/70">
              <span className="w-10 h-1 rounded-full bg-[#BBD3EC]" aria-hidden="true" />
            </div>

            {target.kind === 'element' ? (
              <MobileElementBody
                elementNumber={target.elementNumber}
                thinkingLevel={thinkingLevel}
                onThinkingLevelChange={setThinkingLevel}
                onClose={onClose}
                onNavigateElement={onNavigateElement}
                onAddCompoundUnit={onAddCompoundUnit}
              />
            ) : (
              <MobileAtlasBody
                model={target.model}
                onClose={onClose}
                onJumpToElement={onJumpToElement}
                onAddCompoundUnit={onAddCompoundUnit}
              />
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function MobileElementBody({
  elementNumber,
  thinkingLevel,
  onThinkingLevelChange,
  onClose,
  onNavigateElement,
  onAddCompoundUnit,
}: {
  elementNumber: number;
  thinkingLevel: ThinkingLevel;
  onThinkingLevelChange: (lvl: ThinkingLevel) => void;
  onClose: () => void;
  onNavigateElement: (n: number) => void;
  onAddCompoundUnit: (unitId: string) => void;
}) {
  const el = ELEMENT_BY_NUMBER[elementNumber];
  if (!el) return null;

  const gm = GEMINI_MODEL_BY_NUMBER[el.number];
  const sp = SPECULATIVE_BY_NUMBER[el.number];
  const compoundUnitId = getElementCompoundId(el.number);
  const rankings = getElementRankings(el.number);
  const activeThinking =
    gm?.thinkingLevels.find((t) => t.level === thinkingLevel) ?? gm?.thinkingLevels[2];
  const accentHex = gm?.spectralHex ?? '#1D7BFF';

  return (
    <>
      {/* Sheet Header */}
      <div className="px-4 py-2.5 border-b border-[#D6E6FA]/80 bg-white/70 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: gm ? gm.spectralHex : sp ? '#1D7BFF' : '#94B8E0' }}
          />
          <span className="font-mono-tech text-[11px] font-bold text-[#466080] truncate">
            {gm ? 'GEMINI 4' : sp ? '推演槽位' : 'IUPAC 元素'} · Z={el.number}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={el.number <= 1}
            onClick={() => onNavigateElement(el.number - 1)}
            aria-label="上一个元素"
            className="w-8 h-8 rounded-[9px] border border-white bg-white/90 text-[#132238] flex items-center justify-center disabled:opacity-35 shadow-2xs"
          >
            <ArrowLeft size={14} weight="bold" />
          </button>
          <button
            type="button"
            disabled={el.number >= 118}
            onClick={() => onNavigateElement(el.number + 1)}
            aria-label="下一个元素"
            className="w-8 h-8 rounded-[9px] border border-white bg-white/90 text-[#132238] flex items-center justify-center disabled:opacity-35 shadow-2xs"
          >
            <ArrowRight size={14} weight="bold" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭详情"
            className="w-8 h-8 rounded-[9px] border border-white bg-white/90 text-[#466080] flex items-center justify-center shadow-2xs"
          >
            <X size={15} weight="bold" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4">
        {/* Identity */}
        <div>
          <div className="flex items-baseline gap-2.5">
            <span
              className="font-display text-[42px] font-bold leading-none tracking-tight"
              style={{ color: gm ? gm.spectralHex : '#132238' }}
            >
              {el.symbol}
            </span>
            <div className="min-w-0">
              <div className="font-display text-[18px] font-bold text-[#132238] leading-tight">
                {el.zhName} · {el.name}
              </div>
              <div className="font-mono-tech text-[11px] text-[#466080] mt-0.5">
                {CATEGORY_LABELS[el.category]} · {PHASE_ZH[el.phase]} · {el.mass} u
              </div>
            </div>
          </div>

          {gm && (
            <div className="mt-2.5">
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] text-[11px] font-semibold text-white"
                style={{ backgroundColor: gm.spectralHex }}
              >
                <span>{gm.modelName}</span>
                <span className="text-white/65">·</span>
                <span className="font-mono-tech font-normal">{gm.releaseDate}</span>
              </div>
              {rankings && (
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {rankings.aaRank !== undefined && (
                    <span className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-[5px] bg-[#EAF4FF] border border-[#9AC4F5] text-[#1D7BFF]">
                      <Trophy size={10.5} weight="fill" />
                      AA 总榜 #{rankings.aaRank} ({rankings.aaScore})
                    </span>
                  )}
                  {rankings.designRank !== undefined && (
                    <span className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-[5px] bg-[#FFF1F2] border border-[#FDA4AF] text-[#E0282E]">
                      <Palette size={10.5} weight="fill" />
                      {rankings.designBoard === 'WebDev' ? 'WebDev 设计榜' : rankings.designBoard} #
                      {rankings.designRank} ({rankings.designScore})
                    </span>
                  )}
                  <span className="w-full text-[10px] text-[#748CA8]">
                    榜单仅为参考，存在刷分现象，以实际使用体验为准。
                  </span>
                </div>
              )}
              <p className="text-[12.5px] text-[#354E6E] mt-2 leading-relaxed">{gm.tagline}</p>
            </div>
          )}

          {!gm && sp && (
            <div className="mt-2.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] text-[11px] font-semibold border border-[#1D7BFF]/45 bg-[#EAF4FF] text-[#1D7BFF]">
                <span>{sp.hypothesisTitle}</span>
                <span className="text-[#E0282E]">· {sp.probability}</span>
              </div>
              <p className="text-[12.5px] text-[#354E6E] mt-2 leading-relaxed">{sp.rationale}</p>
            </div>
          )}

          {!gm && !sp && (
            <p className="text-[12.5px] text-[#466080] mt-2.5 leading-relaxed">{el.chemNote}</p>
          )}
        </div>

        {/* Bohr Orbital + Electron Shell Card */}
        <div className="p-3 rounded-[14px] bg-gradient-to-br from-[#EFF7FF] via-white to-[#FFF4F5] border border-white shadow-[0_4px_16px_rgba(29,123,255,0.08)] flex items-center gap-3">
          <BohrAtom
            symbol={el.symbol}
            atomicNumber={el.number}
            shells={el.shells}
            accentHex={accentHex}
            speedMultiplier={activeThinking?.resonanceRpm ?? 1}
            size={128}
          />
          <div className="flex-1 min-w-0 space-y-2">
            <div>
              <div className="font-mono-tech text-[9.5px] text-[#5C7696]">电子排布构型</div>
              <div className="font-mono-tech text-[12.5px] font-bold text-[#132238] mt-0.5 break-all">
                {el.config}
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-[9.5px] text-[#5C7696] mb-1">核外电子壳层</div>
              <div className="flex flex-wrap gap-1">
                {el.shells.map((cnt, idx) => (
                  <span
                    key={idx}
                    className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#D6E6FA] text-[#132238] font-medium"
                  >
                    {SHELL_LETTERS[idx]}:{cnt}
                  </span>
                ))}
              </div>
            </div>
            {gm && (
              <div className="font-mono-tech text-[10px] text-[#466080]">
                λ = {gm.spectralWavelength}
              </div>
            )}
          </div>
        </div>

        {/* Gemini 4 Thinking Level Resonator */}
        {gm && activeThinking && (
          <>
            <div className="p-3.5 rounded-[14px] bg-white/92 border border-white shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#132238]">
                  <SlidersHorizontal size={14} weight="bold" className="text-[#1D7BFF]" />
                  <span>思考深度谐振器</span>
                </div>
                <span className="font-mono-tech text-[10.5px] font-semibold text-[#1D7BFF]">
                  共振 {activeThinking.resonanceRpm.toFixed(1)}×
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1 p-1 rounded-[9px] bg-[#EAF3FF]">
                {gm.thinkingLevels.map((lvl) => {
                  const isAct = lvl.level === thinkingLevel;
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      onClick={() => onThinkingLevelChange(lvl.level)}
                      className={`h-8 rounded-[6px] font-mono-tech text-[11px] font-bold transition-colors ${
                        isAct ? 'bg-[#1D7BFF] text-white shadow-xs' : 'text-[#466080]'
                      }`}
                    >
                      {lvl.level}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[10px] bg-[#F5F9FF] border border-[#DCEBFC] divide-y divide-[#DCEBFC]">
                <div className="px-3 py-2 flex items-baseline justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-[#506A87]">AA 智能指数</span>
                  <span
                    className="font-display text-[22px] font-bold leading-none"
                    style={{ color: gm.spectralHex }}
                  >
                    {activeThinking.intelligenceIndex}
                  </span>
                </div>
                <div className="grid grid-cols-2 divide-x divide-[#DCEBFC]">
                  <div className="px-3 py-2">
                    <div className="text-[10.5px] font-medium text-[#506A87]">响应手感</div>
                    <div className="font-mono-tech text-[12px] font-semibold text-[#101E33] mt-0.5 leading-snug">
                      {activeThinking.latencyLabel}
                    </div>
                  </div>
                  <div className="px-3 py-2">
                    <div className="text-[10.5px] font-medium text-[#506A87]">推理开销</div>
                    <div className="font-mono-tech text-[12px] font-semibold text-[#101E33] mt-0.5 leading-snug">
                      {activeThinking.relativeCost}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[11.5px] text-[#466080] leading-relaxed">
                {activeThinking.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-[12px] bg-white/90 border border-white shadow-2xs">
                <div className="font-mono-tech text-[9.5px] text-[#5C7696]">标准报价 / 1M</div>
                <div className="font-mono-tech text-[13px] font-bold text-[#132238] mt-0.5">
                  {formatPricePair(gm.inputPricePerM, gm.outputPricePerM)}
                </div>
                <div className="text-[10px] text-[#466080] mt-1 leading-snug">
                  {gm.cachedDiscount}
                </div>
              </div>
              <div className="p-3 rounded-[12px] bg-white/90 border border-white shadow-2xs">
                <div className="font-mono-tech text-[9.5px] text-[#5C7696]">上下文窗口</div>
                <div className="font-mono-tech text-[12.5px] font-bold text-[#132238] mt-0.5">
                  {gm.contextWindow}
                </div>
                <div className="text-[10px] text-[#466080] mt-1 leading-snug">{gm.maxOutput}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-mono-tech text-[10.5px] font-bold text-[#466080]">
                关键评测坐标
              </div>
              <div className="divide-y divide-[#E4EFFB] rounded-[12px] border border-white bg-white/92 shadow-2xs">
                {gm.benchmarks.map((b) => (
                  <div key={b.label} className="px-3 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold text-[#132238]">{b.label}</div>
                      {b.note && <div className="text-[10.5px] text-[#5C7696]">{b.note}</div>}
                    </div>
                    <span className="font-mono-tech text-[12px] font-bold text-[#1D7BFF] shrink-0">
                      {b.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="p-3.5 rounded-[12px] border border-white shadow-2xs"
              style={{ backgroundColor: gm.spectralBg }}
            >
              <div className="font-display text-[12.5px] font-bold text-[#132238] mb-1">
                为何命名为「{el.name} · {el.zhName}」？
              </div>
              <p className="text-[12px] text-[#354E6E] leading-relaxed">{gm.chemistryMetaphor}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {gm.idealFor.map((item) => (
                <span
                  key={item}
                  className="px-2.5 py-1 rounded-[7px] bg-white/90 border border-[#D6E6FA] text-[11px] font-medium text-[#132238]"
                >
                  {item}
                </span>
              ))}
            </div>
          </>
        )}

        {!gm && sp && (
          <div className="p-3.5 rounded-[12px] bg-[#F4F9FF] border border-dashed border-[#2B87FF]/70 space-y-1.5">
            <div className="font-display text-[13px] font-bold text-[#132238]">
              推演模型定位：{sp.archetype}
            </div>
            <div className="text-[12px] text-[#354E6E]">
              <strong>预测生态角色：</strong>
              {sp.predictedRole}
            </div>
          </div>
        )}

        {!gm && (
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-[12px] bg-white/90 border border-white shadow-2xs">
              <div className="font-mono-tech text-[10px] text-[#5C7696]">周期表坐标</div>
              <div className="font-mono-tech text-[12.5px] font-bold text-[#132238] mt-0.5">
                第 {el.row <= 7 ? el.row : el.row === 8 ? '6 (镧系)' : '7 (锕系)'} 周期 · 第 {el.col} 列
              </div>
            </div>
            <div className="p-3 rounded-[12px] bg-white/90 border border-white shadow-2xs">
              <div className="font-mono-tech text-[10px] text-[#5C7696]">相对原子质量</div>
              <div className="font-mono-tech text-[12.5px] font-bold text-[#132238] mt-0.5">
                {el.mass} u
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Safe-Area CTA */}
      {gm && compoundUnitId && (
        <div
          className="px-4 pt-3 border-t border-[#D6E6FA]/80 bg-white/85 shrink-0"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)' }}
        >
          <button
            type="button"
            onClick={() => onAddCompoundUnit(compoundUnitId)}
            className="w-full h-11 rounded-[12px] bg-gradient-to-r from-[#1D7BFF] to-[#1356C8] text-white text-[13.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition-transform shadow-[0_6px_18px_rgba(29,123,255,0.3)]"
          >
            <Flask size={16} weight="bold" />
            <span>加入分子合成台 · {el.symbol}</span>
          </button>
        </div>
      )}
    </>
  );
}

function MobileAtlasBody({
  model,
  onClose,
  onJumpToElement,
  onAddCompoundUnit,
}: {
  model: AtlasModel;
  onClose: () => void;
  onJumpToElement: (elementNumber: number) => void;
  onAddCompoundUnit: (unitId: string) => void;
}) {
  const rankings = RANKINGS_BY_MODEL_ID[model.id];
  const metricRows = [
    { label: '推理深度', val: model.metrics.intelligence },
    { label: '执行速度', val: model.metrics.speed },
    { label: 'Token 性价比', val: model.metrics.value },
    { label: 'Agent 工具闭环', val: model.metrics.agentic },
  ];

  return (
    <>
      <div className="px-4 py-2.5 border-b border-[#D6E6FA]/80 bg-white/70 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: model.accentHex }}
          />
          <span className="font-mono-tech text-[11px] font-bold text-[#466080] truncate">
            {model.lab.toUpperCase()} · {model.atomicTag}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭详情"
          className="w-8 h-8 rounded-[9px] border border-white bg-white/90 text-[#466080] flex items-center justify-center shadow-2xs"
        >
          <X size={15} weight="bold" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className="w-14 h-14 rounded-[12px] bg-white border border-white flex flex-col items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(29,123,255,0.12)]"
            style={{ borderLeftWidth: '4px', borderLeftColor: model.accentHex }}
          >
            <span className="font-mono-tech text-[9.5px] text-[#5C7696] leading-none">
              {model.atomicTag}
            </span>
            <span className="font-display text-[23px] font-bold text-[#132238] leading-tight">
              {model.symbol}
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-[19px] font-bold text-[#132238] leading-tight">
              {model.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              <span className="font-mono-tech text-[11px] text-[#466080]">
                {model.lab} · {model.releaseWindow}
              </span>
              {model.openWeight && (
                <span className="inline-flex items-center gap-0.5 font-mono-tech text-[10px] px-1.5 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF] font-semibold">
                  <LockOpen size={10} weight="bold" />
                  开放权重
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-[13px] text-[#354E6E] leading-relaxed">{model.tagline}</p>

        {rankings && (rankings.aaRank !== undefined || rankings.designRank !== undefined) && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {rankings.aaRank !== undefined && (
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold px-2.5 py-1 rounded-[6px] bg-[#EAF4FF] border border-[#9AC4F5] text-[#1D7BFF]">
                <Trophy size={11.5} weight="fill" />
                AA 总榜 #{rankings.aaRank} · {rankings.aaScore} ({rankings.aaTier})
              </span>
            )}
            {rankings.designRank !== undefined && (
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold px-2.5 py-1 rounded-[6px] bg-[#FFF1F2] border border-[#FDA4AF] text-[#E0282E]">
                <Palette size={11.5} weight="fill" />
                {rankings.designBoard === 'WebDev' ? 'WebDev 设计榜' : rankings.designBoard} #
                {rankings.designRank} · {rankings.designScore} Elo
              </span>
            )}
            <span className="w-full text-[10px] text-[#748CA8]">
              榜单仅为参考，存在刷分现象，以实际使用体验为准。
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div className="p-3 rounded-[12px] bg-white/90 border border-white shadow-2xs">
            <div className="font-mono-tech text-[10px] text-[#5C7696]">上下文窗口</div>
            <div className="font-mono-tech text-[15px] font-bold text-[#132238] mt-0.5">
              {model.contextWindow}
            </div>
          </div>
          <div className="p-3 rounded-[12px] bg-white/90 border border-white shadow-2xs">
            <div className="font-mono-tech text-[10px] text-[#5C7696]">参考报价 / 1M</div>
            <div className="font-mono-tech text-[13.5px] font-bold text-[#132238] mt-0.5">
              {formatPricePair(model.inputPricePerM, model.outputPricePerM, { compact: true, fallback: '自托管部署' })}
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-[13px] bg-[#F4F9FF] border border-white shadow-2xs space-y-2.5">
          <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#132238]">
            <Lightning size={14} weight="bold" className="text-[#1D7BFF]" />
            <span>四维工程能力画像</span>
          </div>
          {metricRows.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="text-[#466080]">{row.label}</span>
                <span className="font-mono-tech font-bold text-[#132238]">{row.val} / 100</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#DCEBFC] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${row.val}%`, backgroundColor: model.accentHex }}
                />
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {model.strengths.map((s) => (
              <span
                key={s}
                className="px-2.5 py-1 rounded-[7px] bg-white/90 border border-[#D6E6FA] text-[11px] font-medium text-[#132238]"
              >
                {s}
              </span>
            ))}
          </div>
          <div className="text-[12px] text-[#466080]">
            多 Agent 推荐分工：<strong className="text-[#132238]">{model.compoundRole}</strong>
          </div>
        </div>

        {model.linkedElementNumber && (
          <button
            type="button"
            onClick={() => onJumpToElement(model.linkedElementNumber!)}
            className="w-full py-2.5 px-3 rounded-[10px] bg-white border border-[#BBD6F5] text-[12.5px] font-semibold text-[#1D7BFF] flex items-center justify-center gap-2"
          >
            <Atom size={15} weight="bold" />
            <span>前往 IUPAC 元素坐标检视化学属性</span>
          </button>
        )}
      </div>

      <div
        className="px-4 pt-3 border-t border-[#D6E6FA]/80 bg-white/85 shrink-0"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)' }}
      >
        <button
          type="button"
          onClick={() => onAddCompoundUnit(model.id)}
          className="w-full h-11 rounded-[12px] bg-gradient-to-r from-[#1D7BFF] to-[#1356C8] text-white text-[13.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition-transform shadow-[0_6px_18px_rgba(29,123,255,0.3)]"
        >
          <Plus size={16} weight="bold" />
          <span>将 {model.symbol} 加入分子合成台</span>
        </button>
      </div>
    </>
  );
}
