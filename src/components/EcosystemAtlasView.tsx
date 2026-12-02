import { useMemo, useState } from 'react';
import { LockOpen, Plus } from '@phosphor-icons/react';
import { ATLAS_COLUMNS, ATLAS_LABS, ATLAS_MODELS } from '../data/ecosystemModels';
import { RANKINGS_BY_MODEL_ID } from '../data/leaderboards';
import type { AtlasModel, HeatmapLens } from '../types/periodic';
import { formatUsd, parseContextTokens } from '../utils/format';

interface EcosystemAtlasViewProps {
  lens: HeatmapLens;
  onLensChange: (lens: HeatmapLens) => void;
  searchQuery: string;
  selectedModelId: string | null;
  onSelectModel: (model: AtlasModel) => void;
  onAddCompoundUnit: (unitId: string) => void;
}

const ATLAS_LENSES: { id: HeatmapLens; label: string }[] = [
  { id: 'default', label: '本色' },
  { id: 'intelligence', label: '推理深度' },
  { id: 'speed', label: '执行速度' },
  { id: 'value', label: '性价比' },
];

type AtlasFilter = 'all' | 'open' | 'long-ctx';

function getAtlasMetric(model: AtlasModel, lens: HeatmapLens): number | null {
  if (lens === 'intelligence') return model.metrics.intelligence;
  if (lens === 'speed') return model.metrics.speed;
  if (lens === 'value') return model.metrics.value;
  return null;
}

