import { useMemo, useState } from 'react';
import { Crown, LockOpen, Palette, Sparkle, Trophy } from '@phosphor-icons/react';
import { ATLAS_MODELS } from '../data/ecosystemModels';
import {
  AA_LEADERBOARD,
  DESIGN_ARENA_AGENTIC,
  DESIGN_ARENA_WEBSITE,
  RANKINGS_BY_MODEL_ID,
  WEBDEV_LEADERBOARD,
  type DesignLeaderboardEntry,
} from '../data/leaderboards';
import type { AtlasModel } from '../types/periodic';

interface LeaderboardViewProps {
  searchQuery: string;
  onSelectElement: (num: number) => void;
  onSelectAtlasModel: (model: AtlasModel) => void;
}

type DesignSubBoard = 'webdev' | 'website' | 'agentic';

const DESIGN_BOARD_META: Record<
  DesignSubBoard,
  { label: string; title: string; subtitle: string; rows: DesignLeaderboardEntry[]; minElo: number; maxElo: number }
> = {
  webdev: {
    label: 'WebDev Arena',
    title: 'LMArena WebDev 前端设计榜',
    subtitle: '2026-11-23 官方快照 · 盲测真实网页前端生成与视觉审美 (Elo)',
    rows: WEBDEV_LEADERBOARD,
    minElo: 1640,
    maxElo: 1840,
  },
  website: {
    label: 'DA 网页榜',
    title: 'Design Arena Website 网页视觉榜',
    subtitle: '2026-11-23 混合重评快照 · 聚焦纯网页视觉构图与交互质感 (Elo)',
    rows: DESIGN_ARENA_WEBSITE,
    minElo: 1280,
    maxElo: 1380,
  },
  agentic: {
    label: 'DA 代理榜',
    title: 'Design Arena Agentic 代理设计榜',
    subtitle: '2026-11-24 快照 · 评测多步前端工程代理与复杂 UI 交付能力 (Elo)',
    rows: DESIGN_ARENA_AGENTIC,
    minElo: 1240,
    maxElo: 1470,
  },
};

function getRankMedalStyle(rank: number): { bg: string; text: string; border: string } {
  if (rank === 1) return { bg: '#FEF3C7', text: '#92400E', border: '#F59E0B' };
  if (rank === 2) return { bg: '#F1F5F9', text: '#334155', border: '#94A3B8' };
  if (rank === 3) return { bg: '#FFEDD5', text: '#9A3412', border: '#FB923C' };
  if (rank <= 10) return { bg: '#EAF4FF', text: '#1356C8', border: '#9AC4F5' };
  return { bg: '#F4F7FB', text: '#3C5470', border: '#CBDDF2' };
}

