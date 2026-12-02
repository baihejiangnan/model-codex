import { useMemo, useState } from 'react';
import {
  Atom,
  Cards,
  LockOpen,
  Palette,
  Plus,
  Rows,
  Sparkle,
  Trophy,
} from '@phosphor-icons/react';
import { ELEMENT_BY_NUMBER } from '../../data/elements118';
import { ATLAS_MODELS } from '../../data/ecosystemModels';
import { GEMINI_MODELS, GOOGLE_SISTER_MODELS } from '../../data/geminiModels';
import { getElementRankings, RANKINGS_BY_MODEL_ID } from '../../data/leaderboards';
import type { AtlasModel, CardRarity } from '../../types/periodic';
import { ModelFoilCard, type FoilCardData } from '../ModelFoilCard';
import { formatPricePair } from '../../utils/format';

interface MobileCardGalleryViewProps {
  searchQuery: string;
  selectedElementNumber: number | null;
  selectedAtlasId: string | null;
  onSelectElement: (num: number) => void;
  onSelectAtlasModel: (model: AtlasModel) => void;
  onAddCompoundUnit: (unitId: string) => void;
}

type DeckFilter = 'all' | 'google' | 'anthropic' | 'openai' | 'cn' | 'open';
type SortKey = 'aa' | 'design' | 'speed' | 'value' | 'price';
type CardDensity = 'compact' | 'foil';

const RARITY_BADGE: Record<CardRarity, { label: string; bg: string }> = {
  APEX: { label: 'SSR', bg: '#E0282E' },
  AGENT: { label: 'SR', bg: '#1D7BFF' },
  PRO: { label: 'SR', bg: '#132238' },
  SPEED: { label: 'R', bg: '#0284C7' },
  SPEC: { label: 'SR', bg: '#3730A3' },
};

function getGeminiUnitId(num: number): string {
  if (num === 1) return 'gemini-h';
  if (num === 6) return 'gemini-c';
  if (num === 10) return 'gemini-ne';
  return 'gemini-ar';
}

