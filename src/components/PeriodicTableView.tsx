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
      'group relative flex flex-col justify-between text-left rounded-[6px] transition-all duration-150 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D7BFF] min-h-[58px] lg:min-h-[64px] p-1.5 ';

    if (gm) {
      tileClasses +=
        'specimen-crystal border border-white hover:-translate-y-[2px] z-10 ';
    } else if (sp) {
      tileClasses += 'speculative-reticle hover:-translate-y-[1px] ';
    } else {
      tileClasses += 'tile-ice-pane ';
    }

    if (selected) {
      tileClasses += 'ring-2 ring-[#1D7BFF] ring-offset-1 ring-offset-white/80 z-20 ';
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
          if (e.key === 'Enter' || e.key === ' ') {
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
                boxShadow: `inset 0 1px 0 rgba(255,255,255,1), 0 5px 16px ${gm.spectralHex}26`,
              }
            : {}),
        }}
        className={tileClasses}
        aria-label={`${el.number} 号元素 ${el.zhName} ${el.name}${gm ? `，已发布 ${gm.modelName}` : sp ? `，推演槽位 ${sp.hypothesisTitle}` : ''}`}
      >
        {/* Released Gemini 4 miniature double-framed foil trim + spectral crystal bar */}
        {gm && (
          <>
            <span
              className="pointer-events-none absolute inset-[2px] rounded-[4px] border"
              style={{ borderColor: `${gm.spectralHex}36` }}
              aria-hidden="true"
            />
            <span
              className="absolute left-0 top-1.5 bottom-1.5 w-[3.5px] rounded-r-full"
              style={{
                backgroundColor: gm.spectralHex,
                boxShadow: `0 0 10px ${gm.spectralHex}99`,
              }}
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute inset-0 rounded-[6px] opacity-[0.11]"
              style={{
                background: `linear-gradient(135deg, ${gm.spectralHex} 0%, transparent 64%)`,
              }}
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute bottom-1 right-1 w-1 h-1 rotate-45"
              style={{ backgroundColor: gm.spectralHex }}
              aria-hidden="true"
            />
          </>
        )}

        {/* Top Row: Atomic Number + Quick Add / Speculative Gem */}
        <div className="relative z-10 flex items-start justify-between gap-0.5 pl-0.5">
          <span
            className={`font-mono-tech text-[9.5px] leading-none font-semibold ${
              gm ? 'text-[#132238]' : sp ? 'text-[#1D7BFF]' : 'text-[#5C7696]'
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
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity -mt-0.5 -mr-0.5 w-4 h-4 rounded-[4px] bg-[#1D7BFF] text-white flex items-center justify-center hover:bg-[#E0282E] cursor-pointer shadow-xs"
            >
              <Plus size={10} weight="bold" />
            </button>
          ) : sp ? (
            <span
              className="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-[#1D7BFF] to-[#E0282E] mt-0.5"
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
                ? 'text-[17px] lg:text-[19px] font-bold text-[#132238]'
                : sp
                  ? 'text-[14px] lg:text-[15px] font-bold text-[#1F3A5F]'
                  : 'text-[13px] lg:text-[14px] font-semibold text-[#2A4261]'
            }`}
          >
            {el.symbol}
          </div>
          <div
            className={`mt-0.5 truncate leading-tight ${
              gm
                ? 'text-[9.5px] font-semibold text-[#334E70]'
                : 'text-[9px] font-medium text-[#5C7696]'
            }`}
          >
            {el.zhName}
          </div>
        </div>

        {/* Orthogonal Heatmap Gauge (Bottom 3px track ONLY) */}
        {lens !== 'default' && (
          <div className="relative z-10 mt-1 h-[3px] w-full rounded-full bg-[#DCE9F8] overflow-hidden">
            {lensValue !== null && (
              <div
                className="h-full rounded-full transition-all duration-300"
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
      {/* Mobile-only quick region jump */}
      <div className="flex lg:hidden items-center justify-between gap-2 mb-2.5 px-1">
        <span className="text-[11px] font-semibold text-[#132238]">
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
              className="px-2 py-1 rounded-[5px] bg-white/85 border border-white text-[10.5px] font-semibold text-[#132238] shadow-2xs"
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
                  className={`font-mono-tech text-center text-[10px] ${
                    isGeminiGroup
                      ? 'text-[#1D7BFF] font-bold'
                      : 'text-[#5C7696]/85 font-medium'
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
                gridTemplateRows: 'repeat(7, minmax(60px, auto))',
              }}
            >
              {/* Central Frosted Ice-Glass Key-Visual Telemetry Stage (cols 3..12, rows 1..3) */}
              <div
                style={{ gridColumn: '3 / 13', gridRow: '1 / 4' }}
                className="glass-stage rounded-[10px] px-3.5 py-2.5 lg:px-4.5 lg:py-3 flex flex-col justify-between overflow-hidden"
              >
                {/* Top Strip: Released Gemini 4 Quick-Select + Local Lens Switcher & G-Resonance */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#BBD6F5]/45 overflow-hidden">
                  <div className="flex items-center gap-1 flex-nowrap min-w-0">
                    <span className="hidden xl:inline font-mono-tech text-[9.5px] font-bold text-[#1D7BFF] mr-0.5 shrink-0">
                      GEMINI 4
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
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[5px] text-[10.5px] font-semibold border transition-colors cursor-pointer shrink-0 ${
                            isSel
                              ? 'bg-[#132238] text-white border-[#132238] shadow-xs'
                              : 'bg-white/88 text-[#132238] border-white hover:border-[#1D7BFF]/60 hover:bg-white'
                          }`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: gm.spectralHex }}
                          />
                          <span className="font-display font-bold">{el.symbol}</span>
                          <span className={`hidden 2xl:inline ${isSel ? 'text-white/85' : 'text-[#466080]'}`}>
                            {el.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Mode-specific controls live cleanly inside Periodic Table (never bloat or jitter TopBar) */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div
                      className="inline-flex items-center gap-0.5 p-0.5 rounded-[5px] bg-white/80 border border-white"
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
                            className={`px-1.5 py-0.5 rounded-[3.5px] text-[10.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? 'bg-[#132238] text-white'
                                : 'text-[#466080] hover:text-[#132238]'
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
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] text-[10.5px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        constellationActive
                          ? 'bg-[#E0282E] text-white border-[#E0282E]'
                          : 'bg-white/88 text-[#132238] border-white hover:border-[#1D7BFF]/50'
                      }`}
                    >
                      <Sparkle
                        size={11}
                        weight={constellationActive ? 'fill' : 'bold'}
                        className={constellationActive ? 'text-white' : 'text-[#E0282E]'}
                      />
                      <span>共振</span>
                      <kbd
                        className={`font-mono-tech text-[9px] px-1 rounded ${
                          constellationActive ? 'bg-white/20 text-white' : 'bg-[#EAF3FF] text-[#1D7BFF]'
                        }`}
                      >
                        G
                      </kbd>
                    </button>
                  </div>
                </div>

                {/* Middle: Ornate Mini Foil Card Specimen + Copy + Art Medallion */}
                <div className="flex items-center justify-between gap-3.5 my-auto py-1">
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    {/* Sculpted Miniature Foil Specimen Card (Double-Framed Collector Jewel) */}
                    <button
                      type="button"
                      onClick={() => onSelectElement(previewElement.number)}
                      className="relative w-[62px] h-[76px] lg:w-[66px] lg:h-[80px] rounded-[8px] p-[3px] foil-card-shell shrink-0 cursor-pointer hover:scale-[1.03] transition-transform"
                      title="点击展开完整电子轨道检视面板"
                    >
                      <div
                        className="relative w-full h-full rounded-[5px] border flex flex-col items-center justify-between py-1 px-1 overflow-hidden"
                        style={{
                          borderColor: `${previewGemini?.spectralHex ?? '#1D7BFF'}48`,
                          background: `linear-gradient(150deg, ${previewGemini?.spectralHex ?? '#1D7BFF'}18 0%, #FFFFFF 55%, #FFF4F5 100%)`,
                        }}
                      >
                        <span
                          className="absolute top-0.5 right-0.5 w-1 h-1 rotate-45 bg-[#E0282E]"
                          aria-hidden="true"
                        />
                        <span className="font-mono-tech text-[8.5px] font-bold text-[#466080] leading-none">
                          Z={previewElement.number}
                        </span>
                        <span
                          className="font-display text-[23px] font-bold leading-none"
                          style={{ color: previewGemini?.spectralHex ?? '#132238' }}
                        >
                          {previewElement.symbol}
                        </span>
                        <span className="text-[8.5px] font-semibold text-[#132238] leading-none truncate max-w-full">
                          {previewElement.zhName}
                        </span>
                      </div>
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-[15px] lg:text-[16px] font-bold text-[#132238] truncate">
                          {previewGemini
                            ? previewGemini.modelName
                            : previewSpeculative
                              ? previewSpeculative.hypothesisTitle
                              : `${previewElement.zhName} · ${previewElement.name}`}
                        </span>
                        <span className="font-mono-tech text-[10px] font-semibold text-[#1D7BFF] bg-[#EAF4FF] border border-[#CBE2FF] px-1.5 py-0.5 rounded-[4px]">
                          {previewGemini
                            ? previewGemini.verticalSeal
                            : previewSpeculative
                              ? `${previewSpeculative.probability} · ${previewSpeculative.archetype}`
                              : `${CATEGORY_LABELS[previewElement.category]} · ${previewElement.config}`}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#354E6E] mt-1 line-clamp-2 leading-relaxed">
                        {previewGemini
                          ? previewGemini.tagline
                          : previewSpeculative
                            ? previewSpeculative.rationale
                            : previewElement.chemNote}
                      </p>
                    </div>
                  </div>

                  {/* Right Telemetry + Framed Winter-Muse Art Card + Card Deck Shortcut */}
                  <div className="hidden xl:flex items-center gap-3 shrink-0 pl-3 border-l border-[#BBD6F5]/50">
                    <div className="space-y-1.5 text-right">
                      {previewGemini ? (
                        <div>
                          <div className="font-mono-tech text-[9.5px] text-[#5C7696]">
                            {previewGemini.spectralWavelength} · 报价 / M
                          </div>
                          <div className="font-mono-tech text-[11.5px] font-bold text-[#132238]">
                            ${previewGemini.inputPricePerM.toFixed(2)} / ${previewGemini.outputPricePerM.toFixed(0)}
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="font-mono-tech text-[9.5px] text-[#5C7696]">原子量</div>
                          <div className="font-mono-tech text-[11.5px] font-bold text-[#132238]">
                            {previewElement.mass} u
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={onOpenCardDeck}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] bg-[#E0282E] hover:bg-[#C81E24] text-white text-[10.5px] font-semibold transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                      >
                        <Cards size={11.5} weight="bold" />
                        <span>3D 典藏卡组</span>
                      </button>
                    </div>

                    {/* Mini Key-Visual Portrait Frame tying directly into the winter anime theme */}
                    <div className="relative w-[82px] h-[68px] rounded-[7px] overflow-hidden border-2 border-white shadow-[0_6px_18px_rgba(29,123,255,0.2)] shrink-0 bg-[#EAF4FF]">
                      <img
                        src={`${import.meta.env.BASE_URL}winter-muse.jpg`}
                        alt="冬日苍青绯红主视觉"
                        className="w-full h-full object-cover object-[center_20%]"
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom Legend Row — switches in-place to Constellation Readout when G is active */}
                {constellationActive ? (
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#BBD6F5]/45 text-[11px] text-[#132238] whitespace-nowrap overflow-hidden">
                    <div className="flex items-center gap-1.5 min-w-0 truncate">
                      <Sparkle size={12} weight="fill" className="text-[#E0282E] shrink-0" />
                      <strong className="shrink-0">光轨共振：</strong>
                      <span className="font-mono-tech font-semibold text-[#1D7BFF] shrink-0">
                        H(1,1) → C(14,2) → Ne(18,2) → Ar(18,3)
                      </span>
                      <span className="hidden xl:inline text-[#466080] truncate">
                        · 轻非金属与第 18 族稀有气体对角带
                      </span>
                    </div>
                    <span className="font-mono-tech text-[10px] text-[#E0282E] font-semibold shrink-0">
                      按 G 关闭
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#BBD6F5]/45 text-[10.5px] text-[#466080] whitespace-nowrap">
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-white border border-white shadow-2xs border-l-[3px] border-l-[#E0282E]" />
                        已发布 (4)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-white/80 border border-[#2B87FF]" />
                        推演槽位 (9)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-white/60 border border-white" />
                        IUPAC 元素 (105)
                      </span>
                    </div>
                    <span className="hidden lg:inline font-mono-tech text-[10px] text-[#5C7696] shrink-0">
                      点击检视轨道 · ← → 切换 · G 共振 · V 光幕
                    </span>
                  </div>
                )}
              </div>

              {/* All main-table chemical elements (rows 1..7) */}
              {mainElements.map((el) => renderTile(el))}

              {/* Subtle Lanthanide / Actinide placeholder indices at (6,3) and (7,3) */}
              <div
                style={{ gridColumn: 3, gridRow: 6 }}
                className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-[#9AC4F5]/75 bg-white/40 backdrop-blur-[4px] text-[#466080] select-none"
              >
                <span className="font-mono-tech text-[9.5px] font-semibold">57–71</span>
                <span className="text-[9px]">镧系</span>
              </div>
              <div
                style={{ gridColumn: 3, gridRow: 7 }}
                className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-[#9AC4F5]/75 bg-white/40 backdrop-blur-[4px] text-[#466080] select-none"
              >
                <span className="font-mono-tech text-[9.5px] font-semibold">89–103</span>
                <span className="text-[9px]">锕系</span>
              </div>
            </div>

            {/* G-Key Constellation Resonance SVG Overlay (Cerulean-to-Vermilion luminous crystal rail) */}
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
                    <stop offset="82%" stopColor="#E0282E" />
                    <stop offset="100%" stopColor="#B91C1C" />
                  </linearGradient>
                </defs>

                {/* Crisp porcelain-white casing for high contrast over bright winter sky */}
                <path
                  d={constellationPathD}
                  pathLength={1}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.92"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="constellation-path"
                />
                {/* Saturated Cerulean-to-Vermilion crystalline light beam */}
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
                      fill={idx === 2 ? '#E0282E' : '#132238'}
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
          <div className="mt-3 pt-2.5 border-t border-white/75">
            <div
              className="grid gap-1"
              style={{
                gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
                gridTemplateRows: 'repeat(2, minmax(58px, auto))',
              }}
            >
              <div
                style={{ gridColumn: '1 / 3', gridRow: 1 }}
                className="flex items-center justify-end pr-2.5 text-[10.5px] font-semibold text-[#466080] select-none"
              >
                <span className="font-mono-tech">57–71</span>
                <span className="ml-1.5">镧系</span>
              </div>
              <div
                style={{ gridColumn: '1 / 3', gridRow: 2 }}
                className="flex items-center justify-end pr-2.5 text-[10.5px] font-semibold text-[#466080] select-none"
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
