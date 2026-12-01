import { useMemo, useState } from 'react';
import { LockOpen, Plus } from '@phosphor-icons/react';
import { ATLAS_COLUMNS, ATLAS_LABS, ATLAS_MODELS } from '../data/ecosystemModels';
import { RANKINGS_BY_MODEL_ID } from '../data/leaderboards';
import type { AtlasModel, HeatmapLens } from '../types/periodic';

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
  const query = searchQuery.trim().toLowerCase();

  const matchesModel = (m: AtlasModel): boolean => {
    if (filter === 'open' && !m.openWeight) return false;
    if (filter === 'long-ctx' && !m.contextWindow.includes('M')) return false;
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

  return (
    <section className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-4 pb-24">
      {/* Frosted Winter-Glass Framing Banner */}
      <div className="glass-stage rounded-[10px] px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[19px] sm:text-[21px] font-bold tracking-tight text-[#132238]">
            2026 年 12 月前沿大模型能力对照矩阵
          </h2>
          <p className="text-[12.5px] text-[#466080] mt-0.5">
            纵轴按 11 家核心实验室分列（已按 2026.12 最新官方价目核验，含 MiniMax M3.1、Mistral Large 4、Meta Muse、Kimi K3.1 Pro 等），横轴按 6 类真实工程定位对照。
          </p>
        </div>

        {/* Filter & Optical Lens Controls (Scoped cleanly inside Matrix view) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-0.5 rounded-[6px] bg-white/80 border border-white shadow-2xs">
            {[
              { id: 'all', label: `全部模型 (${ATLAS_MODELS.length})` },
              { id: 'open', label: '仅开放权重' },
              { id: 'long-ctx', label: '1M+ 窗口' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as AtlasFilter)}
                className={`px-2.5 py-1 rounded-[4px] text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#1D7BFF] text-white shadow-xs'
                    : 'text-[#466080] hover:text-[#132238] hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center gap-0.5 p-0.5 rounded-[6px] bg-white/80 border border-white shadow-2xs"
            role="group"
            aria-label="矩阵维度刻度"
          >
            {ATLAS_LENSES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLensChange(opt.id)}
                className={`px-2 py-1 rounded-[4px] text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  lens === opt.id
                    ? 'bg-[#132238] text-white'
                    : 'text-[#466080] hover:text-[#132238]'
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
        <div className="min-w-[1060px]">
          {/* Explicit Column Comparison Criteria Headers */}
          <div
            className="grid gap-2 mb-2"
            style={{ gridTemplateColumns: '164px repeat(6, minmax(0, 1fr))' }}
          >
            <div className="px-2.5 py-2 flex flex-col justify-end">
              <span className="font-mono-tech text-[10px] font-bold text-[#1D7BFF]">
                LAB / 周期
              </span>
            </div>
            {ATLAS_COLUMNS.map((col, idx) => (
              <div
                key={col.id}
                className="px-3 py-2 rounded-[7px] bg-white/78 backdrop-blur-md border border-white shadow-2xs"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-[13px] font-bold text-[#132238]">
                    {col.title}
                  </span>
                  <span className="font-mono-tech text-[10px] font-semibold text-[#1D7BFF]">
                    G{idx + 1}
                  </span>
                </div>
                <div className="text-[10.5px] text-[#466080] mt-0.5">{col.criterion}</div>
              </div>
            ))}
          </div>

          {/* 8 Lab Rows */}
          <div className="space-y-1.5">
            {ATLAS_LABS.map((lab) => (
              <div
                key={lab.id}
                className="grid gap-2 items-stretch"
                style={{ gridTemplateColumns: '164px repeat(6, minmax(0, 1fr))' }}
              >
                {/* Row Label */}
                <div className="px-3 py-2.5 rounded-[7px] bg-white/70 backdrop-blur-md border border-white flex flex-col justify-center shadow-2xs">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-[13px] font-bold text-[#132238] truncate">
                      {lab.name}
                    </span>
                    <span className="font-mono-tech text-[10px] font-semibold text-[#E0282E]">
                      {lab.periodTag}
                    </span>
                  </div>
                  <div className="font-mono-tech text-[10.5px] text-[#1D7BFF] font-medium mt-0.5">
                    {lab.family}
                  </div>
                  <div className="text-[10px] text-[#5C7696] mt-0.5 truncate">{lab.origin}</div>
                </div>

                {/* 6 Archetype Cells */}
                {ATLAS_COLUMNS.map((col) => {
                  const cellModels = modelsByCell.get(`${lab.id}::${col.id}`) ?? [];

                  if (cellModels.length === 0) {
                    return (
                      <div
                        key={col.id}
                        className="rounded-[7px] border border-dashed border-white/80 bg-white/28 backdrop-blur-[3px] flex items-center justify-center min-h-[96px]"
                        aria-hidden="true"
                      >
                        <span className="font-mono-tech text-[10px] text-[#8DA5C4]">—</span>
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
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelectModel(model);
                              }
                            }}
                            className={`group relative flex-1 min-h-[96px] p-2.5 rounded-[7px] specimen-crystal border transition-all duration-150 cursor-pointer flex flex-col justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D7BFF] ${
                              isSelected
                                ? 'border-[#1D7BFF] ring-2 ring-[#1D7BFF] ring-offset-1 ring-offset-white'
                                : 'border-white hover:-translate-y-[1.5px]'
                            } ${!isMatched ? 'opacity-22 grayscale' : ''}`}
                          >
                            {/* 3px Luminous Spectral Left Edge */}
                            <span
                              className="absolute left-0 top-1.5 bottom-1.5 w-[3.5px] rounded-r-full"
                              style={{
                                backgroundColor: model.accentHex,
                                boxShadow: `0 0 8px ${model.accentHex}66`,
                              }}
                              aria-hidden="true"
                            />

                            {/* Top meta */}
                            <div className="flex items-center justify-between gap-1 pl-1">
                              <span className="font-mono-tech text-[10px] font-medium text-[#5C7696]">
                                {model.atomicTag}
                              </span>
                              <div className="flex items-center gap-1">
                                {model.openWeight && (
                                  <span
                                    title="开放权重"
                                    className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] px-1.5 py-0.2 rounded bg-[#EAF4FF] text-[#1D7BFF] font-semibold"
                                  >
                                    <LockOpen size={9.5} weight="bold" />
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
                                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity w-4.5 h-4.5 rounded-[4px] bg-[#1D7BFF] hover:bg-[#E0282E] text-white flex items-center justify-center cursor-pointer"
                                >
                                  <Plus size={11} weight="bold" />
                                </button>
                              </div>
                            </div>

                            {/* Center Symbol & Name + Compact Dual Rank Pills */}
                            <div className="pl-1 my-1">
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-display text-[17px] font-bold text-[#132238] leading-none">
                                  {model.symbol}
                                </span>
                                <span className="text-[11.5px] font-semibold text-[#132238] truncate">
                                  {model.name.replace(/^Gemini 4 |^Claude |^DeepSeek |^Llama 4 /, '')}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-1 font-mono-tech text-[10px] text-[#466080] flex-wrap">
                                <span>{model.contextWindow}</span>
                                <span>·</span>
                                <span>
                                  {model.inputPricePerM !== null
                                    ? `$${model.inputPricePerM}/M`
                                    : '自托管'}
                                </span>
                                {rankInfo?.aaRank !== undefined && (
                                  <span className="text-[9px] font-bold px-1 rounded bg-[#EAF4FF] text-[#1D7BFF]">
                                    AA#{rankInfo.aaRank}
                                  </span>
                                )}
                                {rankInfo?.designRank !== undefined && (
                                  <span className="text-[9px] font-bold px-1 rounded bg-[#FFF1F2] text-[#E0282E]">
                                    {rankInfo.designBoard === 'WebDev' ? '设' : 'DA'}#{rankInfo.designRank}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Orthogonal Bottom Heatmap Gauge */}
                            {metricVal !== null && (
                              <div className="pl-1 mt-1 flex items-center gap-1.5">
                                <div className="flex-1 h-[3px] rounded-full bg-[#DCE9F8] overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-300"
                                    style={{
                                      width: `${metricVal}%`,
                                      backgroundColor: model.accentHex,
                                    }}
                                  />
                                </div>
                                <span className="font-mono-tech text-[9.5px] font-bold text-[#132238]">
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
