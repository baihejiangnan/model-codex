import { useMemo, useState } from 'react';
import { Sparkle } from '@phosphor-icons/react';
import { ELEMENT_BY_NUMBER } from '../data/elements118';
import { ATLAS_MODELS } from '../data/ecosystemModels';
import { GEMINI_MODELS, GOOGLE_SISTER_MODELS } from '../data/geminiModels';
import { getElementRankings, RANKINGS_BY_MODEL_ID } from '../data/leaderboards';
import type { AtlasModel } from '../types/periodic';
import { ModelFoilCard, type FoilCardData } from './ModelFoilCard';

interface CardGalleryViewProps {
  searchQuery: string;
  selectedElementNumber: number | null;
  selectedAtlasId: string | null;
  onSelectElement: (num: number) => void;
  onSelectAtlasModel: (model: AtlasModel) => void;
  onAddCompoundUnit: (unitId: string) => void;
}

type DeckFilter = 'all' | 'google' | 'anthropic' | 'openai' | 'cn' | 'open';
type SortKey = 'aa' | 'design' | 'speed' | 'value' | 'price';

function getGeminiUnitId(num: number): string {
  if (num === 1) return 'gemini-h';
  if (num === 6) return 'gemini-c';
  if (num === 10) return 'gemini-ne';
  return 'gemini-ar';
}

export function CardGalleryView({
  searchQuery,
  selectedElementNumber,
  selectedAtlasId,
  onSelectElement,
  onSelectAtlasModel,
  onAddCompoundUnit,
}: CardGalleryViewProps) {
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('aa');

  const query = searchQuery.trim().toLowerCase();

  const geminiCards: { spec: (typeof GEMINI_MODELS)[number]; card: FoilCardData }[] = useMemo(() => {
    return GEMINI_MODELS.map((gm) => {
      const el = ELEMENT_BY_NUMBER[gm.elementNumber];
      const officialThinking =
        gm.elementNumber === 10
          ? gm.thinkingLevels.find((t) => t.level === 'xhigh') ?? gm.thinkingLevels[2]
          : gm.thinkingLevels.find((t) => t.level === 'high') ?? gm.thinkingLevels[2];
      return {
        spec: gm,
        card: {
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
        },
      };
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
      const pa = a.inputPricePerM ?? 0;
      const pb = b.inputPricePerM ?? 0;
      return pa - pb;
    });
  }, [filter, sortBy, query]);

  return (
    <section className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-4 pb-24 space-y-6">
      {/* SECTION 1: Gemini 4 Element Spotlight Deck */}
      <div className="space-y-4">
        <div className="glass-stage rounded-[12px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.025em] text-[#101E33]">
              Gemini 4 元素典藏卡组
            </h2>
            <p className="text-[13px] text-[#3C5470] mt-0.5">
              移动指针体验 3D 釉面光晕倾角，点击任意卡牌展开玻尔轨道与思考深度检视器
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 font-mono-tech text-[12px] font-semibold text-[#1356C8]">
            <Sparkle size={14} weight="fill" className="text-[#D92329]" aria-hidden="true" />
            <span>2026.12 典藏系列 · H(1) · C(6) · Ne(10) · Ar(18)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {geminiCards.map(({ spec, card }) => (
            <ModelFoilCard
              key={card.id}
              data={card}
              featured
              selected={selectedElementNumber === spec.elementNumber}
              onSelect={() => onSelectElement(spec.elementNumber)}
              onAddCompound={() => onAddCompoundUnit(card.id)}
            />
          ))}
        </div>

        {/* Google Sister Branches — Spacious 3-column layout so descriptions breathe without clipping */}
        <div className="glass-stage rounded-[12px] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
            <div>
              <h3 className="font-display text-[16px] font-bold text-[#101E33]">
                Google 同期生态分支
              </h3>
              <p className="text-[12.5px] text-[#3C5470] mt-0.5">
                多模态生成、交互世界模型与开源权重线
              </p>
            </div>
            <span className="text-[12px] text-[#506A87]">
              Gemini 3.1 Pro 已在应用端由 Neon 取代；Imagen 4 与 Veo 3.1 预览已关停
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {GOOGLE_SISTER_MODELS.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-[9px] bg-white/95 border border-[#D4E5F9] flex flex-col justify-between gap-2"
                style={{ borderLeftWidth: '3px', borderLeftColor: s.accentHex }}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-[14.5px] font-bold text-[#101E33]">
                      {s.name}
                    </span>
                    <span className="font-mono-tech text-[11.5px] text-[#506A87] shrink-0">
                      {s.releaseDate}
                    </span>
                  </div>
                  <div className="text-[12px] font-semibold mt-0.5" style={{ color: s.accentHex }}>
                    {s.category}
                  </div>
                  <p className="text-[12.5px] text-[#283F5C] mt-1.5 leading-relaxed">{s.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 2: Full Frontier Model Deck */}
      <div className="space-y-4">
        <div className="glass-stage rounded-[12px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-display text-[20px] font-bold tracking-[-0.02em] text-[#101E33]">
                2026 年 12 月全生态典藏卡库
              </h2>
              <span className="font-mono-tech text-[12.5px] font-semibold text-[#506A87]">
                {filteredDeck.length} / {ATLAS_MODELS.length} 款
              </span>
            </div>
            <p className="text-[12px] text-[#506A87] mt-0.5">
              卡牌榜单名次仅为参考，存在刷分现象，请以实际使用体验为准。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Lab Filter Segmented Group */}
            <div
              className="inline-flex flex-wrap items-center gap-0.5 p-0.5 rounded-[7px] bg-[#EEF5FD] border border-[#D4E5F9]"
              role="group"
              aria-label="按模型阵营筛选"
            >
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
                  className={`px-2.5 py-1 rounded-[5px] text-[12px] font-semibold transition-colors duration-150 cursor-pointer ${
                    filter === tab.id
                      ? 'bg-[#1D7BFF] text-white shadow-2xs'
                      : 'text-[#3C5470] hover:text-[#101E33] hover:bg-white/80'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Sort Selector */}
            <div
              className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[#EEF5FD] border border-[#D4E5F9]"
              role="group"
              aria-label="卡库排序方式"
            >
              {[
                { id: 'aa', label: '按 AA 榜' },
                { id: 'design', label: '按设计榜' },
                { id: 'speed', label: '按速度' },
                { id: 'value', label: '按性价比' },
                { id: 'price', label: '按低价' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortBy(s.id as SortKey)}
                  className={`px-2.5 py-1 rounded-[5px] text-[12px] font-semibold transition-colors duration-150 cursor-pointer ${
                    sortBy === s.id
                      ? 'bg-[#132238] text-white'
                      : 'text-[#3C5470] hover:text-[#101E33]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredDeck.length === 0 ? (
          <div className="glass-stage rounded-[12px] py-14 text-center text-[13.5px] text-[#3C5470]">
            没有匹配当前筛选条件的模型卡牌，试试清空搜索词或切换「全部」。
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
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
        )}
      </div>
    </section>
  );
}
