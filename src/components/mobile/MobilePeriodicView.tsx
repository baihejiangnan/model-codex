import { useMemo, useState } from 'react';
import { Cards, Palette, Plus, Sparkle, Trophy } from '@phosphor-icons/react';
import { CATEGORY_LABELS, ELEMENT_BY_NUMBER, ELEMENTS_118 } from '../../data/elements118';
import {
  GEMINI_MODEL_BY_NUMBER,
  GEMINI_MODELS,
  SPECULATIVE_BY_NUMBER,
  SPECULATIVE_SLOTS,
} from '../../data/geminiModels';
import { getElementRankings } from '../../data/leaderboards';
import type { ChemicalElement, HeatmapLens } from '../../types/periodic';
import { ResourceHubSection } from '../ResourceHubSection';

interface MobilePeriodicViewProps {
  lens: HeatmapLens;
  onLensChange: (lens: HeatmapLens) => void;
  searchQuery: string;
  selectedElementNumber: number | null;
  onSelectElement: (num: number) => void;
  onAddCompoundUnit: (unitId: string) => void;
  onOpenCardDeck: () => void;
}

type CategoryGroupFilter =
  | 'all'
  | 'highlighted'
  | 'noble-nonmetal'
  | 'alkali'
  | 'transition'
  | 'pblock'
  | 'fblock';

const CATEGORY_TABS: { id: CategoryGroupFilter; label: string }[] = [
  { id: 'all', label: '全部 118' },
  { id: 'highlighted', label: '已发+推演 (13)' },
  { id: 'noble-nonmetal', label: '稀有气体 & 非金属' },
  { id: 'alkali', label: '碱金属 & 碱土' },
  { id: 'transition', label: '过渡金属' },
  { id: 'pblock', label: '主族金属 & 卤素' },
  { id: 'fblock', label: '镧系 & 锕系' },
];

