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
import { CATEGORY_LABELS, ELEMENT_BY_NUMBER } from '../data/elements118';
import { GEMINI_MODEL_BY_NUMBER, SPECULATIVE_BY_NUMBER } from '../data/geminiModels';
import { getElementRankings, RANKINGS_BY_MODEL_ID } from '../data/leaderboards';
import type { AtlasModel, ThinkingLevel } from '../types/periodic';
import { BohrAtom } from './BohrAtom';
import { ModalLayer } from './ModalLayer';
import { formatPricePair, formatUsd } from '../utils/format';

export type InspectorTarget =
  | { kind: 'element'; elementNumber: number }
  | { kind: 'atlas'; model: AtlasModel }
  | null;

interface SpecimenInspectorProps {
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

export function SpecimenInspector({
  target,
  onClose,
  onNavigateElement,
  onJumpToElement,
  onAddCompoundUnit,
}: SpecimenInspectorProps) {
  const [thinkingLevel, setThinkingLevel] = useState<ThinkingLevel>('high');
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setThinkingLevel('high');
  }, [target]);

  // 左右方向键切换相邻元素（Esc 与焦点管理统一交给 ModalLayer）
  useEffect(() => {
    if (!target || target.kind !== 'element') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (!panelRef.current || !el || !panelRef.current.contains(el)) return;
      if (e.key === 'ArrowLeft' && target.elementNumber > 1) {
        e.preventDefault();
        onNavigateElement(target.elementNumber - 1);
      } else if (e.key === 'ArrowRight' && target.elementNumber < 118) {
        e.preventDefault();
        onNavigateElement(target.elementNumber + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onNavigateElement]);

  return (
    <AnimatePresence>
      {target && (
        <>
          <ModalLayer panelRef={panelRef} onClose={onClose} />
          {/* Consistent subtle backdrop scrim across all desktop viewports so drawer focus reads crisply */}
          <motion.div
            key="inspector-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#101E33]/20 backdrop-blur-[1.5px]"
            aria-hidden="true"
          />

          <motion.aside
            key="inspector-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            initial={{ x: 460, opacity: 0.92 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 460, opacity: 0.92 }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            aria-label="标本详情检视面板"
            className="fixed right-0 top-14 bottom-0 z-50 w-full sm:w-[460px] glass-drawer flex flex-col overflow-hidden focus:outline-none"
          >
            {target.kind === 'element' ? (
              <ElementInspectorBody
                elementNumber={target.elementNumber}
                thinkingLevel={thinkingLevel}
                onThinkingLevelChange={setThinkingLevel}
                onClose={onClose}
                onNavigateElement={onNavigateElement}
                onAddCompoundUnit={onAddCompoundUnit}
              />
            ) : (
              <AtlasInspectorBody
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

interface ElementBodyProps {
  elementNumber: number;
  thinkingLevel: ThinkingLevel;
  onThinkingLevelChange: (lvl: ThinkingLevel) => void;
  onClose: () => void;
  onNavigateElement: (n: number) => void;
  onAddCompoundUnit: (unitId: string) => void;
}

function ElementInspectorBody({
  elementNumber,
  thinkingLevel,
  onThinkingLevelChange,
  onClose,
  onNavigateElement,
  onAddCompoundUnit,
}: ElementBodyProps) {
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
      {/* Top spectral strip */}
      <div
        className="h-1 w-full shrink-0"
        style={{
          background: gm
            ? `linear-gradient(90deg, ${gm.spectralHex} 0%, #60B2FF 55%, #D92329 100%)`
            : 'linear-gradient(90deg, #1D7BFF 0%, #7CC4FF 65%, #D92329 100%)',
        }}
      />

      {/* Sticky Drawer Header */}
      <div className="px-5 py-3 border-b border-[#D4E5F9] bg-white/85 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: gm ? gm.spectralHex : sp ? '#1D7BFF' : '#8ABAF4',
              boxShadow: gm ? `0 0 8px ${gm.spectralHex}88` : undefined,
            }}
          />
          <span className="font-mono-tech text-[12px] font-semibold text-[#3C5470] truncate">
            {gm ? 'Gemini 4 已发布标本' : sp ? '前瞻推演槽位' : 'IUPAC 标准元素'} · Z={el.number}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={el.number <= 1}
            onClick={() => onNavigateElement(el.number - 1)}
            aria-label="上一个元素"
            className="w-7.5 h-7.5 rounded-[6px] border border-[#D4E5F9] bg-white text-[#101E33] flex items-center justify-center hover:border-[#1D7BFF] disabled:opacity-35 transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft size={13.5} weight="bold" />
          </button>
          <button
            type="button"
            disabled={el.number >= 118}
            onClick={() => onNavigateElement(el.number + 1)}
            aria-label="下一个元素"
            className="w-7.5 h-7.5 rounded-[6px] border border-[#D4E5F9] bg-white text-[#101E33] flex items-center justify-center hover:border-[#1D7BFF] disabled:opacity-35 transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowRight size={13.5} weight="bold" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭检视面板"
            className="ml-1 w-7.5 h-7.5 rounded-[6px] border border-[#D4E5F9] bg-white text-[#3C5470] hover:text-[#D92329] hover:border-[#D92329]/45 flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <X size={14} weight="bold" />
          </button>
        </div>
      </div>

      {/* Scrollable Body with generous bottom breathing room so cards never feel clipped by CTA */}
      <div className="flex-1 overflow-y-auto overscroll-contain thin-scroll px-5 pt-5 pb-9 space-y-5">
        {/* Specimen Identity */}
        <div>
          <div className="flex items-baseline gap-3">
            <span
              className="font-display text-[46px] font-bold leading-none tracking-tight"
              style={{ color: gm ? gm.spectralHex : '#101E33' }}
            >
              {el.symbol}
            </span>
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#101E33] leading-tight">
                {el.zhName} · {el.name}
              </h2>
              <div className="font-mono-tech text-[12px] text-[#3C5470] mt-0.5">
                {CATEGORY_LABELS[el.category]} · {PHASE_ZH[el.phase]} · {el.mass} u
              </div>
            </div>
          </div>

          {gm && (
            <div className="mt-3.5 space-y-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[5px] text-[12px] font-semibold text-white shadow-2xs"
                  style={{ backgroundColor: gm.spectralHex }}
                >
                  <span>{gm.modelName}</span>
                  <span className="text-white/65">·</span>
                  <span className="font-mono-tech font-normal text-white/95">{gm.releaseDate}</span>
                </span>
                {rankings?.aaRank !== undefined && (
                  <span className="inline-flex items-center gap-1 font-mono-tech text-[12px] font-bold text-[#1356C8]">
                    <Trophy size={12.5} weight="fill" aria-hidden="true" />
                    AA 总榜 #{rankings.aaRank} ({rankings.aaScore})
                  </span>
                )}
                {rankings?.designRank !== undefined && (
                  <span className="inline-flex items-center gap-1 font-mono-tech text-[12px] font-bold text-[#D92329]">
                    <Palette size={12.5} weight="fill" aria-hidden="true" />
                    {rankings.designBoard === 'WebDev' ? 'WebDev 榜' : rankings.designBoard} #
                    {rankings.designRank} ({rankings.designScore})
                  </span>
                )}
              </div>
              <p className="text-[13.5px] text-[#283F5C] leading-relaxed">{gm.tagline}</p>
              {rankings && (
                <p className="text-[11.5px] text-[#506A87]">
                  榜单仅为参考，存在刷分现象，请以实际使用体验为准。
                </p>
              )}
            </div>
          )}

          {!gm && sp && (
            <div className="mt-3 space-y-1.5">
              <div className="text-[13px] font-bold text-[#1356C8]">
                {sp.hypothesisTitle} <span className="text-[#D92329]">· {sp.probability}</span>
              </div>
              <p className="text-[13.5px] text-[#283F5C] leading-relaxed">{sp.rationale}</p>
            </div>
          )}

          {!gm && !sp && (
            <p className="text-[13.5px] text-[#3C5470] mt-3 leading-relaxed">{el.chemNote}</p>
          )}
        </div>

        {/* Bohr Orbital + Electron Shell Readout */}
        <div className="p-4 rounded-[10px] bg-gradient-to-br from-[#EFF7FF] via-white to-[#FFF6F7] border border-[#D4E5F9] flex items-center justify-between gap-4">
          <BohrAtom
            symbol={el.symbol}
            atomicNumber={el.number}
            shells={el.shells}
            accentHex={accentHex}
            speedMultiplier={activeThinking?.resonanceRpm ?? 1}
            size={150}
          />
          <div className="flex-1 min-w-0 space-y-2.5">
            <div>
              <div className="text-[11px] font-medium text-[#506A87]">电子排布构型</div>
              <div className="font-mono-tech text-[14px] font-bold text-[#101E33] mt-0.5">
                {el.config}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[#506A87] mb-1">核外电子壳层</div>
              <div className="flex flex-wrap gap-1">
                {el.shells.map((cnt, idx) => (
                  <span
                    key={idx}
                    className="font-mono-tech text-[11.5px] px-1.5 py-0.5 rounded-[4px] bg-white border border-[#D4E5F9] text-[#101E33] font-semibold"
                  >
                    {SHELL_LETTERS[idx]}:{cnt}
                  </span>
                ))}
              </div>
            </div>
            {gm && (
              <div>
                <div className="text-[11px] font-medium text-[#506A87]">光谱特征色</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{
                      backgroundColor: gm.spectralHex,
                      boxShadow: `0 0 8px ${gm.spectralHex}88`,
                    }}
                  />
                  <span className="text-[12px] font-semibold text-[#101E33] truncate">
                    {gm.spectralName}
                  </span>
                </div>
                <div className="font-mono-tech text-[11.5px] text-[#3C5470] mt-0.5">
                  λ = {gm.spectralWavelength}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* GEMINI 4 RELEASED SECTIONS */}
        {gm && activeThinking && (
          <>
            {/* Interactive Thinking Level Resonator (Spacious 2-row metric layout — zero text crowding) */}
            <div className="p-4 rounded-[10px] bg-white border border-[#D4E5F9] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#101E33]">
                  <SlidersHorizontal size={15} weight="bold" className="text-[#1D7BFF]" aria-hidden="true" />
                  <span>思考深度谐振器 (Thinking Level)</span>
                </div>
                <span className="font-mono-tech text-[11.5px] font-semibold text-[#1356C8]">
                  共振 {activeThinking.resonanceRpm.toFixed(1)}×
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1 p-1 rounded-[8px] bg-[#EEF5FD] border border-[#D4E5F9]">
                {gm.thinkingLevels.map((lvl) => {
                  const isAct = lvl.level === thinkingLevel;
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      onClick={() => onThinkingLevelChange(lvl.level)}
                      className={`py-1.5 rounded-[5px] font-mono-tech text-[12px] font-semibold transition-colors duration-150 cursor-pointer ${
                        isAct
                          ? 'bg-[#132238] text-white shadow-2xs'
                          : 'text-[#3C5470] hover:text-[#101E33]'
                      }`}
                    >
                      {lvl.level}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[8px] bg-[#F5F9FF] border border-[#DCEBFC] divide-y divide-[#DCEBFC]">
                <div className="px-3 py-2.5 flex items-baseline justify-between gap-3">
                  <span className="text-[12px] font-medium text-[#506A87]">AA 智能指数</span>
                  <span
                    className="font-display text-[24px] font-bold leading-none"
                    style={{ color: gm.spectralHex }}
                  >
                    {activeThinking.intelligenceIndex}
                  </span>
                </div>
                <div className="grid grid-cols-2 divide-x divide-[#DCEBFC]">
                  <div className="px-3 py-2.5">
                    <div className="text-[11px] font-medium text-[#506A87]">响应手感</div>
                    <div className="font-mono-tech text-[12.5px] font-semibold text-[#101E33] mt-1 leading-snug">
                      {activeThinking.latencyLabel}
                    </div>
                  </div>
                  <div className="px-3 py-2.5">
                    <div className="text-[11px] font-medium text-[#506A87]">推理开销</div>
                    <div className="font-mono-tech text-[12.5px] font-semibold text-[#101E33] mt-1 leading-snug">
                      {activeThinking.relativeCost}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[12.5px] text-[#3C5470] leading-relaxed">{activeThinking.summary}</p>
            </div>

            {/* Pricing & Core Specs */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3.5 rounded-[10px] bg-white border border-[#D4E5F9]">
                <div className="text-[11px] font-medium text-[#506A87]">标准 API 报价 / 1M</div>
                <div className="font-mono-tech text-[14.5px] font-bold text-[#101E33] mt-1">
                  入 {formatUsd(gm.inputPricePerM)} · 出 {formatUsd(gm.outputPricePerM)}
                </div>
                <div className="text-[11.5px] text-[#3C5470] mt-1.5 leading-snug">{gm.cachedDiscount}</div>
              </div>
              <div className="p-3.5 rounded-[10px] bg-white border border-[#D4E5F9]">
                <div className="text-[11px] font-medium text-[#506A87]">上下文与输出上限</div>
                <div className="font-mono-tech text-[14px] font-bold text-[#101E33] mt-1">
                  {gm.contextWindow}
                </div>
                <div className="text-[11.5px] text-[#3C5470] mt-1.5 leading-snug">{gm.maxOutput}</div>
              </div>
            </div>

            {/* Benchmarks */}
            <div className="space-y-2">
              <h3 className="text-[12px] font-bold text-[#3C5470]">关键评测与实测坐标</h3>
              <div className="divide-y divide-[#E4EFFB] rounded-[10px] border border-[#D4E5F9] bg-white">
                {gm.benchmarks.map((b) => (
                  <div key={b.label} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[13px] font-semibold text-[#101E33]">{b.label}</div>
                      {b.note && <div className="text-[11.5px] text-[#506A87] mt-0.5">{b.note}</div>}
                    </div>
                    <span className="font-mono-tech text-[13px] font-bold text-[#1356C8] shrink-0">
                      {b.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Chemistry Naming Metaphor */}
            <div
              className="p-4 rounded-[10px] border border-[#D4E5F9]"
              style={{ backgroundColor: gm.spectralBg }}
            >
              <div className="font-display text-[13.5px] font-bold text-[#101E33] mb-1">
                为何命名为「{el.name} · {el.zhName}」？
              </div>
              <p className="text-[12.5px] text-[#283F5C] leading-relaxed">{gm.chemistryMetaphor}</p>
            </div>

            {/* Ideal Use Cases */}
            <div className="space-y-2">
              <h3 className="text-[12px] font-bold text-[#3C5470]">典型适用场景</h3>
              <ul className="space-y-1.5 text-[12.5px] text-[#283F5C]">
                {gm.idealFor.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                      style={{ backgroundColor: gm.spectralHex }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {/* SPECULATIVE SLOT DETAILS */}
        {!gm && sp && (
          <div className="p-4 rounded-[10px] bg-[#F5F9FF] border border-dashed border-[#2B87FF]/75 space-y-2">
            <div className="font-display text-[14px] font-bold text-[#101E33]">
              推演模型定位：{sp.archetype}
            </div>
            <div className="text-[13px] text-[#283F5C]">
              <strong>预测生态角色：</strong>
              {sp.predictedRole}
            </div>
            <div className="pt-2 border-t border-[#D4E5F9] text-[12px] text-[#506A87]">
              Google 官方尚未发布该元素模型，此槽位仅根据元素周期规律与社区讨论进行前瞻标注。
            </div>
          </div>
        )}

        {/* STANDARD ELEMENT ADDITIONAL METADATA */}
        {!gm && (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3.5 rounded-[10px] bg-white border border-[#D4E5F9]">
              <div className="text-[11px] font-medium text-[#506A87]">周期表坐标</div>
              <div className="font-mono-tech text-[13.5px] font-bold text-[#101E33] mt-1">
                第 {el.row <= 7 ? el.row : el.row === 8 ? '6 (镧系)' : '7 (锕系)'} 周期 · 第 {el.col} 列
              </div>
            </div>
            <div className="p-3.5 rounded-[10px] bg-white border border-[#D4E5F9]">
              <div className="text-[11px] font-medium text-[#506A87]">相对原子质量</div>
              <div className="font-mono-tech text-[13.5px] font-bold text-[#101E33] mt-1">
                {el.mass} u
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Drawer Footer CTA with clean top elevation */}
      {gm && compoundUnitId && (
        <div className="px-5 py-3.5 border-t border-[#D4E5F9] bg-white/95 shadow-[0_-8px_20px_rgba(16,30,51,0.05)] shrink-0">
          <button
            type="button"
            onClick={() => onAddCompoundUnit(compoundUnitId)}
            className="w-full h-10 rounded-[8px] bg-[#132238] hover:bg-[#1D7BFF] text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 active:translate-y-[1px] cursor-pointer shadow-[0_6px_16px_rgba(16,30,51,0.18)]"
          >
            <Flask size={15} weight="bold" aria-hidden="true" />
            <span>将 {el.symbol} ({gm.modelName}) 加入分子合成台</span>
          </button>
        </div>
      )}
    </>
  );
}

interface AtlasBodyProps {
  model: AtlasModel;
  onClose: () => void;
  onJumpToElement: (elementNumber: number) => void;
  onAddCompoundUnit: (unitId: string) => void;
}

function AtlasInspectorBody({
  model,
  onClose,
  onJumpToElement,
  onAddCompoundUnit,
}: AtlasBodyProps) {
  const rankings = RANKINGS_BY_MODEL_ID[model.id];
  const metricRows = [
    { label: '推理深度', val: model.metrics.intelligence },
    { label: '执行速度', val: model.metrics.speed },
    { label: 'Token 性价比', val: model.metrics.value },
    { label: 'Agent 工具闭环', val: model.metrics.agentic },
  ];

  return (
    <>
      <div
        className="h-1 w-full shrink-0"
        style={{ background: `linear-gradient(90deg, ${model.accentHex} 0%, #60B2FF 60%, #D92329 100%)` }}
      />
      <div className="px-5 py-3 border-b border-[#D4E5F9] bg-white/85 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: model.accentHex }}
          />
          <span className="font-mono-tech text-[12px] font-semibold text-[#3C5470] truncate">
            {model.lab} · {model.atomicTag}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭检视面板"
          className="w-7.5 h-7.5 rounded-[6px] border border-[#D4E5F9] bg-white text-[#3C5470] hover:text-[#D92329] hover:border-[#D92329]/45 flex items-center justify-center transition-colors duration-150 cursor-pointer"
        >
          <X size={14} weight="bold" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain thin-scroll px-5 pt-5 pb-9 space-y-5">
        <div className="flex items-start gap-3.5">
          <div
            className="w-16 h-16 rounded-[9px] bg-white border border-[#D4E5F9] flex flex-col items-center justify-center shrink-0 shadow-xs"
            style={{ borderLeftWidth: '4px', borderLeftColor: model.accentHex }}
          >
            <span className="font-mono-tech text-[10.5px] text-[#506A87] leading-none">
              {model.atomicTag}
            </span>
            <span className="font-display text-[26px] font-bold text-[#101E33] leading-tight">
              {model.symbol}
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-[21px] font-bold text-[#101E33] leading-tight">
              {model.name}
            </h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="font-mono-tech text-[12px] text-[#3C5470]">
                {model.lab} · {model.releaseWindow}
              </span>
              {model.openWeight && (
                <span className="inline-flex items-center gap-1 text-[11.5px] text-[#1356C8] font-semibold">
                  <LockOpen size={12} weight="bold" aria-hidden="true" />
                  开放权重
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-[13.5px] text-[#283F5C] leading-relaxed">{model.tagline}</p>

        {rankings && (rankings.aaRank !== undefined || rankings.designRank !== undefined) && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-3 flex-wrap">
              {rankings.aaRank !== undefined && (
                <span className="inline-flex items-center gap-1 font-mono-tech text-[12.5px] font-bold text-[#1356C8]">
                  <Trophy size={13} weight="fill" aria-hidden="true" />
                  AA 总榜 #{rankings.aaRank} · {rankings.aaScore} ({rankings.aaTier})
                </span>
              )}
              {rankings.designRank !== undefined && (
                <span className="inline-flex items-center gap-1 font-mono-tech text-[12.5px] font-bold text-[#D92329]">
                  <Palette size={13} weight="fill" aria-hidden="true" />
                  {rankings.designBoard === 'WebDev' ? 'WebDev 榜' : rankings.designBoard} #
                  {rankings.designRank} · {rankings.designScore} Elo
                </span>
              )}
            </div>
            <p className="text-[11.5px] text-[#506A87]">
              榜单仅为参考，存在刷分现象，请以实际使用体验为准。
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3.5 rounded-[10px] bg-white border border-[#D4E5F9]">
            <div className="text-[11px] font-medium text-[#506A87]">上下文窗口</div>
            <div className="font-mono-tech text-[15.5px] font-bold text-[#101E33] mt-1">
              {model.contextWindow}
            </div>
          </div>
          <div className="p-3.5 rounded-[10px] bg-white border border-[#D4E5F9]">
            <div className="text-[11px] font-medium text-[#506A87]">参考 API 报价 / 1M</div>
            <div className="font-mono-tech text-[14px] font-bold text-[#101E33] mt-1">
              {formatPricePair(model.inputPricePerM, model.outputPricePerM, { compact: true, fallback: '自托管部署' })}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-[10px] bg-[#F5F9FF] border border-[#D4E5F9] space-y-2.5">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#101E33]">
            <Lightning size={15} weight="bold" className="text-[#1D7BFF]" aria-hidden="true" />
            <span>四维工程能力画像</span>
          </div>
          {metricRows.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#3C5470]">{row.label}</span>
                <span className="font-mono-tech font-bold text-[#101E33]">{row.val} / 100</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#DCEBFC] overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-300 ease-out"
                  style={{ width: `${row.val}%`, backgroundColor: model.accentHex }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <h3 className="text-[12px] font-bold text-[#3C5470]">核心专长与合成角色</h3>
          <ul className="space-y-1.5 text-[12.5px] text-[#283F5C]">
            {model.strengths.map((s) => (
              <li key={s} className="flex items-start gap-2">
                <span
                  className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                  style={{ backgroundColor: model.accentHex }}
                  aria-hidden="true"
                />
                <span>{s}</span>
              </li>
            ))}
          </ul>
          <div className="pt-1 text-[12.5px] text-[#3C5470]">
            多 Agent 推荐分工：<strong className="text-[#101E33]">{model.compoundRole}</strong>
          </div>
        </div>

        {model.linkedElementNumber && (
          <button
            type="button"
            onClick={() => onJumpToElement(model.linkedElementNumber!)}
            className="w-full py-2.5 px-3 rounded-[8px] bg-white border border-[#BBD6F5] hover:border-[#1D7BFF] text-[13px] font-semibold text-[#1356C8] flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
          >
            <Atom size={15} weight="bold" aria-hidden="true" />
            <span>前往 IUPAC 118 元素坐标检视化学属性</span>
          </button>
        )}
      </div>

      <div className="px-5 py-3.5 border-t border-[#D4E5F9] bg-white/95 shadow-[0_-8px_20px_rgba(16,30,51,0.05)] shrink-0">
        <button
          type="button"
          onClick={() => onAddCompoundUnit(model.id)}
          className="w-full h-10 rounded-[8px] bg-[#132238] hover:bg-[#1D7BFF] text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 active:translate-y-[1px] cursor-pointer shadow-[0_6px_16px_rgba(16,30,51,0.18)]"
        >
          <Plus size={15} weight="bold" aria-hidden="true" />
          <span>将 {model.symbol} ({model.name}) 加入分子合成台</span>
        </button>
      </div>
    </>
  );
}
