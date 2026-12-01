import { useState } from 'react';
import { Crown, LockOpen, Palette, Sparkle, Trophy } from '@phosphor-icons/react';
import { ATLAS_MODELS } from '../data/ecosystemModels';
import {
  AA_LEADERBOARD,
  DESIGN_ARENA_AGENTIC,
  DESIGN_ARENA_WEBSITE,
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
    subtitle: '2026-11-23 官方快照 · 盲测真实网页前端生成与视觉审美（Elo）',
    rows: WEBDEV_LEADERBOARD,
    minElo: 1640,
    maxElo: 1840,
  },
  website: {
    label: 'DA 网页榜',
    title: 'Design Arena Website 网页视觉榜',
    subtitle: '2026-11-23 混合重评快照 · 聚焦纯网页视觉构图与交互质感（Elo）',
    rows: DESIGN_ARENA_WEBSITE,
    minElo: 1280,
    maxElo: 1380,
  },
  agentic: {
    label: 'DA 代理榜',
    title: 'Design Arena Agentic 代理设计榜',
    subtitle: '2026-11-24 快照 · 评测多步前端工程代理与复杂 UI 交付能力（Elo）',
    rows: DESIGN_ARENA_AGENTIC,
    minElo: 1240,
    maxElo: 1470,
  },
};

