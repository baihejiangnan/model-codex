import { useMemo, useRef, useState } from 'react';
import { Cards, Plus, Sparkle } from '@phosphor-icons/react';
import { CATEGORY_LABELS, ELEMENTS_118 } from '../data/elements118';
import {
  GEMINI_CONSTELLATION_ORDER,
  GEMINI_MODEL_BY_NUMBER,
  GEMINI_MODELS,
  SPECULATIVE_BY_NUMBER,
} from '../data/geminiModels';
import type { ChemicalElement, HeatmapLens } from '../types/periodic';
import { formatPricePair } from '../utils/format';

interface PeriodicTableViewProps {
  lens: HeatmapLens;
  onLensChange: (lens: HeatmapLens) => void;
  searchQuery: string;
  selectedElementNumber: number | null;
  onSelectElement: (num: number) => void;
  onAddCompoundUnit: (unitId: string) => void;
  onOpenCardDeck: () => void;
  constellationActive: boolean;
  onToggleConstellation: () => void;
  constellationCycle: number;
}

const PERIODIC_LENSES: { id: HeatmapLens; label: string }[] = [
  { id: 'default', label: '光谱' },
  { id: 'intelligence', label: '推理' },
  { id: 'speed', label: '速度' },
  { id: 'value', label: '性价比' },
  { id: 'mass', label: '原子量' },
];

function getCompoundUnitIdForElement(num: number): string | null {
  if (num === 1) return 'gemini-h';
  if (num === 6) return 'gemini-c';
  if (num === 10) return 'gemini-ne';
  if (num === 18) return 'gemini-ar';
  return null;
}

function getLensMetricValue(el: ChemicalElement, lens: HeatmapLens): number | null {
  if (lens === 'default') return null;
  if (lens === 'mass') {
    const parsed = parseFloat(el.mass.replace(/[()]/g, ''));
    if (Number.isNaN(parsed)) return null;
    return Math.min(100, Math.round((parsed / 294) * 100));
  }
  const model = GEMINI_MODEL_BY_NUMBER[el.number];
  if (!model) return null;
  if (lens === 'intelligence') return model.metrics.intelligence;
  if (lens === 'speed') return model.metrics.speed;
  if (lens === 'value') return model.metrics.value;
  return null;
}

