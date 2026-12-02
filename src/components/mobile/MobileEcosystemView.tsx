import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Buildings, LockOpen, Palette, Plus, Stack, Trophy } from '@phosphor-icons/react';
import { ATLAS_COLUMNS, ATLAS_LABS, ATLAS_MODELS } from '../../data/ecosystemModels';
import { RANKINGS_BY_MODEL_ID } from '../../data/leaderboards';
import type { AtlasModel, HeatmapLens } from '../../types/periodic';
import { formatPricePair, parseContextTokens } from '../../utils/format';

interface MobileEcosystemViewProps {
  lens: HeatmapLens;
  onLensChange: (lens: HeatmapLens) => void;
  searchQuery: string;
  selectedModelId: string | null;
  onSelectModel: (model: AtlasModel) => void;
  onAddCompoundUnit: (unitId: string) => void;
}

type GroupAxis = 'lab' | 'archetype';
type AtlasFilter = 'all' | 'open' | 'long-ctx';

const ATLAS_LENSES: { id: HeatmapLens; label: string }[] = [
  { id: 'default', label: '本色' },
  { id: 'intelligence', label: '推理' },
  { id: 'speed', label: '速度' },
  { id: 'value', label: '性价比' },
];

const ARCHETYPE_LABEL_MAP = Object.fromEntries(
  ATLAS_COLUMNS.map((c, idx) => [c.id, { title: c.title, code: `G${idx + 1}`, criterion: c.criterion }]),
);

function getAtlasMetric(model: AtlasModel, lens: HeatmapLens): number | null {
  if (lens === 'intelligence') return model.metrics.intelligence;
  if (lens === 'speed') return model.metrics.speed;
  if (lens === 'value') return model.metrics.value;
  return null;
}