export function MobileCardGalleryView({
  searchQuery,
  selectedElementNumber,
  selectedAtlasId,
  onSelectElement,
  onSelectAtlasModel,
  onAddCompoundUnit,
}: MobileCardGalleryViewProps) {
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('aa');
  const [density, setDensity] = useState<CardDensity>('compact');

  const query = searchQuery.trim().toLowerCase();

  const geminiCards = useMemo(() => {
    return GEMINI_MODELS.map((gm) => {
      const el = ELEMENT_BY_NUMBER[gm.elementNumber];
      const officialThinking =
        gm.elementNumber === 10
          ? gm.thinkingLevels.find((t) => t.level === 'xhigh') ?? gm.thinkingLevels[2]
          : gm.thinkingLevels.find((t) => t.level === 'high') ?? gm.thinkingLevels[2];
      const card: FoilCardData = {
        id: getGeminiUnitId(gm.elementNumber),
        symbol: el.symbol,
        atomicTag: `Z=${el.number} · ${el.zhName}`,
        name: gm.modelName,
        lab: 'Google DeepMind',
        rarity: gm.rarity,
        verticalSeal: gm.verticalSeal,
        accentHex: gm.spectralHex,
        contextWindow: '1M',
        releaseWindow: gm.releaseDate,
        aaIndex: officialThinking.intelligenceIndex,
        rankings: getElementRankings(gm.elementNumber),
        wavelength: gm.spectralWavelength,
        openWeight: false,
        inputPricePerM: gm.inputPricePerM,
        outputPricePerM: gm.outputPricePerM,
        tagline: gm.tagline,
        metrics: gm.metrics,
        shells: el.shells,
      };
      return { spec: gm, card };
    });
  }, []);

  const filteredDeck = useMemo(() => {
    const list = ATLAS_MODELS.filter((m) => {
      if (filter === 'google' && m.labId !== 'google') return false;
      if (filter === 'anthropic' && m.labId !== 'anthropic') return false;
      if (filter === 'openai' && m.labId !== 'openai') return false;
      if (filter === 'cn' && !['deepseek', 'alibaba', 'moonshot', 'zhipu', 'minimax'].includes(m.labId)) {
        return false;
      }
      if (filter === 'open' && !m.openWeight) return false;
      if (!query) return true;
      const hay = `${m.name} ${m.symbol} ${m.lab} ${m.verticalSeal} ${m.tagline} ${m.strengths.join(' ')}`.toLowerCase();
      return hay.includes(query);
    });

    return [...list].sort((a, b) => {
      const ra = RANKINGS_BY_MODEL_ID[a.id];
      const rb = RANKINGS_BY_MODEL_ID[b.id];
      if (sortBy === 'aa') {
        const rankA = ra?.aaRank ?? 999;
        const rankB = rb?.aaRank ?? 999;
        if (rankA !== rankB) return rankA - rankB;
        return b.metrics.intelligence - a.metrics.intelligence;
      }
      if (sortBy === 'design') {
        const weightA =
          ra?.designRank !== undefined
            ? (ra.designBoard === 'WebDev' ? 0 : ra.designBoard === 'DA网页' ? 100 : 200) + ra.designRank
            : 999;
        const weightB =
          rb?.designRank !== undefined
            ? (rb.designBoard === 'WebDev' ? 0 : rb.designBoard === 'DA网页' ? 100 : 200) + rb.designRank
            : 999;
        if (weightA !== weightB) return weightA - weightB;
        return b.metrics.intelligence - a.metrics.intelligence;
      }
      if (sortBy === 'speed') return b.metrics.speed - a.metrics.speed;
      if (sortBy === 'value') return b.metrics.value - a.metrics.value;
      return (a.inputPricePerM ?? 0) - (b.inputPricePerM ?? 0);
    });
  }, [filter, sortBy, query]);

  return (
    <section className="px-3.5 pt-3 pb-24 space-y-5">
      {/* SECTION 1: Swipeable Gemini 4 Collector Carousel */}
      {!query && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1.5">
              <Sparkle size={14} weight="fill" className="text-[#E0282E]" />
              <h2 className="font-display text-[15.5px] font-bold text-[#132238]">
                Gemini 4 元素典藏卡
              </h2>
            </div>
            <span className="font-mono-tech text-[10px] font-semibold text-[#1D7BFF]">
              左右滑赏 · 4 张
            </span>
          </div>

          <div className="-mx-3.5 px-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory flex gap-3 pb-1.5">
            {geminiCards.map(({ spec, card }) => (
              <div
                key={card.id}
                className="snap-center shrink-0 w-[82vw] max-w-[320px]"
              >
                <ModelFoilCard
                  data={card}
                  featured
                  selected={selectedElementNumber === spec.elementNumber}
                  onSelect={() => onSelectElement(spec.elementNumber)}
                  onAddCompound={() => onAddCompoundUnit(card.id)}
                />
              </div>
            ))}
          </div>

          {/* Google Sister Branches Horizontal Mini-Strip */}
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="font-mono-tech text-[10px] font-bold text-[#1D7BFF]">
                GOOGLE 同期分支 · 6 线
              </span>
              <span className="text-[10px] text-[#5C7696]">横滑查看 →</span>
            </div>
            <div className="-mx-3.5 px-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory flex gap-2 pb-1">
              {GOOGLE_SISTER_MODELS.map((s) => (
                <div
                  key={s.id}
                  className="snap-start shrink-0 w-[216px] p-2.5 rounded-[12px] bg-white/90 border border-white shadow-[0_3px_12px_rgba(19,34,56,0.06)] flex flex-col justify-between"
                  style={{ borderTopWidth: '3px', borderTopColor: s.accentHex }}
                >
                  <div>
                    <div className="font-display text-[13px] font-bold text-[#132238] truncate">
                      {s.name}
                    </div>
                    <div
                      className="font-mono-tech text-[9.5px] font-semibold mt-0.5 truncate"
                      style={{ color: s.accentHex }}
                    >
                      {s.category}
                    </div>
                    <p className="text-[11px] text-[#466080] mt-1 leading-snug line-clamp-2">
                      {s.summary}
                    </p>
                  </div>
                  <div className="font-mono-tech text-[9.5px] text-[#748CA8] mt-1.5 pt-1 border-t border-[#EAF2FC]">
                    {s.releaseDate}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: Full 30-Model Mobile Card Deck */}
      <div className="space-y-3">
        <div className="glass-stage rounded-[15px] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Atom size={16} weight="bold" className="text-[#1D7BFF] shrink-0" />
              <h2 className="font-display text-[15px] font-bold text-[#132238] truncate">
                全生态典藏卡库
              </h2>
              <span className="font-mono-tech text-[10.5px] text-[#5C7696] shrink-0">
                ({filteredDeck.length})
              </span>
            </div>

            {/* Density Toggle: Compact Collector List vs Full Foil Card */}
            <div className="inline-flex items-center p-0.5 rounded-[8px] bg-white/85 border border-white shrink-0">
              <button
                type="button"
                onClick={() => setDensity('compact')}
                aria-label="精简卡条视图"
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-[6px] text-[10.5px] font-semibold transition-colors ${
                  density === 'compact' ? 'bg-[#132238] text-white' : 'text-[#5C7696]'
                }`}
              >
                <Rows size={12} weight="bold" />
                <span>列表</span>
              </button>
              <button
                type="button"
                onClick={() => setDensity('foil')}
                aria-label="完整卡面视图"
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-[6px] text-[10.5px] font-semibold transition-colors ${
                  density === 'foil' ? 'bg-[#E0282E] text-white' : 'text-[#5C7696]'
                }`}
              >
                <Cards size={12} weight="bold" />
                <span>大卡</span>
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Lab Filter Pills */}
          <div className="-mx-1 px-1 overflow-x-auto no-scrollbar scroll-fade-x flex items-center gap-1.5">
            {[
              { id: 'all', label: '全部' },
              { id: 'google', label: 'Gemini 4' },
              { id: 'anthropic', label: 'Claude 5.5/5.2' },
              { id: 'openai', label: 'GPT-6.2' },
              { id: 'cn', label: '国产一线' },
              { id: 'open', label: '开放权重' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as DeckFilter)}
                className={`shrink-0 px-2.5 py-1.5 rounded-[8px] text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#1D7BFF] text-white shadow-[0_2px_8px_rgba(29,123,255,0.28)]'
                    : 'bg-white/85 text-[#466080] border border-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sort Pills */}
          <div className="flex items-center gap-1 p-0.5 rounded-[8px] bg-white/80 border border-white">
            {[
              { id: 'aa', label: 'AA 榜' },
              { id: 'design', label: '设计榜' },
              { id: 'speed', label: '速度' },
              { id: 'value', label: '性价比' },
              { id: 'price', label: '低价' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id as SortKey)}
                className={`flex-1 py-1 rounded-[6px] text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                  sortBy === s.id ? 'bg-[#132238] text-white' : 'text-[#5C7696]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <p className="text-[10px] text-[#748CA8] leading-snug">
            注：卡牌榜单名次仅为参考，存在刷分现象，请以实际使用体验为准。
          </p>
        </div>

        {filteredDeck.length === 0 ? (
          <div className="glass-stage rounded-[14px] py-12 text-center text-[12.5px] text-[#5C7696]">
            没有匹配的模型卡牌，试试切换「全部」或清空搜索词。
          </div>
        ) : density === 'foil' ? (
          <div className="space-y-3.5">
            {filteredDeck.map((m) => {
              const linkedEl = m.linkedElementNumber
                ? ELEMENT_BY_NUMBER[m.linkedElementNumber]
                : undefined;
              const cardData: FoilCardData = {
                id: m.id,
                symbol: m.symbol,
                atomicTag: m.atomicTag,
                name: m.name,
                lab: m.lab,
                rarity: m.rarity,
                verticalSeal: m.verticalSeal,
                accentHex: m.accentHex,
                contextWindow: m.contextWindow,
                releaseWindow: m.releaseWindow,
                aaIndex: m.aaIndex,
                rankings: RANKINGS_BY_MODEL_ID[m.id],
                openWeight: m.openWeight,
                inputPricePerM: m.inputPricePerM,
                outputPricePerM: m.outputPricePerM,
                tagline: m.tagline,
                metrics: m.metrics,
                shells: linkedEl?.shells,
              };

              return (
                <ModelFoilCard
                  key={m.id}
                  data={cardData}
                  selected={
                    m.linkedElementNumber
                      ? selectedElementNumber === m.linkedElementNumber || selectedAtlasId === m.id
                      : selectedAtlasId === m.id
                  }
                  onSelect={() => {
                    if (m.linkedElementNumber) {
                      onSelectElement(m.linkedElementNumber);
                    } else {
                      onSelectAtlasModel(m);
                    }
                  }}
                  onAddCompound={() => onAddCompoundUnit(m.id)}
                />
              );
            })}
          </div>
        ) : (
          /* Dedicated Mobile Horizontal Collector Strips */
          <div className="space-y-2.5">
            {filteredDeck.map((m) => {
              const rank = RANKINGS_BY_MODEL_ID[m.id];
              const rarity = RARITY_BADGE[m.rarity];
              const selected = m.linkedElementNumber
                ? selectedElementNumber === m.linkedElementNumber || selectedAtlasId === m.id
                : selectedAtlasId === m.id;

              return (
                <div
                  key={m.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (m.linkedElementNumber) {
                      onSelectElement(m.linkedElementNumber);
                    } else {
                      onSelectAtlasModel(m);
                    }
                  }}
                  onKeyDown={(e) => {
                    // 仅响应容器自身的按键，避免截走内层「加入合成台」按钮的原生激活
                    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      if (m.linkedElementNumber) onSelectElement(m.linkedElementNumber);
                      else onSelectAtlasModel(m);
                    }
                  }}
                  className={`relative rounded-[14px] p-3 foil-card-shell flex flex-col gap-2.5 active:scale-[0.99] transition-transform ${
                    selected ? 'ring-2 ring-[#1D7BFF]' : ''
                  }`}
                >
                  {/* Top Row: Crystal Emblem + Identity + Add Button */}
                  <div className="flex items-start gap-3">
                    {/* Miniature Crystal Seal Emblem */}
                    <div
                      className="relative w-12 h-12 rounded-[11px] bg-white border-2 flex flex-col items-center justify-center shrink-0 shadow-xs"
                      style={{
                        borderColor: m.accentHex,
                        background: `linear-gradient(145deg, ${m.accentHex}16 0%, #FFFFFF 65%)`,
                      }}
                    >
                      <span
                        className="font-display text-[20px] font-bold leading-none"
                        style={{ color: m.accentHex }}
                      >
                        {m.symbol}
                      </span>
                      <span
                        className="mt-0.5 font-mono-tech text-[8px] font-bold px-1 rounded text-white leading-tight"
                        style={{ backgroundColor: rarity.bg }}
                      >
                        {rarity.label}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-display text-[14.5px] font-bold text-[#132238] leading-tight truncate">
                          {m.name}
                        </h3>
                        {m.openWeight && (
                          <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9px] px-1.5 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF] font-semibold">
                            <LockOpen size={9} weight="bold" />
                            开源
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#5C7696]">
                        <span className="truncate">{m.lab}</span>
                        <span>·</span>
                        <span className="font-mono-tech text-[#132238] font-medium shrink-0">
                          {m.contextWindow}
                        </span>
                      </div>

                      {/* Dual Rank Badges */}
                      {(rank?.aaRank !== undefined || rank?.designRank !== undefined) && (
                        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                          {rank?.aaRank !== undefined && (
                            <span
                              className={`inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded border ${
                                rank.aaRank === 1
                                  ? 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]'
                                  : rank.aaRank <= 3
                                    ? 'bg-[#EAF4FF] text-[#1D7BFF] border-[#9AC4F5]'
                                    : 'bg-white text-[#132238] border-[#DCEBFC]'
                              }`}
                            >
                              <Trophy size={9} weight="fill" />
                              AA #{rank.aaRank}
                            </span>
                          )}
                          {rank?.designRank !== undefined && (
                            <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#FFF1F2] text-[#E0282E] border border-[#FDA4AF]">
                              <Palette size={9} weight="fill" />
                              {rank.designBoard === 'WebDev' ? '设计' : rank.designBoard} #
                              {rank.designRank}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddCompoundUnit(m.id);
                      }}
                      aria-label={`将 ${m.name} 加入分子合成台`}
                      className="h-8 px-2.5 rounded-[8px] bg-[#132238] active:bg-[#1D7BFF] text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 shadow-2xs"
                    >
                      <Plus size={11} weight="bold" />
                      <span>合成</span>
                    </button>
                  </div>

                  {/* Tagline */}
                  <p className="text-[11.5px] text-[#354E6E] leading-relaxed line-clamp-2">
                    {m.tagline}
                  </p>

                  {/* Bottom Micro-Metrics + Price */}
                  <div className="pt-2 border-t border-[#E6F0FC] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 font-mono-tech text-[10px]">
                      <span className="text-[#466080]">
                        推理 <strong className="text-[#132238]">{m.metrics.intelligence}</strong>
                      </span>
                      <span className="text-[#466080]">
                        速度 <strong className="text-[#1D7BFF]">{m.metrics.speed}</strong>
                      </span>
                      <span className="text-[#466080]">
                        性价比 <strong className="text-[#E0282E]">{m.metrics.value}</strong>
                      </span>
                    </div>
                    <div className="font-mono-tech text-[11px] font-bold text-[#132238] shrink-0">
                      {formatPricePair(m.inputPricePerM, m.outputPricePerM, { compact: true, separator: '/', fallback: '开源自托管' })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