export function EcosystemAtlasView({
  lens,
  onLensChange,
  searchQuery,
  selectedModelId,
  onSelectModel,
  onAddCompoundUnit,
}: EcosystemAtlasViewProps) {
  const [filter, setFilter] = useState<AtlasFilter>('all');
  const [focusedColId, setFocusedColId] = useState<string | null>(null);
  const query = searchQuery.trim().toLowerCase();

  const matchesModel = (m: AtlasModel): boolean => {
    if (filter === 'open' && !m.openWeight) return false;
    if (filter === 'long-ctx' && parseContextTokens(m.contextWindow) < 1_000_000) return false;
    if (focusedColId && m.archetype !== focusedColId) return false;
    if (!query) return true;
    const hay = `${m.name} ${m.symbol} ${m.lab} ${m.tagline} ${m.strengths.join(' ')}`.toLowerCase();
    return hay.includes(query);
  };

  const modelsByCell = useMemo(() => {
    const map = new Map<string, AtlasModel[]>();
    for (const m of ATLAS_MODELS) {
      const key = `${m.labId}::${m.archetype}`;
      const list = map.get(key) ?? [];
      list.push(m);
      map.set(key, list);
    }
    return map;
  }, []);

  /* Give the sparse 6th column a slightly trimmer proportion so the high-density G1–G5 columns breathe */
  const matrixGridTemplate = '168px repeat(5, minmax(0, 1fr)) minmax(154px, 0.82fr)';

  return (
    <section className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-4 pb-24">
      {/* Framing Banner */}
      <div className="glass-stage rounded-[12px] px-5 py-3.5 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.025em] text-[#101E33]">
            2026 年 12 月前沿大模型能力对照矩阵
          </h2>
          <p className="text-[13px] text-[#3C5470] mt-0.5">
            纵轴按 11 家核心实验室分列，横轴按 6 类真实工程定位对照；点击列头可聚焦单一定位横向对比。
          </p>
        </div>

        {/* Filter & Optical Lens Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[#EEF5FD] border border-[#D4E5F9]"
            role="group"
            aria-label="矩阵模型筛选"
          >
            {[
              { id: 'all', label: `全部模型 (${ATLAS_MODELS.length})` },
              { id: 'open', label: '仅开放权重' },
              { id: 'long-ctx', label: '1M+ 窗口' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as AtlasFilter)}
                className={`px-2.5 py-1 rounded-[5px] text-[12px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#1D7BFF] text-white shadow-2xs'
                    : 'text-[#3C5470] hover:text-[#101E33] hover:bg-white/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[#EEF5FD] border border-[#D4E5F9]"
            role="group"
            aria-label="矩阵维度刻度"
          >
            {ATLAS_LENSES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLensChange(opt.id)}
                className={`px-2.5 py-1 rounded-[5px] text-[12px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  lens === opt.id
                    ? 'bg-[#132238] text-white'
                    : 'text-[#3C5470] hover:text-[#101E33]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparative Matrix Grid */}
      <div className="overflow-x-auto thin-scroll pb-2">
        <div className="min-w-[1080px]">
          {/* Interactive Column Comparison Headers */}
          <div className="grid gap-2 mb-2" style={{ gridTemplateColumns: matrixGridTemplate }}>
            <div className="px-3 py-2 flex flex-col justify-end">
              <span className="text-[11.5px] font-bold text-[#1356C8]">实验室 / 系列</span>
            </div>
            {ATLAS_COLUMNS.map((col, idx) => {
              const isFocused = focusedColId === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setFocusedColId((prev) => (prev === col.id ? null : col.id))}
                  aria-pressed={isFocused}
                  className={`px-3 py-2.5 rounded-[8px] border text-left transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                    isFocused
                      ? 'bg-[#132238] text-white border-[#132238] shadow-xs'
                      : 'bg-white/90 hover:bg-white border-[#D4E5F9] hover:border-[#1D7BFF]/60 text-[#101E33]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-[13.5px] font-bold">{col.title}</span>
                    <span
                      className={`font-mono-tech text-[11px] font-bold ${
                        isFocused ? 'text-[#7CC4FF]' : 'text-[#1356C8]'
                      }`}
                    >
                      G{idx + 1}
                    </span>
                  </div>
                  <div
                    className={`text-[11.5px] mt-0.5 ${
                      isFocused ? 'text-white/80' : 'text-[#506A87]'
                    }`}
                  >
                    {col.criterion}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 11 Lab Rows */}
          <div className="space-y-1.5">
            {ATLAS_LABS.map((lab) => (
              <div
                key={lab.id}
                className="grid gap-2 items-stretch"
                style={{ gridTemplateColumns: matrixGridTemplate }}
              >
                {/* Row Label */}
                <div className="px-3.5 py-2.5 rounded-[8px] bg-white/90 border border-[#D4E5F9] flex flex-col justify-center">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-[13.5px] font-bold text-[#101E33] truncate">
                      {lab.name}
                    </span>
                    <span className="font-mono-tech text-[10.5px] font-bold text-[#D92329]">
                      {lab.periodTag}
                    </span>
                  </div>
                  <div className="font-mono-tech text-[11.5px] text-[#1356C8] font-semibold mt-0.5">
                    {lab.family}
                  </div>
                  <div className="text-[11px] text-[#506A87] mt-0.5 truncate">{lab.origin}</div>
                </div>

                {/* 6 Archetype Cells */}
                {ATLAS_COLUMNS.map((col) => {
                  const cellModels = modelsByCell.get(`${lab.id}::${col.id}`) ?? [];
                  const colDimmed = Boolean(focusedColId && focusedColId !== col.id);

                  if (cellModels.length === 0) {
                    return (
                      <div
                        key={col.id}
                        className={`rounded-[8px] border border-dashed border-[#CBDDF2] bg-white/62 flex items-center justify-center min-h-[96px] transition-opacity duration-150 ${
                          colDimmed ? 'opacity-35' : ''
                        }`}
                        aria-hidden="true"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B5CDE8]" />
                      </div>
                    );
                  }

                  return (
                    <div key={col.id} className="flex flex-col gap-1.5">
                      {cellModels.map((model) => {
                        const isMatched = matchesModel(model);
                        const isSelected = selectedModelId === model.id;
                        const metricVal = getAtlasMetric(model, lens);
                        const rankInfo = RANKINGS_BY_MODEL_ID[model.id];

                        return (
                          <div
                            key={model.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => onSelectModel(model)}
                            onKeyDown={(e) => {
                              if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                                e.preventDefault();
                                onSelectModel(model);
                              }
                            }}
                            className={`group relative flex-1 min-h-[96px] p-2.5 rounded-[8px] specimen-crystal border transition-[transform,box-shadow,border-color,opacity] duration-150 ease-out cursor-pointer flex flex-col justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D7BFF] ${
                              isSelected
                                ? 'border-[#1D7BFF] ring-2 ring-[#1D7BFF] ring-offset-1 ring-offset-white'
                                : 'border-[#D4E5F9] hover:border-[#1D7BFF]/65 hover:-translate-y-[1.5px]'
                            } ${!isMatched ? 'opacity-22 grayscale' : ''}`}
                          >
                            {/* 3.5px Spectral Left Edge */}
                            <span
                              className="absolute left-0 top-2 bottom-2 w-[3.5px] rounded-r-full"
                              style={{ backgroundColor: model.accentHex }}
                              aria-hidden="true"
                            />

                            {/* Top meta */}
                            <div className="flex items-center justify-between gap-1 pl-1.5">
                              <span className="font-mono-tech text-[10.5px] font-semibold text-[#506A87]">
                                {model.atomicTag}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {model.openWeight && (
                                  <span
                                    title="开放权重"
                                    className="inline-flex items-center gap-0.5 text-[10.5px] text-[#1356C8] font-semibold"
                                  >
                                    <LockOpen size={10} weight="bold" aria-hidden="true" />
                                    开源
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onAddCompoundUnit(model.id);
                                  }}
                                  title={`将 ${model.name} 加入分子合成台`}
                                  aria-label={`将 ${model.name} 加入分子合成台`}
                                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-[opacity,background-color] duration-150 w-5 h-5 rounded-[4px] bg-[#132238] hover:bg-[#D92329] text-white flex items-center justify-center cursor-pointer"
                                >
                                  <Plus size={11} weight="bold" />
                                </button>
                              </div>
                            </div>

                            {/* Center Symbol & Name + Compact Rank Readout */}
                            <div className="pl-1.5 my-1">
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-display text-[17.5px] font-bold text-[#101E33] leading-none">
                                  {model.symbol}
                                </span>
                                <span className="text-[12.5px] font-semibold text-[#101E33] truncate">
                                  {model.name.replace(/^Gemini 4 |^Claude |^DeepSeek |^Llama 4 /, '')}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-1 font-mono-tech text-[11px] text-[#3C5470] flex-wrap">
                                <span>{model.contextWindow}</span>
                                <span>·</span>
                                <span className="font-semibold text-[#101E33]">
                                  {model.inputPricePerM !== null
                                    ? `${formatUsd(model.inputPricePerM, true)}/M`
                                    : '自托管'}
                                </span>
                                {rankInfo?.aaRank !== undefined && (
                                  <span className="text-[10.5px] font-bold text-[#1356C8]">
                                    AA#{rankInfo.aaRank}
                                  </span>
                                )}
                                {rankInfo?.designRank !== undefined && (
                                  <span className="text-[10.5px] font-bold text-[#D92329]">
                                    {rankInfo.designBoard === 'WebDev' ? '设' : 'DA'}#{rankInfo.designRank}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Orthogonal Bottom Heatmap Gauge */}
                            {metricVal !== null && (
                              <div className="pl-1.5 mt-1 flex items-center gap-1.5">
                                <div className="flex-1 h-[3.5px] rounded-full bg-[#DCE9F8] overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-[width] duration-300 ease-out"
                                    style={{
                                      width: `${metricVal}%`,
                                      backgroundColor: model.accentHex,
                                    }}
                                  />
                                </div>
                                <span className="font-mono-tech text-[10.5px] font-bold text-[#101E33]">
                                  {metricVal}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