export function MobileEcosystemView({
  lens,
  onLensChange,
  searchQuery,
  selectedModelId,
  onSelectModel,
  onAddCompoundUnit,
}: MobileEcosystemViewProps) {
  const reduceMotion = useReducedMotion();
  const [axis, setAxis] = useState<GroupAxis>('lab');
  const [filter, setFilter] = useState<AtlasFilter>('all');
  const [selectedSlice, setSelectedSlice] = useState<string>('all');

  const query = searchQuery.trim().toLowerCase();

  const handleAxisChange = (next: GroupAxis) => {
    setAxis(next);
    setSelectedSlice('all');
  };

  const filteredModels = useMemo(() => {
    return ATLAS_MODELS.filter((m) => {
      if (filter === 'open' && !m.openWeight) return false;
      if (filter === 'long-ctx' && parseContextTokens(m.contextWindow) < 1_000_000) return false;
      if (!query) return true;
      const hay = `${m.name} ${m.symbol} ${m.lab} ${m.tagline} ${m.strengths.join(' ')}`.toLowerCase();
      return hay.includes(query);
    });
  }, [filter, query]);

  const sections = useMemo(() => {
    if (axis === 'lab') {
      return ATLAS_LABS.filter((lab) => selectedSlice === 'all' || lab.id === selectedSlice)
        .map((lab) => ({
          id: lab.id,
          title: lab.name,
          tag: lab.periodTag,
          subtitle: `${lab.family} · ${lab.origin}`,
          models: filteredModels.filter((m) => m.labId === lab.id),
        }))
        .filter((s) => s.models.length > 0);
    }

    return ATLAS_COLUMNS.filter((col) => selectedSlice === 'all' || col.id === selectedSlice)
      .map((col) => ({
        id: col.id,
        title: col.title,
        tag: ARCHETYPE_LABEL_MAP[col.id]?.code ?? col.id,
        subtitle: col.criterion,
        models: filteredModels.filter((m) => m.archetype === col.id),
      }))
      .filter((s) => s.models.length > 0);
  }, [axis, selectedSlice, filteredModels]);

  const visibleModelCount = useMemo(
    () => sections.reduce((sum, s) => sum + s.models.length, 0),
    [sections],
  );

  return (
    <section className="px-3.5 pt-3 pb-24 space-y-3.5">
      {/* Control Header Card (Replaces 11x6 Wide Matrix on Mobile) */}
      <div className="glass-stage rounded-[15px] p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[15.5px] font-bold text-[#132238]">
              前沿大模型生态目录
            </h2>
            <p className="text-[11px] text-[#5C7696]">
              11 家实验室 × 6 类工程定位 · 2026.12 价目核验
            </p>
          </div>
          <span className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-[6px] bg-[#EAF4FF] text-[#1D7BFF] shrink-0">
            {visibleModelCount} 款
          </span>
        </div>

        {/* Dual-Axis Switcher: Group by Lab vs Group by Engineering Archetype */}
        <div
          className="grid grid-cols-2 p-1 rounded-[10px] bg-white/85 border border-white shadow-2xs"
          role="tablist"
          aria-label="切换生态分组视角"
        >
          {[
            { id: 'lab' as const, label: '按 11 家实验室', icon: Buildings },
            { id: 'archetype' as const, label: '按 6 大工程定位', icon: Stack },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = axis === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleAxisChange(tab.id)}
                className={`relative h-8 rounded-[7px] flex items-center justify-center gap-1.5 text-[12px] font-bold transition-colors ${
                  active ? 'text-white' : 'text-[#466080]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-ecosystem-axis-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 36 }
                    }
                    className="absolute inset-0 rounded-[7px] bg-[#132238] shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <Icon size={13.5} weight="bold" className="relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Horizontal Jump Pills for Selected Axis */}
        <div className="-mx-1 px-1 overflow-x-auto no-scrollbar scroll-fade-x flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSlice('all')}
            className={`shrink-0 px-2.5 py-1 rounded-[7px] text-[11px] font-semibold whitespace-nowrap ${
              selectedSlice === 'all'
                ? 'bg-[#1D7BFF] text-white shadow-2xs'
                : 'bg-white/85 text-[#466080] border border-white'
            }`}
          >
            {axis === 'lab' ? '全部厂商' : '全部定位'}
          </button>
          {axis === 'lab'
            ? ATLAS_LABS.map((lab) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => setSelectedSlice(lab.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-[7px] text-[11px] font-semibold whitespace-nowrap ${
                    selectedSlice === lab.id
                      ? 'bg-[#1D7BFF] text-white shadow-2xs'
                      : 'bg-white/85 text-[#466080] border border-white'
                  }`}
                >
                  {lab.name.replace('Google DeepMind', 'Google').replace('Alibaba Qwen', 'Qwen').replace('Moonshot AI', 'Kimi').replace('Zhipu AI', '智谱')}
                </button>
              ))
            : ATLAS_COLUMNS.map((col, idx) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedSlice(col.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-[7px] text-[11px] font-semibold whitespace-nowrap ${
                    selectedSlice === col.id
                      ? 'bg-[#1D7BFF] text-white shadow-2xs'
                      : 'bg-white/85 text-[#466080] border border-white'
                  }`}
                >
                  G{idx + 1} {col.title}
                </button>
              ))}
        </div>

        {/* Compact Filter + Metric Lens Row */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="inline-flex items-center gap-1">
            {[
              { id: 'all', label: '全部' },
              { id: 'open', label: '开源' },
              { id: 'long-ctx', label: '1M+' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id as AtlasFilter)}
                className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold ${
                  filter === f.id
                    ? 'bg-[#E0282E] text-white'
                    : 'bg-white/85 text-[#466080] border border-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-white/85 border border-white">
            {ATLAS_LENSES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLensChange(opt.id)}
                className={`px-1.5 py-0.5 rounded-[5px] text-[10.5px] font-semibold ${
                  lens === opt.id ? 'bg-[#132238] text-white' : 'text-[#5C7696]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped Vertical Native Cards — Zero Horizontal Table Clipping */}
      {sections.length === 0 ? (
        <div className="glass-stage rounded-[14px] py-12 text-center text-[12.5px] text-[#5C7696]">
          没有符合当前筛选条件的模型，试试切换筛选或清空搜索词。
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section) => (
            <div key={section.id} className="space-y-2">
              {/* Group Section Header */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFF1F2] text-[#E0282E]">
                      {section.tag}
                    </span>
                    <h3 className="font-display text-[14.5px] font-bold text-[#132238] truncate">
                      {section.title}
                    </h3>
                  </div>
                  <p className="text-[10.5px] text-[#5C7696] truncate mt-0.5">
                    {section.subtitle}
                  </p>
                </div>
                <span className="font-mono-tech text-[10px] font-semibold text-[#5C7696] shrink-0">
                  {section.models.length} 款
                </span>
              </div>

              {/* Models inside Group */}
              <div className="space-y-2">
                {section.models.map((model) => {
                  const isSelected = selectedModelId === model.id;
                  const metricVal = getAtlasMetric(model, lens);
                  const rankInfo = RANKINGS_BY_MODEL_ID[model.id];
                  const archMeta = ARCHETYPE_LABEL_MAP[model.archetype];

                  return (
                    <div
                      key={model.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectModel(model)}
                      onKeyDown={(e) => {
                        // 仅响应容器自身的按键，避免截走内层「加入合成台」按钮的原生激活
                        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          onSelectModel(model);
                        }
                      }}
                      className={`relative rounded-[13px] p-3 specimen-crystal border transition-transform active:scale-[0.99] ${
                        isSelected
                          ? 'border-[#1D7BFF] ring-2 ring-[#1D7BFF]/40'
                          : 'border-white'
                      }`}
                    >
                      {/* Spectral Left Accent Bar */}
                      <span
                        className="absolute left-0 top-2.5 bottom-2.5 w-[3.5px] rounded-r-full"
                        style={{ backgroundColor: model.accentHex }}
                        aria-hidden="true"
                      />

                      <div className="pl-2 flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          {/* Row 1: Symbol + Name + Secondary Context Tag */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className="font-display text-[18px] font-bold leading-none"
                              style={{ color: model.accentHex }}
                            >
                              {model.symbol}
                            </span>
                            <span className="font-display text-[14px] font-bold text-[#132238] truncate">
                              {model.name}
                            </span>
                            {model.openWeight && (
                              <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9px] px-1.5 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF] font-semibold">
                                <LockOpen size={9} weight="bold" />
                                开源
                              </span>
                            )}
                          </div>

                          {/* Row 2: Complementary Axis Badge + Context + Price */}
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap font-mono-tech text-[10.5px] text-[#466080]">
                            <span className="px-1.5 py-0.5 rounded bg-[#F1F6FC] text-[#132238] font-semibold font-sans text-[10px]">
                              {axis === 'lab' ? archMeta?.title : model.lab}
                            </span>
                            <span>{model.contextWindow}</span>
                            <span>·</span>
                            <span className="font-semibold text-[#132238]">
                              {formatPricePair(model.inputPricePerM, model.outputPricePerM, { compact: true, separator: '/', fallback: '自托管' })}
                            </span>
                          </div>

                          {/* Row 3: Dual Rank Badges */}
                          {(rankInfo?.aaRank !== undefined || rankInfo?.designRank !== undefined) && (
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              {rankInfo?.aaRank !== undefined && (
                                <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF]">
                                  <Trophy size={9} weight="fill" />
                                  AA #{rankInfo.aaRank}
                                </span>
                              )}
                              {rankInfo?.designRank !== undefined && (
                                <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#FFF1F2] text-[#E0282E]">
                                  <Palette size={9} weight="fill" />
                                  {rankInfo.designBoard === 'WebDev' ? '设计' : rankInfo.designBoard} #
                                  {rankInfo.designRank}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Always-Visible Touch Add Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddCompoundUnit(model.id);
                          }}
                          aria-label={`将 ${model.name} 加入分子合成台`}
                          className="w-8 h-8 rounded-[9px] bg-[#132238] active:bg-[#1D7BFF] text-white flex items-center justify-center shrink-0 shadow-2xs"
                        >
                          <Plus size={14} weight="bold" />
                        </button>
                      </div>

                      {/* Optional Lens Metric Bar */}
                      {metricVal !== null && (
                        <div className="pl-2 mt-2 flex items-center gap-2">
                          <div className="flex-1 h-[4px] rounded-full bg-[#DCE9F8] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${metricVal}%`, backgroundColor: model.accentHex }}
                            />
                          </div>
                          <span className="font-mono-tech text-[10.5px] font-bold text-[#132238]">
                            {metricVal}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