function getRankMedalStyle(rank: number): { bg: string; text: string; border: string } {
  if (rank === 1) return { bg: '#FEF3C7', text: '#B45309', border: '#F59E0B' };
  if (rank === 2) return { bg: '#F1F5F9', text: '#334155', border: '#94A3B8' };
  if (rank === 3) return { bg: '#FFEDD5', text: '#9A3412', border: '#FB923C' };
  if (rank <= 10) return { bg: '#EAF4FF', text: '#1D7BFF', border: '#9AC4F5' };
  return { bg: '#F4F7FB', text: '#5C7696', border: '#DCE6F2' };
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

  return (
    <section className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-4 pb-24 space-y-4">
      {/* Top Banner */}
      <div className="glass-stage rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[19px] sm:text-[21px] font-bold tracking-tight text-[#132238]">
              2026 年 12 月权威双榜竞技台
            </h2>
            <span className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-[4px] bg-[#EAF4FF] text-[#1D7BFF] border border-[#CBE2FF]">
              单一版本严格同口径
            </span>
          </div>
          <p className="text-[12px] text-[#466080] mt-0.5">
            左栏为 Artificial Analysis 综合智能榜（v5.0.1 去重最高档），右栏为前端与界面设计审美榜；点击任意入库模型可直接打开检视抽屉。
          </p>
          <p className="text-[11px] text-[#748CA8] mt-1">
            注：榜单仅为参考，公开评测存在刷分与过拟合现象，请以实际使用体验为准。
          </p>
        </div>

        <div className="font-mono-tech text-[11px] text-[#5C7696] flex items-center gap-2">
          <Sparkle size={13} weight="fill" className="text-[#E0282E]" />
          <span>数据经 pi DeepSeek Search API 交叉核验 · 2026-11-23/24 快照</span>
        </div>
      </div>

      {/* Side-by-Side Dual Arena Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        {/* LEFT ARENA: Artificial Analysis Intelligence Index v5.0.1 */}
        <div className="glass-stage rounded-[12px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#D6E6FA]/80 bg-white/75 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[7px] bg-gradient-to-br from-[#1D7BFF] to-[#1356C8] text-white flex items-center justify-center shadow-xs">
                <Trophy size={16} weight="bold" />
              </span>
              <div>
                <h3 className="font-display text-[15.5px] font-bold text-[#132238] leading-tight">
                  Artificial Analysis 智能总榜
                </h3>
                <p className="font-mono-tech text-[10.5px] text-[#5C7696]">
                  AA Intelligence Index v5.0.1 · 2026-11-23 · 按模型最高档去重
                </p>
              </div>
            </div>
            <span className="font-mono-tech text-[10.5px] font-semibold px-2 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF]">
              Top {filteredAA.length}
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
                    className="p-2.5 rounded-[8px] bg-white/95 border border-white hover:border-[#1D7BFF]/60 shadow-2xs text-left transition-all hover:-translate-y-[1px] cursor-pointer"
                    style={{ borderTopWidth: '3px', borderTopColor: item.accentHex }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border inline-flex items-center gap-1"
                        style={{ backgroundColor: medal.bg, color: medal.text, borderColor: medal.border }}
                      >
                        {item.rank === 1 && <Crown size={10} weight="fill" />}
                        #{item.rank}
                      </span>
                      <span className="font-mono-tech text-[15px] font-bold text-[#132238]">
                        {item.score.toFixed(1)}
                      </span>
                    </div>
                    <div className="font-display text-[13px] font-bold text-[#132238] mt-1.5 truncate">
                      {item.name}
                    </div>
                    <div className="font-mono-tech text-[10px] text-[#5C7696] truncate">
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
                  className="w-full px-3 py-2 rounded-[7px] bg-white/88 hover:bg-white border border-white hover:border-[#1D7BFF]/55 shadow-2xs flex items-center gap-3 text-left transition-all cursor-pointer group"
                >
                  <span
                    className="font-mono-tech w-8 h-6 rounded-[5px] border text-[11px] font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: medal.bg, color: medal.text, borderColor: medal.border }}
                  >
                    #{row.rank}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-display text-[13px] font-bold text-[#132238] group-hover:text-[#1D7BFF] transition-colors truncate">
                        {row.name}
                      </span>
                      <span className="font-mono-tech text-[9.5px] px-1.5 py-0 rounded bg-[#F1F6FC] text-[#466080]">
                        {row.tier}
                      </span>
                      {row.openWeight && (
                        <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] px-1.5 py-0 rounded bg-[#EAF4FF] text-[#1D7BFF] font-semibold">
                          <LockOpen size={9} weight="bold" />
                          开源
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-[5px] rounded-full bg-[#E4EFFB] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: row.accentHex }}
                        />
                      </div>
                      {row.note && (
                        <span className="hidden sm:inline text-[10px] text-[#5C7696] shrink-0 max-w-[165px] truncate">
                          {row.note}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0 w-12">
                    <div className="font-mono-tech text-[14px] font-bold text-[#132238]">
                      {row.score.toFixed(1)}
                    </div>
                    <div className="text-[9.5px] text-[#748CA8]">{row.lab.split(' ')[0]}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT ARENA: Design / WebDev Arena (3 sub-boards switchable) */}
        <div className="glass-stage rounded-[12px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#D6E6FA]/80 bg-white/75 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[7px] bg-gradient-to-br from-[#E0282E] to-[#B91C1C] text-white flex items-center justify-center shadow-xs">
                <Palette size={16} weight="bold" />
              </span>
              <div>
                <h3 className="font-display text-[15.5px] font-bold text-[#132238] leading-tight">
                  {designConfig.title}
                </h3>
                <p className="font-mono-tech text-[10.5px] text-[#5C7696]">
                  {designConfig.subtitle}
                </p>
              </div>
            </div>

            {/* Sub-board Switcher */}
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-[6px] bg-[#FFF1F2] border border-[#FECDD3]">
              {(Object.keys(DESIGN_BOARD_META) as DesignSubBoard[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDesignSub(k)}
                  className={`px-2 py-1 rounded-[4px] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    designSub === k
                      ? 'bg-[#E0282E] text-white shadow-2xs'
                      : 'text-[#9F1239] hover:bg-white/70'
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
                    className={`p-2.5 rounded-[8px] bg-white/95 border border-white shadow-2xs text-left transition-all ${
                      clickable
                        ? 'hover:border-[#E0282E]/60 hover:-translate-y-[1px] cursor-pointer'
                        : 'opacity-85 cursor-default'
                    }`}
                    style={{ borderTopWidth: '3px', borderTopColor: item.accentHex }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border inline-flex items-center gap-1"
                        style={{ backgroundColor: medal.bg, color: medal.text, borderColor: medal.border }}
                      >
                        {item.rank === 1 && <Crown size={10} weight="fill" />}
                        #{item.rank}
                      </span>
                      <span className="font-mono-tech text-[14.5px] font-bold text-[#E0282E]">
                        {item.elo}
                      </span>
                    </div>
                    <div className="font-display text-[13px] font-bold text-[#132238] mt-1.5 truncate">
                      {item.name}
                    </div>
                    <div className="font-mono-tech text-[10px] text-[#5C7696] truncate">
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
                  className={`w-full px-3 py-2 rounded-[7px] bg-white/88 border border-white shadow-2xs flex items-center gap-3 text-left transition-all group ${
                    clickable
                      ? 'hover:bg-white hover:border-[#E0282E]/50 cursor-pointer'
                      : 'opacity-80 cursor-default'
                  }`}
                >
                  <span
                    className="font-mono-tech w-8 h-6 rounded-[5px] border text-[11px] font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: medal.bg, color: medal.text, borderColor: medal.border }}
                  >
                    #{row.rank}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`font-display text-[13px] font-bold text-[#132238] truncate ${
                          clickable ? 'group-hover:text-[#E0282E] transition-colors' : ''
                        }`}
                      >
                        {row.name}
                      </span>
                      {row.tier && (
                        <span className="font-mono-tech text-[9.5px] px-1.5 py-0 rounded bg-[#FFF1F2] text-[#9F1239]">
                          {row.tier}
                        </span>
                      )}
                      {!clickable && (
                        <span className="font-mono-tech text-[9.5px] px-1.5 py-0 rounded bg-[#F1F5F9] text-[#64748B]">
                          上代参照
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-[5px] rounded-full bg-[#FFE4E6] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: row.accentHex }}
                        />
                      </div>
                      {row.note && (
                        <span className="hidden sm:inline text-[10px] text-[#5C7696] shrink-0 max-w-[170px] truncate">
                          {row.note}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0 w-14">
                    <div className="font-mono-tech text-[14px] font-bold text-[#132238]">
                      {row.elo}
                    </div>
                    <div className="text-[9.5px] text-[#748CA8]">Elo</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Honest Methodology Footer */}
          <div className="px-4 py-2.5 border-t border-[#D6E6FA]/70 bg-white/55 text-[11px] text-[#5C7696] leading-relaxed">
            <strong>免责与口径提示：</strong>榜单仅为参考，存在刷分现象，以实际使用体验为准。LMArena WebDev Arena 与 Design Arena（Website / Agentic）各自独立计分，绝不混排；未入公开快照不编造名次。卡牌「设计 #N」优先标注 WebDev 官榜，其余明确标为 <code className="font-mono-tech text-[#132238]">DA网页</code> 或 <code className="font-mono-tech text-[#132238]">DA代理</code>。
          </div>
        </div>
      </div>
    </section>
  );
}