export function LeaderboardView({
  searchQuery,
  onSelectElement,
  onSelectAtlasModel,
}: LeaderboardViewProps) {
  const [designSub, setDesignSub] = useState<DesignSubBoard>('webdev');
  const query = searchQuery.trim().toLowerCase();

  const designConfig = DESIGN_BOARD_META[designSub];

  const handleRowClick = (modelId?: string, linkedElementNumber?: number) => {
    if (linkedElementNumber) {
      onSelectElement(linkedElementNumber);
      return;
    }
    if (!modelId) return;
    const found = ATLAS_MODELS.find((m) => m.id === modelId);
    if (found) onSelectAtlasModel(found);
  };

  const filteredAA = AA_LEADERBOARD.filter((r) => {
    if (!query) return true;
    return `${r.name} ${r.lab} ${r.note ?? ''}`.toLowerCase().includes(query);
  });

  const filteredDesign = designConfig.rows.filter((r) => {
    if (!query) return true;
    return `${r.name} ${r.lab} ${r.note ?? ''}`.toLowerCase().includes(query);
  });

  // Dual-board cross-ranked all-rounders to give actionable synthesis and visually balance the right column
  const dualBoardLeaders = useMemo(() => {
    return ATLAS_MODELS.filter((m) => {
      const r = RANKINGS_BY_MODEL_ID[m.id];
      return r?.aaRank !== undefined && r.aaRank <= 10 && r?.designRank !== undefined && r.designRank <= 10;
    })
      .map((m) => ({ model: m, rank: RANKINGS_BY_MODEL_ID[m.id]! }))
      .sort((a, b) => (a.rank.aaRank! + a.rank.designRank!) - (b.rank.aaRank! + b.rank.designRank!))
      .slice(0, 6);
  }, []);

  return (
    <section className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-4 pb-24 space-y-4">
      {/* Top Banner — Clean direct typography, zero internal tool mentions */}
      <div className="glass-stage rounded-[12px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.025em] text-[#101E33]">
            2026 年 12 月权威双榜竞技台
          </h2>
          <p className="text-[13px] text-[#3C5470] mt-0.5">
            左栏为 Artificial Analysis 综合智能榜（v5.0.1 按最高档去重），右栏为前端与界面设计审美榜；点击任意入库模型可打开检视抽屉。
          </p>
          <p className="text-[12px] text-[#506A87] mt-1">
            榜单仅为参考，公开评测存在刷分与过拟合现象，请以实际使用体验为准。
          </p>
        </div>

        <div className="font-mono-tech text-[12px] font-medium text-[#3C5470] flex items-center gap-2">
          <Sparkle size={14} weight="fill" className="text-[#D92329]" aria-hidden="true" />
          <span>多源官方公开快照交叉核验 · 2026-11-23/24</span>
        </div>
      </div>

      {/* Side-by-Side Dual Arena Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        {/* LEFT ARENA: Artificial Analysis Intelligence Index v5.0.1 */}
        <div className="glass-stage rounded-[12px] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#D4E5F9] bg-white/88 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[7px] bg-[#132238] text-[#7CC4FF] flex items-center justify-center shadow-2xs">
                <Trophy size={16} weight="fill" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-[16px] font-bold text-[#101E33] leading-tight">
                  Artificial Analysis 智能总榜
                </h3>
                <p className="font-mono-tech text-[11.5px] text-[#506A87] mt-0.5">
                  AA Intelligence Index v5.0.1 · 2026-11-23 · 按模型最高档去重
                </p>
              </div>
            </div>
            <span className="font-mono-tech text-[12px] font-semibold text-[#1356C8]">
              {query ? `命中 ${filteredAA.length} 项` : `Top ${filteredAA.length}`}
            </span>
          </div>

          {/* Top 3 Podium Cards */}
          {!query && (
            <div className="p-3.5 pb-2 grid grid-cols-3 gap-2.5">
              {AA_LEADERBOARD.slice(0, 3).map((item) => {
                const medal = getRankMedalStyle(item.rank);
                return (
                  <button
                    key={item.modelId}
                    type="button"
                    onClick={() => handleRowClick(item.modelId, item.linkedElementNumber)}
                    className="p-3 rounded-[9px] bg-white border border-[#D4E5F9] hover:border-[#1D7BFF] shadow-2xs text-left transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-[1px] cursor-pointer"
                    style={{ borderTopWidth: '3px', borderTopColor: item.accentHex }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-mono-tech text-[11px] font-bold px-1.5 py-0.5 rounded border inline-flex items-center gap-1"
                        style={{ backgroundColor: medal.bg, color: medal.text, borderColor: medal.border }}
                      >
                        {item.rank === 1 && <Crown size={11} weight="fill" aria-hidden="true" />}
                        #{item.rank}
                      </span>
                      <span className="font-mono-tech text-[16px] font-bold text-[#101E33]">
                        {item.score.toFixed(1)}
                      </span>
                    </div>
                    <div className="font-display text-[14px] font-bold text-[#101E33] mt-2 truncate">
                      {item.name}
                    </div>
                    <div className="font-mono-tech text-[11px] text-[#506A87] mt-0.5 truncate">
                      {item.lab} · {item.tier}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Ranked Rows */}
          <div className="p-3.5 pt-2 space-y-1.5">
            {filteredAA.map((row) => {
              const medal = getRankMedalStyle(row.rank);
              const pct = Math.max(12, Math.min(100, (row.score / 66) * 100));
              return (
                <button
                  key={row.modelId}
                  type="button"
                  onClick={() => handleRowClick(row.modelId, row.linkedElementNumber)}
                  className="w-full px-3 py-2.5 rounded-[8px] bg-white/95 hover:bg-white border border-[#DCEBFC] hover:border-[#1D7BFF]/65 shadow-2xs flex items-center gap-3 text-left transition-[background-color,border-color] duration-150 cursor-pointer group"
                >
                  <span
                    className="font-mono-tech w-8.5 h-6.5 rounded-[5px] border text-[11.5px] font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: medal.bg, color: medal.text, borderColor: medal.border }}
                  >
                    #{row.rank}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display text-[14px] font-bold text-[#101E33] group-hover:text-[#1D7BFF] transition-colors truncate">
                        {row.name}
                      </span>
                      <span className="font-mono-tech text-[11px] font-medium text-[#506A87]">
                        {row.tier}
                      </span>
                      {row.openWeight && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] text-[#1356C8] font-semibold">
                          <LockOpen size={10.5} weight="bold" aria-hidden="true" />
                          开源
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 mt-1.5">
                      <div className="flex-1 h-[5px] rounded-full bg-[#E4EFFB] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: row.accentHex }}
                        />
                      </div>
                      {row.note && (
                        <span className="hidden sm:inline text-[11.5px] text-[#3C5470] shrink-0 max-w-[200px] truncate">
                          {row.note}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0 w-14">
                    <div className="font-mono-tech text-[15px] font-bold text-[#101E33]">
                      {row.score.toFixed(1)}
                    </div>
                    <div className="text-[11px] text-[#506A87]">{row.lab.split(' ')[0]}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT ARENA: Design / WebDev Arena + Cross-Board Synthesis Card */}
        <div className="space-y-4">
          <div className="glass-stage rounded-[12px] overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[#D4E5F9] bg-white/88 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-[7px] bg-[#D92329] text-white flex items-center justify-center shadow-2xs">
                  <Palette size={16} weight="bold" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-[16px] font-bold text-[#101E33] leading-tight">
                    {designConfig.title}
                  </h3>
                  <p className="font-mono-tech text-[11.5px] text-[#506A87] mt-0.5">
                    {designConfig.subtitle}
                  </p>
                </div>
              </div>

              {/* Sub-board Switcher */}
              <div
                className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[#FFF1F2] border border-[#FECDD3]"
                role="group"
                aria-label="切换设计子榜"
              >
                {(Object.keys(DESIGN_BOARD_META) as DesignSubBoard[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDesignSub(k)}
                    className={`px-2.5 py-1 rounded-[5px] text-[11.5px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      designSub === k
                        ? 'bg-[#D92329] text-white shadow-2xs'
                        : 'text-[#881337] hover:bg-white/80'
                    }`}
                  >
                    {DESIGN_BOARD_META[k].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Top 3 Podium Cards */}
            {!query && (
              <div className="p-3.5 pb-2 grid grid-cols-3 gap-2.5">
                {designConfig.rows.slice(0, 3).map((item) => {
                  const medal = getRankMedalStyle(item.rank);
                  const clickable = Boolean(item.modelId || item.linkedElementNumber);
                  return (
                    <button
                      key={`${designSub}-${item.rank}-${item.name}`}
                      type="button"
                      disabled={!clickable}
                      onClick={() => handleRowClick(item.modelId, item.linkedElementNumber)}
                      className={`p-3 rounded-[9px] bg-white border border-[#D4E5F9] shadow-2xs text-left transition-[transform,border-color,box-shadow] duration-150 ${
                        clickable
                          ? 'hover:border-[#D92329] hover:-translate-y-[1px] cursor-pointer'
                          : 'opacity-85 cursor-default'
                      }`}
                      style={{ borderTopWidth: '3px', borderTopColor: item.accentHex }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="font-mono-tech text-[11px] font-bold px-1.5 py-0.5 rounded border inline-flex items-center gap-1"
                          style={{ backgroundColor: medal.bg, color: medal.text, borderColor: medal.border }}
                        >
                          {item.rank === 1 && <Crown size={11} weight="fill" aria-hidden="true" />}
                          #{item.rank}
                        </span>
                        <span className="font-mono-tech text-[15.5px] font-bold text-[#D92329]">
                          {item.elo}
                        </span>
                      </div>
                      <div className="font-display text-[14px] font-bold text-[#101E33] mt-2 truncate">
                        {item.name}
                      </div>
                      <div className="font-mono-tech text-[11px] text-[#506A87] mt-0.5 truncate">
                        {item.lab}{item.tier ? ` · ${item.tier}` : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Ranked Rows */}
            <div className="p-3.5 pt-2 space-y-1.5">
              {filteredDesign.map((row) => {
                const medal = getRankMedalStyle(row.rank);
                const pct = Math.max(
                  14,
                  Math.min(
                    100,
                    ((row.elo - designConfig.minElo) / (designConfig.maxElo - designConfig.minElo)) * 100,
                  ),
                );
                const clickable = Boolean(row.modelId || row.linkedElementNumber);

                return (
                  <button
                    key={`${designSub}-${row.rank}-${row.name}`}
                    type="button"
                    disabled={!clickable}
                    onClick={() => handleRowClick(row.modelId, row.linkedElementNumber)}
                    className={`w-full px-3 py-2.5 rounded-[8px] bg-white/95 border border-[#DCEBFC] shadow-2xs flex items-center gap-3 text-left transition-[background-color,border-color] duration-150 group ${
                      clickable
                        ? 'hover:bg-white hover:border-[#D92329]/55 cursor-pointer'
                        : 'opacity-80 cursor-default'
                    }`}
                  >
                    <span
                      className="font-mono-tech w-8.5 h-6.5 rounded-[5px] border text-[11.5px] font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: medal.bg, color: medal.text, borderColor: medal.border }}
                    >
                      #{row.rank}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-display text-[14px] font-bold text-[#101E33] truncate ${
                            clickable ? 'group-hover:text-[#D92329] transition-colors' : ''
                          }`}
                        >
                          {row.name}
                        </span>
                        {row.tier && (
                          <span className="font-mono-tech text-[11px] font-medium text-[#881337]">
                            {row.tier}
                          </span>
                        )}
                        {!clickable && (
                          <span className="text-[11px] text-[#506A87]">上代参照</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5 mt-1.5">
                        <div className="flex-1 h-[5px] rounded-full bg-[#FFE4E6] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: row.accentHex }}
                          />
                        </div>
                        {row.note && (
                          <span className="hidden sm:inline text-[11.5px] text-[#3C5470] shrink-0 max-w-[200px] truncate">
                            {row.note}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 w-14">
                      <div className="font-mono-tech text-[15px] font-bold text-[#101E33]">
                        {row.elo}
                      </div>
                      <div className="text-[11px] text-[#506A87]">Elo</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Methodology Footer */}
            <div className="px-4 py-3 border-t border-[#D4E5F9] bg-white/70 text-[12px] text-[#3C5470] leading-relaxed">
              <strong className="text-[#101E33]">口径说明：</strong>LMArena WebDev Arena 与 Design Arena（Website / Agentic）各自独立计分，不混排；未入公开快照不编造名次。卡牌「设计 #N」优先标注 WebDev 官榜，其余明确标为 DA网页 或 DA代理。
            </div>
          </div>

          {/* Dual-Board Cross-Ranked Synthesis Card (Balances right column visually & adds real decision value) */}
          {!query && dualBoardLeaders.length > 0 && (
            <div className="glass-stage rounded-[12px] p-4 space-y-3">
              <div>
                <h3 className="font-display text-[16px] font-bold text-[#101E33]">
                  双榜前十全能主力对照
                </h3>
                <p className="text-[12.5px] text-[#3C5470] mt-0.5">
                  同时跻身 AA 智能总榜与前端设计榜前十的模型，兼顾复杂架构推理与界面审美交付
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {dualBoardLeaders.map(({ model, rank }) => (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => handleRowClick(model.id, model.linkedElementNumber)}
                    className="p-3 rounded-[9px] bg-white/95 hover:bg-white border border-[#DCEBFC] hover:border-[#1D7BFF] text-left transition-[border-color,transform] duration-150 hover:-translate-y-[1px] cursor-pointer"
                    style={{ borderLeftWidth: '3px', borderLeftColor: model.accentHex }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-[14px] font-bold text-[#101E33] truncate">
                        {model.name}
                      </span>
                      <span className="font-mono-tech text-[11px] text-[#506A87] shrink-0">
                        {model.lab.split(' ')[0]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 font-mono-tech text-[11.5px] font-bold">
                      <span className="text-[#1356C8]">AA #{rank.aaRank} ({rank.aaScore})</span>
                      <span className="text-[#D92329]">
                        {rank.designBoard === 'WebDev' ? 'WebDev' : rank.designBoard} #{rank.designRank}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#3C5470] mt-1 line-clamp-1">{model.compoundRole}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