export function PeriodicTableView({
  lens,
  onLensChange,
  searchQuery,
  selectedElementNumber,
  onSelectElement,
  onAddCompoundUnit,
  onOpenCardDeck,
  constellationActive,
  onToggleConstellation,
  constellationCycle,
}: PeriodicTableViewProps) {
  const [hoveredNumber, setHoveredNumber] = useState<number | null>(null);
  const scrollWrapRef = useRef<HTMLDivElement>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const mainElements = useMemo(
    () => ELEMENTS_118.filter((el) => el.row <= 7),
    [],
  );
  const fBlockElements = useMemo(
    () => ELEMENTS_118.filter((el) => el.row >= 8),
    [],
  );

  const previewElement = useMemo(() => {
    const targetNum = hoveredNumber ?? selectedElementNumber ?? 10;
    return ELEMENTS_118.find((e) => e.number === targetNum) ?? ELEMENTS_118[0];
  }, [hoveredNumber, selectedElementNumber]);

  const previewGemini = GEMINI_MODEL_BY_NUMBER[previewElement.number];
  const previewSpeculative = SPECULATIVE_BY_NUMBER[previewElement.number];

  const isMatch = (el: ChemicalElement): boolean => {
    if (!normalizedQuery) return true;
    const gm = GEMINI_MODEL_BY_NUMBER[el.number];
    const sp = SPECULATIVE_BY_NUMBER[el.number];
    const haystack = [
      String(el.number),
      el.symbol,
      el.name,
      el.zhName,
      CATEGORY_LABELS[el.category],
      gm?.modelName ?? '',
      gm?.tierLabel ?? '',
      sp?.hypothesisTitle ?? '',
      sp?.archetype ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  };

  // Constellation SVG coordinates strictly sharing the 18x7 grid system
  const constellationPoints = useMemo(() => {
    return GEMINI_CONSTELLATION_ORDER.map((num) => {
      const el = ELEMENTS_118.find((e) => e.number === num)!;
      const gm = GEMINI_MODEL_BY_NUMBER[num]!;
      const x = el.col * 100 - 14;
      const y = (el.row - 1) * 100 + 16;
      return { num, symbol: el.symbol, x, y, color: gm.spectralHex, col: el.col, row: el.row };
    });
  }, []);

  const constellationPathD = useMemo(() => {
    if (constellationPoints.length < 4) return '';
    const [h, c, ne, ar] = constellationPoints;
    return `M ${h.x} ${h.y} L ${h.x} 6 L ${c.x} 6 L ${c.x} ${c.y} L ${ne.x} ${ne.y} L ${ar.x} ${ar.y}`;
  }, [constellationPoints]);

  const scrollToRegion = (fraction: number) => {
    const el = scrollWrapRef.current;
    if (!el) return;
    el.scrollTo({ left: Math.max(0, (el.scrollWidth - el.clientWidth) * fraction), behavior: 'smooth' });
  };

  const renderTile = (el: ChemicalElement, gridRowOverride?: number) => {
    const gm = GEMINI_MODEL_BY_NUMBER[el.number];
    const sp = SPECULATIVE_BY_NUMBER[el.number];
    const selected = selectedElementNumber === el.number;
    const matched = isMatch(el);
    const dimmed = normalizedQuery.length > 0 && !matched;
    const lensValue = getLensMetricValue(el, lens);
    const unitId = getCompoundUnitIdForElement(el.number);

    let tileClasses =
      'group relative flex flex-col justify-between text-left rounded-[7px] transition-[transform,box-shadow,border-color,background-color,opacity] duration-150 ease-out cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D7BFF] min-h-[60px] lg:min-h-[64px] p-1.5 ';

    if (gm) {
      tileClasses +=
        'specimen-crystal border border-white hover:-translate-y-[2px] z-10 ';
    } else if (sp) {
      tileClasses += 'speculative-reticle hover:-translate-y-[1px] ';
    } else {
      tileClasses += 'tile-ice-pane ';
    }

    if (selected) {
      tileClasses += 'ring-2 ring-[#1D7BFF] ring-offset-1 ring-offset-white/90 z-20 ';
    }
    if (dimmed) {
      tileClasses += 'opacity-20 grayscale ';
    }

    return (
      <div
        key={el.number}
        role="button"
        tabIndex={0}
        onClick={() => onSelectElement(el.number)}
        onKeyDown={(e) => {
          // 仅响应容器自身的按键，避免截走内层「加入合成台」按钮的原生激活
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onSelectElement(el.number);
          }
        }}
        onMouseEnter={() => setHoveredNumber(el.number)}
        onFocus={() => setHoveredNumber(el.number)}
        style={{
          gridColumn: el.col,
          gridRow: gridRowOverride ?? el.row,
          ...(gm
            ? {
                boxShadow: `inset 0 1px 0 rgba(255,255,255,1), 0 5px 16px ${gm.spectralHex}24`,
              }
            : {}),
        }}
        className={tileClasses}
        aria-label={`${el.number} 号元素 ${el.zhName} ${el.name}${gm ? `，已发布 ${gm.modelName}` : sp ? `，推演槽位 ${sp.hypothesisTitle}` : ''}`}
      >
        {/* Released Gemini 4 miniature double-framed crystal trim */}
        {gm && (
          <>
            <span
              className="pointer-events-none absolute inset-[2px] rounded-[5px] border"
              style={{ borderColor: `${gm.spectralHex}36` }}
              aria-hidden="true"
            />
            <span
              className="absolute left-0 top-1.5 bottom-1.5 w-[3.5px] rounded-r-full"
              style={{
                backgroundColor: gm.spectralHex,
                boxShadow: `0 0 8px ${gm.spectralHex}80`,
              }}
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute inset-0 rounded-[7px] opacity-[0.10]"
              style={{
                background: `linear-gradient(135deg, ${gm.spectralHex} 0%, transparent 64%)`,
              }}
              aria-hidden="true"
            />
          </>
        )}

        {/* Top Row: Atomic Number + Quick Add / Speculative Marker */}
        <div className="relative z-10 flex items-start justify-between gap-0.5 pl-0.5">
          <span
            className={`font-mono-tech text-[10px] leading-none font-semibold ${
              gm ? 'text-[#101E33]' : sp ? 'text-[#1356C8]' : 'text-[#4B6584]'
            }`}
          >
            {el.number}
          </span>

          {gm && unitId ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddCompoundUnit(unitId);
              }}
              title={`将 ${gm.modelName} 加入分子合成台`}
              aria-label={`将 ${gm.modelName} 加入分子合成台`}
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-[opacity,background-color] duration-150 -mt-0.5 -mr-0.5 w-4 h-4 rounded-[4px] bg-[#1D7BFF] text-white flex items-center justify-center hover:bg-[#D92329] cursor-pointer shadow-xs"
            >
              <Plus size={10} weight="bold" />
            </button>
          ) : sp ? (
            <span
              className="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-[#1D7BFF] to-[#D92329] mt-0.5"
              title="社区推演槽位"
              aria-hidden="true"
            />
          ) : null}
        </div>

        {/* Center: Element Symbol & Chinese Name */}
        <div className="relative z-10 pl-0.5 my-auto">
          <div
            className={`font-display leading-none tracking-tight ${
              gm
                ? 'text-[18px] lg:text-[20px] font-bold text-[#101E33]'
                : sp
                  ? 'text-[14.5px] lg:text-[15.5px] font-bold text-[#153154]'
                  : 'text-[13.5px] lg:text-[14.5px] font-semibold text-[#1E3450]'
            }`}
          >
            {el.symbol}
          </div>
          <div
            className={`mt-0.5 truncate leading-tight ${
              gm
                ? 'text-[10px] font-semibold text-[#2C4666]'
                : 'text-[9.5px] font-medium text-[#466180]'
            }`}
          >
            {el.zhName}
          </div>
        </div>

        {/* Orthogonal Heatmap Gauge (Bottom 3px track) */}
        {lens !== 'default' && (
          <div className="relative z-10 mt-1 h-[3px] w-full rounded-full bg-[#DCE9F8] overflow-hidden">
            {lensValue !== null && (
              <div
                className="h-full rounded-full transition-[width] duration-300 ease-out"
                style={{
                  width: `${lensValue}%`,
                  backgroundColor: gm ? gm.spectralHex : '#1D7BFF',
                }}
              />
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-3 pb-16">
      {/* Narrow-desktop/tablet quick region jump */}
      <div className="flex lg:hidden items-center justify-between gap-2 mb-2.5 px-1">
        <span className="text-[12px] font-semibold text-[#101E33]">
          左右滑动浏览 18 列完整周期表
        </span>
        <div className="inline-flex items-center gap-1">
          {[
            { label: '轻元素 (H)', pos: 0 },
            { label: '过渡金属', pos: 0.48 },
            { label: '稀有气体 (Ne/Ar)', pos: 1 },
          ].map((reg) => (
            <button
              key={reg.label}
              type="button"
              onClick={() => scrollToRegion(reg.pos)}
              className="px-2.5 py-1 rounded-[6px] bg-white/92 border border-[#D4E5F9] text-[11.5px] font-semibold text-[#101E33] shadow-2xs cursor-pointer"
            >
              {reg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 18-column Periodic Table Scroll Container */}
      <div ref={scrollWrapRef} className="overflow-x-auto thin-scroll pb-2">
        <div className="min-w-[960px] lg:min-w-0">
          {/* Group Column Indices (1..18) */}
          <div
            className="grid gap-1 mb-1 px-0.5"
            style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
            aria-hidden="true"
          >
            {Array.from({ length: 18 }).map((_, i) => {
              const groupNum = i + 1;
              const isGeminiGroup = groupNum === 1 || groupNum === 14 || groupNum === 18;
              return (
                <div
                  key={groupNum}
                  className={`font-mono-tech text-center text-[11px] ${
                    isGeminiGroup
                      ? 'text-[#1356C8] font-bold'
                      : 'text-[#4B6584] font-medium'
                  }`}
                >
                  {groupNum}
                </div>
              );
            })}
          </div>

          {/* Primary 18x7 IUPAC Grid + Constellation Overlay */}
          <div className="relative">
            <div
              className="grid gap-1"
              style={{
                gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
                gridTemplateRows: 'repeat(7, minmax(62px, auto))',
              }}
            >
              {/* Central Specimen Telemetry Stage (cols 3..12, rows 1..3) */}
              <div
                style={{ gridColumn: '3 / 13', gridRow: '1 / 4' }}
                className="glass-stage rounded-[12px] px-4 py-3 lg:px-5 lg:py-3.5 flex flex-col justify-between overflow-hidden"
              >
                {/* Top Control Bar: Released Gemini 4 Quick-Select + Optical Lens + Constellation */}
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#C6DCF7]/70 overflow-hidden">
                  <div className="flex items-center gap-1.5 flex-nowrap min-w-0">
                    <span className="hidden xl:inline text-[11.5px] font-bold text-[#1356C8] mr-0.5 shrink-0">
                      Gemini 4
                    </span>
                    {GEMINI_MODELS.map((gm) => {
                      const el = ELEMENTS_118.find((e) => e.number === gm.elementNumber)!;
                      const isSel = selectedElementNumber === gm.elementNumber;
                      return (
                        <button
                          key={gm.elementNumber}
                          type="button"
                          onClick={() => onSelectElement(gm.elementNumber)}
                          onMouseEnter={() => setHoveredNumber(gm.elementNumber)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-[6px] text-[12px] font-semibold border transition-[background-color,border-color,color] duration-150 cursor-pointer shrink-0 ${
                            isSel
                              ? 'bg-[#132238] text-white border-[#132238] shadow-xs'
                              : 'bg-white/95 text-[#101E33] border-[#D4E5F9] hover:border-[#1D7BFF] hover:bg-white'
                          }`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: gm.spectralHex }}
                          />
                          <span className="font-display font-bold">{el.symbol}</span>
                          <span className={`hidden 2xl:inline ${isSel ? 'text-white/85' : 'text-[#3C5470]'}`}>
                            {el.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Local Optical Lens & G-Resonance */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div
                      className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[#EEF5FD] border border-[#D4E5F9]"
                      role="group"
                      aria-label="周期表光谱透镜"
                    >
                      {PERIODIC_LENSES.map((opt) => {
                        const active = lens === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onLensChange(opt.id)}
                            className={`px-2 py-0.5 rounded-[5px] text-[11.5px] font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                              active
                                ? 'bg-[#132238] text-white'
                                : 'text-[#3C5470] hover:text-[#101E33]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={onToggleConstellation}
                      title="按 G 触发 Gemini 4 元素坐标连线脉冲"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[11.5px] font-semibold border transition-[background-color,border-color,color] duration-150 whitespace-nowrap cursor-pointer ${
                        constellationActive
                          ? 'bg-[#D92329] text-white border-[#D92329]'
                          : 'bg-white/95 text-[#101E33] border-[#D4E5F9] hover:border-[#1D7BFF]'
                      }`}
                    >
                      <Sparkle
                        size={12}
                        weight={constellationActive ? 'fill' : 'bold'}
                        className={constellationActive ? 'text-white' : 'text-[#D92329]'}
                        aria-hidden="true"
                      />
                      <span>共振</span>
                      <kbd
                        className={`font-mono-tech text-[10px] px-1 rounded ${
                          constellationActive ? 'bg-white/20 text-white' : 'bg-[#EAF3FF] text-[#1356C8]'
                        }`}
                      >
                        G
                      </kbd>
                    </button>
                  </div>
                </div>

                {/* Middle: Spacious Specimen Preview (No redundant thumbnail — full breathing room for typography) */}
                <div className="flex items-center justify-between gap-4 my-auto py-1.5">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    {/* Miniature Porcelain Specimen Badge */}
                    <button
                      type="button"
                      onClick={() => onSelectElement(previewElement.number)}
                      className="relative w-[68px] h-[82px] rounded-[9px] p-[3px] foil-card-shell shrink-0 cursor-pointer hover:scale-[1.03] transition-transform duration-150"
                      title="点击展开完整电子轨道检视面板"
                    >
                      <div
                        className="relative w-full h-full rounded-[6px] border flex flex-col items-center justify-between py-1.5 px-1 overflow-hidden"
                        style={{
                          borderColor: `${previewGemini?.spectralHex ?? '#1D7BFF'}44`,
                          background: `linear-gradient(150deg, ${previewGemini?.spectralHex ?? '#1D7BFF'}16 0%, #FFFFFF 58%, #FFF6F7 100%)`,
                        }}
                      >
                        <span className="font-mono-tech text-[10px] font-bold text-[#3C5470] leading-none">
                          Z={previewElement.number}
                        </span>
                        <span
                          className="font-display text-[25px] font-bold leading-none"
                          style={{ color: previewGemini?.spectralHex ?? '#101E33' }}
                        >
                          {previewElement.symbol}
                        </span>
                        <span className="text-[10px] font-semibold text-[#101E33] leading-none truncate max-w-full">
                          {previewElement.zhName}
                        </span>
                      </div>
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2.5 flex-wrap">
                        <h2 className="font-display text-[19px] lg:text-[21px] font-bold tracking-[-0.02em] text-[#101E33] leading-tight">
                          {previewGemini
                            ? previewGemini.modelName
                            : previewSpeculative
                              ? previewSpeculative.hypothesisTitle
                              : `${previewElement.zhName} · ${previewElement.name}`}
                        </h2>
                        <span className="font-mono-tech text-[12px] font-semibold text-[#1356C8]">
                          {previewGemini
                            ? previewGemini.verticalSeal
                            : previewSpeculative
                              ? `${previewSpeculative.probability} · ${previewSpeculative.archetype}`
                              : `${CATEGORY_LABELS[previewElement.category]} · ${previewElement.config}`}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#3C5470] mt-1.5 line-clamp-2 leading-relaxed max-w-[62ch]">
                        {previewGemini
                          ? previewGemini.tagline
                          : previewSpeculative
                            ? previewSpeculative.rationale
                            : previewElement.chemNote}
                      </p>
                    </div>
                  </div>

                  {/* Right Telemetry + Single Focused CTA */}
                  <div className="hidden xl:flex flex-col items-end justify-center gap-2 shrink-0 pl-5 border-l border-[#C6DCF7]/70">
                    {previewGemini ? (
                      <div className="text-right">
                        <div className="font-mono-tech text-[11px] font-medium text-[#506A87]">
                          {previewGemini.spectralWavelength} · 报价 / 1M
                        </div>
                        <div className="font-mono-tech text-[14px] font-bold text-[#101E33] mt-0.5">
                          {formatPricePair(previewGemini.inputPricePerM, previewGemini.outputPricePerM)}
                        </div>
                      </div>
                    ) : (
                      <div className="text-right">
                        <div className="font-mono-tech text-[11px] font-medium text-[#506A87]">相对原子质量</div>
                        <div className="font-mono-tech text-[14px] font-bold text-[#101E33] mt-0.5">
                          {previewElement.mass} u
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={onOpenCardDeck}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] bg-[#D92329] hover:bg-[#B81D22] text-white text-[12px] font-semibold transition-colors duration-150 cursor-pointer shadow-xs whitespace-nowrap"
                    >
                      <Cards size={13} weight="bold" aria-hidden="true" />
                      <span>浏览 3D 典藏卡组</span>
                    </button>
                  </div>
                </div>

                {/* Bottom Legend Row */}
                {constellationActive ? (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C6DCF7]/70 text-[12px] text-[#101E33] whitespace-nowrap overflow-hidden">
                    <div className="flex items-center gap-1.5 min-w-0 truncate">
                      <Sparkle size={13} weight="fill" className="text-[#D92329] shrink-0" aria-hidden="true" />
                      <strong className="shrink-0">光轨共振：</strong>
                      <span className="font-mono-tech font-semibold text-[#1356C8] shrink-0">
                        H(1,1) → C(14,2) → Ne(18,2) → Ar(18,3)
                      </span>
                      <span className="hidden xl:inline text-[#3C5470] truncate">
                        · 轻非金属与第 18 族稀有气体对角带
                      </span>
                    </div>
                    <span className="font-mono-tech text-[11.5px] text-[#D92329] font-semibold shrink-0">
                      按 G 关闭
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C6DCF7]/70 text-[11.5px] text-[#3C5470] whitespace-nowrap">
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-white border border-[#D4E5F9] border-l-[3px] border-l-[#D92329]" />
                        已发布 (4)
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-white border border-[#2B87FF]" />
                        推演槽位 (9)
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-white/85 border border-[#C6DCF7]" />
                        IUPAC 元素 (105)
                      </span>
                    </div>
                    <span className="hidden lg:inline font-mono-tech text-[11.5px] text-[#506A87] shrink-0">
                      点击检视轨道 · ← → 切换 · G 共振 · V 光幕
                    </span>
                  </div>
                )}
              </div>

              {/* All main-table chemical elements (rows 1..7) */}
              {mainElements.map((el) => renderTile(el))}

              {/* Lanthanide / Actinide placeholder indices at (6,3) and (7,3) */}
              <div
                style={{ gridColumn: 3, gridRow: 6 }}
                className="flex flex-col items-center justify-center rounded-[7px] border border-dashed border-[#8ABAF4] bg-white/62 text-[#3C5470] select-none"
              >
                <span className="font-mono-tech text-[10.5px] font-semibold">57–71</span>
                <span className="text-[10px] font-medium">镧系</span>
              </div>
              <div
                style={{ gridColumn: 3, gridRow: 7 }}
                className="flex flex-col items-center justify-center rounded-[7px] border border-dashed border-[#8ABAF4] bg-white/62 text-[#3C5470] select-none"
              >
                <span className="font-mono-tech text-[10.5px] font-semibold">89–103</span>
                <span className="text-[10px] font-medium">锕系</span>
              </div>
            </div>

            {/* G-Key Constellation Resonance SVG Overlay */}
            {constellationActive && (
              <svg
                key={constellationCycle}
                viewBox="0 0 1800 700"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full z-30 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="constellation-beam" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1356C8" />
                    <stop offset="55%" stopColor="#1D7BFF" />
                    <stop offset="82%" stopColor="#D92329" />
                    <stop offset="100%" stopColor="#B91C1C" />
                  </linearGradient>
                </defs>

                <path
                  d={constellationPathD}
                  pathLength={1}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.95"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="constellation-path"
                />
                <path
                  d={constellationPathD}
                  pathLength={1}
                  fill="none"
                  stroke="url(#constellation-beam)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="constellation-path"
                />
                {constellationPoints.map((pt, idx) => (
                  <g key={pt.num}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="11"
                      fill={pt.color}
                      fillOpacity="0.22"
                      stroke={pt.color}
                      strokeWidth="1.8"
                    />
                    <circle cx={pt.x} cy={pt.y} r="4" fill="#FFFFFF" stroke={pt.color} strokeWidth="2.2" />
                    <rect
                      x={pt.x - 14}
                      y={pt.y - 29}
                      width="28"
                      height="15"
                      rx="4"
                      fill={idx === 2 ? '#D92329' : '#132238'}
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 18.5}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill="#FFFFFF"
                      className="font-mono-tech"
                    >
                      0{idx + 1}
                    </text>
                  </g>
                ))}
              </svg>
            )}
          </div>

          {/* F-Block (Lanthanides Row 8 & Actinides Row 9) */}
          <div className="mt-3 pt-2.5 border-t border-[#C6DCF7]/75">
            <div
              className="grid gap-1"
              style={{
                gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
                gridTemplateRows: 'repeat(2, minmax(60px, auto))',
              }}
            >
              <div
                style={{ gridColumn: '1 / 3', gridRow: 1 }}
                className="flex items-center justify-end pr-3 text-[11.5px] font-semibold text-[#3C5470] select-none"
              >
                <span className="font-mono-tech">57–71</span>
                <span className="ml-1.5">镧系</span>
              </div>
              <div
                style={{ gridColumn: '1 / 3', gridRow: 2 }}
                className="flex items-center justify-end pr-3 text-[11.5px] font-semibold text-[#3C5470] select-none"
              >
                <span className="font-mono-tech">89–103</span>
                <span className="ml-1.5">锕系</span>
              </div>
              {fBlockElements.map((el) => renderTile(el, el.row - 7))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