const LENS_OPTIONS: { id: HeatmapLens; label: string }[] = [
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

function matchesCategoryGroup(el: ChemicalElement, group: CategoryGroupFilter): boolean {
  if (group === 'all') return true;
  if (group === 'highlighted') {
    return Boolean(GEMINI_MODEL_BY_NUMBER[el.number] || SPECULATIVE_BY_NUMBER[el.number]);
  }
  if (group === 'noble-nonmetal') {
    return el.category === 'noble-gas' || el.category === 'nonmetal';
  }
  if (group === 'alkali') {
    return el.category === 'alkali-metal' || el.category === 'alkaline-earth';
  }
  if (group === 'transition') {
    return el.category === 'transition-metal';
  }
  if (group === 'pblock') {
    return (
      el.category === 'post-transition' ||
      el.category === 'metalloid' ||
      el.category === 'halogen'
    );
  }
  return el.category === 'lanthanide' || el.category === 'actinide';
}

export function MobilePeriodicView({
  lens,
  onLensChange,
  searchQuery,
  selectedElementNumber,
  onSelectElement,
  onAddCompoundUnit,
  onOpenCardDeck,
}: MobilePeriodicViewProps) {
  const [catFilter, setCatFilter] = useState<CategoryGroupFilter>('all');
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredElements = useMemo(() => {
    return ELEMENTS_118.filter((el) => {
      if (!matchesCategoryGroup(el, catFilter)) return false;
      if (!normalizedQuery) return true;
      const gm = GEMINI_MODEL_BY_NUMBER[el.number];
      const sp = SPECULATIVE_BY_NUMBER[el.number];
      const hay = [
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
      return hay.includes(normalizedQuery);
    });
  }, [catFilter, normalizedQuery]);

  const filteredGemini = useMemo(() => {
    if (!normalizedQuery) return GEMINI_MODELS;
    return GEMINI_MODELS.filter((gm) => {
      const el = ELEMENT_BY_NUMBER[gm.elementNumber];
      const hay = `${el.number} ${el.symbol} ${el.name} ${el.zhName} ${gm.modelName} ${gm.tagline}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  return (
    <section className="px-3.5 pt-3 pb-24 space-y-4">
      {/* Compact Winter-Glass Hero Banner */}
      <div className="glass-stage rounded-[16px] p-3 flex items-center gap-3">
        <div className="w-14 h-14 rounded-[12px] overflow-hidden border-2 border-white shadow-[0_6px_16px_rgba(29,123,255,0.2)] shrink-0 bg-[#EAF4FF]">
          <img
            src={`${import.meta.env.BASE_URL}winter-muse.jpg`}
            alt="大模型万象谱冬日主视觉"
            className="w-full h-full object-cover object-[center_20%]"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF] border border-[#CBE2FF]">
              IUPAC 118
            </span>
            <span className="font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#FFF1F2] text-[#E0282E]">
              Gemini 4 四元素
            </span>
          </div>
          <h2 className="font-display text-[15.5px] font-bold text-[#132238] leading-snug mt-1 truncate">
            元素周期与 AI 模型坐标谱
          </h2>
          <p className="text-[11px] text-[#466080] leading-snug">
            点击卡片检视玻尔轨道与思考深度
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCardDeck}
          aria-label="打开典藏卡册"
          className="h-9 px-2.5 rounded-[10px] bg-[#E0282E] active:bg-[#C81E24] text-white text-[11px] font-semibold flex items-center gap-1 shrink-0 shadow-[0_4px_12px_rgba(224,40,46,0.28)] active:scale-95 transition-transform"
        >
          <Cards size={13} weight="bold" />
          <span>卡册</span>
        </button>
      </div>

      {/* SECTION 1: Gemini 4 Released Four Elements (Native 2x2 Crystal Grid — Zero Micro-Scrolling!) */}
      {filteredGemini.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1.5">
              <Sparkle size={14} weight="fill" className="text-[#E0282E]" />
              <h3 className="font-display text-[14.5px] font-bold text-[#132238]">
                Gemini 4 已发布四元素
              </h3>
            </div>
            <span className="font-mono-tech text-[10px] font-semibold text-[#1D7BFF]">
              H · C · Ne · Ar
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {filteredGemini.map((gm) => {
              const el = ELEMENT_BY_NUMBER[gm.elementNumber];
              const unitId = getCompoundUnitIdForElement(gm.elementNumber);
              const rankings = getElementRankings(gm.elementNumber);
              const isSelected = selectedElementNumber === gm.elementNumber;
              const lensVal = getLensMetricValue(el, lens);

              return (
                <div
                  key={gm.elementNumber}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectElement(gm.elementNumber)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectElement(gm.elementNumber);
                    }
                  }}
                  className={`relative rounded-[14px] p-3 specimen-crystal border transition-transform active:scale-[0.98] flex flex-col justify-between gap-2 overflow-hidden ${
                    isSelected
                      ? 'border-[#1D7BFF] ring-2 ring-[#1D7BFF]/40'
                      : 'border-white'
                  }`}
                  style={{
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,1), 0 6px 18px ${gm.spectralHex}20`,
                  }}
                >
                  {/* Top Spectral Accent Strip */}
                  <span
                    className="absolute inset-x-0 top-0 h-[3.5px]"
                    style={{ backgroundColor: gm.spectralHex }}
                    aria-hidden="true"
                  />
                  {/* Soft Corner Ambient Tint */}
                  <span
                    className="pointer-events-none absolute -top-6 -right-6 w-20 h-20 rounded-full blur-xl opacity-20"
                    style={{ backgroundColor: gm.spectralHex }}
                    aria-hidden="true"
                  />

                  {/* Row 1: Atomic # + Touch-Friendly Always-Visible Add Button */}
                  <div className="relative z-10 flex items-center justify-between gap-1 pt-0.5">
                    <span className="font-mono-tech text-[10.5px] font-bold text-[#466080]">
                      Z={el.number} · {el.zhName}
                    </span>
                    {unitId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddCompoundUnit(unitId);
                        }}
                        aria-label={`将 ${gm.modelName} 加入分子合成台`}
                        className="w-6 h-6 rounded-[7px] bg-[#132238] active:bg-[#1D7BFF] text-white flex items-center justify-center shadow-2xs"
                      >
                        <Plus size={12} weight="bold" />
                      </button>
                    )}
                  </div>

                  {/* Row 2: Large Symbol + Model Name */}
                  <div className="relative z-10">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="font-display text-[32px] font-bold leading-none tracking-tight"
                        style={{ color: gm.spectralHex }}
                      >
                        {el.symbol}
                      </span>
                      <span className="text-[11px] font-semibold text-[#5C7696] truncate">
                        {gm.verticalSeal.split('·')[1]?.trim() ?? el.name}
                      </span>
                    </div>
                    <div className="font-display text-[13px] font-bold text-[#132238] mt-1 truncate">
                      {gm.modelName.replace('Gemini 4 ', 'G4 ')}
                    </div>
                  </div>

                  {/* Row 3: Dual Rank Badges + Price */}
                  <div className="relative z-10 space-y-1.5">
                    <div className="flex items-center gap-1 flex-wrap">
                      {rankings?.aaRank !== undefined && (
                        <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF]">
                          <Trophy size={9} weight="fill" />
                          AA#{rankings.aaRank}
                        </span>
                      )}
                      {rankings?.designRank !== undefined && (
                        <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#FFF1F2] text-[#E0282E]">
                          <Palette size={9} weight="fill" />
                          {rankings.designBoard === 'WebDev' ? '设' : 'DA'}#{rankings.designRank}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#466080]">
                      <span>${gm.inputPricePerM}/${gm.outputPricePerM}</span>
                      <span className="text-[#748CA8]">{gm.spectralWavelength.split(' ')[0]}</span>
                    </div>

                    {lensVal !== null && (
                      <div className="h-[3.5px] w-full rounded-full bg-[#DCEBFC] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${lensVal}%`, backgroundColor: gm.spectralHex }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: 9 Speculative Frontier Slots (Horizontal Snap Strip) */}
      {!normalizedQuery && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="font-display text-[14px] font-bold text-[#132238]">
              前瞻推演槽位 (9)
            </h3>
            <span className="text-[10.5px] text-[#5C7696]">左右滑动探索 →</span>
          </div>

          <div className="-mx-3.5 px-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory flex gap-2.5 pb-1">
            {SPECULATIVE_SLOTS.map((sp) => {
              const el = ELEMENT_BY_NUMBER[sp.elementNumber];
              const isHe = sp.elementNumber === 2;
              return (
                <button
                  key={sp.elementNumber}
                  type="button"
                  onClick={() => onSelectElement(sp.elementNumber)}
                  className="snap-start shrink-0 w-[168px] rounded-[13px] p-3 speculative-reticle text-left flex flex-col justify-between gap-1.5 active:scale-[0.98] transition-transform shadow-[0_3px_12px_rgba(29,123,255,0.08)]"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-tech text-[10px] font-bold text-[#1D7BFF]">
                      Z={el.number} · {el.zhName}
                    </span>
                    <span
                      className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded ${
                        isHe
                          ? 'bg-[#FFF1F2] text-[#E0282E]'
                          : 'bg-[#EAF4FF] text-[#1D7BFF]'
                      }`}
                    >
                      {sp.probability}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-[22px] font-bold text-[#132238] leading-none">
                      {el.symbol}
                    </span>
                    <span className="text-[11px] font-semibold text-[#354E6E] truncate">
                      {el.name}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[#466080] line-clamp-2 leading-snug">
                    {sp.archetype}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: Full 118 IUPAC Periodic Index (Native 5-Column Vertical Mobile Wall) */}
      <div className="space-y-2.5">
        <div className="glass-stage rounded-[14px] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-[14.5px] font-bold text-[#132238]">
              118 号 IUPAC 完整元素墙
            </h3>
            <span className="font-mono-tech text-[10.5px] font-semibold text-[#5C7696]">
              {filteredElements.length} / 118
            </span>
          </div>

          {/* Horizontal Scrollable Category Filter Pills */}
          <div className="-mx-1 px-1 overflow-x-auto no-scrollbar flex items-center gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const active = catFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCatFilter(tab.id)}
                  className={`shrink-0 px-2.5 py-1.5 rounded-[8px] text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#1D7BFF] text-white shadow-[0_2px_8px_rgba(29,123,255,0.28)]'
                      : 'bg-white/85 text-[#466080] border border-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Compact Optical Lens Bar */}
          <div className="flex items-center gap-1 p-0.5 rounded-[8px] bg-white/80 border border-white">
            {LENS_OPTIONS.map((opt) => {
              const active = lens === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onLensChange(opt.id)}
                  className={`flex-1 py-1 rounded-[6px] text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    active ? 'bg-[#132238] text-white' : 'text-[#5C7696]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5-Column Touch-Friendly Element Wall (No Tiny 18-Col Pinch/Scroll!) */}
        {filteredElements.length === 0 ? (
          <div className="glass-stage rounded-[14px] py-10 text-center text-[12.5px] text-[#5C7696]">
            没有匹配的元素，试试切换分类或清空搜索词。
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-1.5">
            {filteredElements.map((el) => {
              const gm = GEMINI_MODEL_BY_NUMBER[el.number];
              const sp = SPECULATIVE_BY_NUMBER[el.number];
              const selected = selectedElementNumber === el.number;
              const lensValue = getLensMetricValue(el, lens);

              return (
                <button
                  key={el.number}
                  type="button"
                  onClick={() => onSelectElement(el.number)}
                  className={`relative rounded-[10px] p-1.5 min-h-[68px] flex flex-col justify-between text-left transition-transform active:scale-95 ${
                    gm
                      ? 'specimen-crystal border border-white'
                      : sp
                        ? 'speculative-reticle'
                        : 'tile-ice-pane'
                  } ${selected ? 'ring-2 ring-[#1D7BFF]' : ''}`}
                  style={
                    gm
                      ? {
                          boxShadow: `inset 0 1px 0 rgba(255,255,255,1), 0 4px 12px ${gm.spectralHex}28`,
                        }
                      : undefined
                  }
                >
                  {gm && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full"
                      style={{ backgroundColor: gm.spectralHex }}
                      aria-hidden="true"
                    />
                  )}

                  <div className="flex items-center justify-between gap-0.5 pl-0.5">
                    <span
                      className={`font-mono-tech text-[9px] font-semibold leading-none ${
                        gm ? 'text-[#132238]' : sp ? 'text-[#1D7BFF]' : 'text-[#5C7696]'
                      }`}
                    >
                      {el.number}
                    </span>
                    {gm ? (
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: gm.spectralHex }}
                      />
                    ) : sp ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-[#1D7BFF] to-[#E0282E] shrink-0" />
                    ) : null}
                  </div>

                  <div className="pl-0.5 my-auto">
                    <div
                      className="font-display text-[17px] font-bold leading-none tracking-tight"
                      style={{ color: gm ? gm.spectralHex : '#132238' }}
                    >
                      {el.symbol}
                    </div>
                    <div className="text-[10px] font-medium text-[#466080] truncate mt-0.5 leading-tight">
                      {el.zhName}
                    </div>
                  </div>

                  {lens !== 'default' && (
                    <div className="h-[3px] w-full rounded-full bg-[#DCE9F8] overflow-hidden mt-0.5">
                      {lensValue !== null && (
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${lensValue}%`,
                            backgroundColor: gm ? gm.spectralHex : '#1D7BFF',
                          }}
                        />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Useful AI Resource Portals at Bottom of Mobile Home */}
      {!normalizedQuery && <ResourceHubSection compact />}
    </section>
  );
}
