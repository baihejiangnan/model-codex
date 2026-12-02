import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Crown, LockOpen, Palette, Trophy } from '@phosphor-icons/react';
import { ATLAS_MODELS } from '../../data/ecosystemModels';
import {
  AA_LEADERBOARD,
  DESIGN_ARENA_AGENTIC,
  DESIGN_ARENA_WEBSITE,
  WEBDEV_LEADERBOARD,
  type DesignLeaderboardEntry,
} from '../../data/leaderboards';
import type { AtlasModel } from '../../types/periodic';

interface MobileLeaderboardViewProps {
  searchQuery: string;
  onSelectElement: (num: number) => void;
  onSelectAtlasModel: (model: AtlasModel) => void;
}

type PrimaryBoard = 'aa' | 'design';
type DesignSubBoard = 'webdev' | 'website' | 'agentic';

const DESIGN_BOARD_META: Record<
  DesignSubBoard,
  {
    label: string;
    title: string;
    subtitle: string;
    rows: DesignLeaderboardEntry[];
    minElo: number;
    maxElo: number;
  }
> = {
  webdev: {
    label: 'WebDev Arena',
    title: 'LMArena WebDev 前端设计榜',
    subtitle: '2026-11-23 官方快照 · 前端生成与视觉审美 (Elo)',
    rows: WEBDEV_LEADERBOARD,
    minElo: 1640,
    maxElo: 1840,
  },
  website: {
    label: 'DA 网页榜',
    title: 'Design Arena Website 网页视觉榜',
    subtitle: '2026-11-23 混合重评 · 网页视觉构图与质感 (Elo)',
    rows: DESIGN_ARENA_WEBSITE,
    minElo: 1280,
    maxElo: 1380,
  },
  agentic: {
    label: 'DA 代理榜',
    title: 'Design Arena Agentic 代理设计榜',
    subtitle: '2026-11-24 快照 · 多步前端工程代理交付 (Elo)',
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

export function MobileLeaderboardView({
  searchQuery,
  onSelectElement,
  onSelectAtlasModel,
}: MobileLeaderboardViewProps) {
  const reduceMotion = useReducedMotion();
  const [board, setBoard] = useState<PrimaryBoard>('aa');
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
    <section className="px-3.5 pt-3 pb-24 space-y-3.5">
      {/* Top Primary Board Segmented Control */}
      <div className="glass-stage rounded-[15px] p-3 space-y-2.5">
        <div
          className="grid grid-cols-2 p-1 rounded-[11px] bg-white/85 border border-white shadow-2xs"
          role="tablist"
          aria-label="切换榜单类型"
        >
          {[
            { id: 'aa' as const, label: 'AA 智能总榜', icon: Trophy, activeBg: '#1D7BFF' },
            { id: 'design' as const, label: '前端设计榜', icon: Palette, activeBg: '#E0282E' },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = board === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setBoard(tab.id)}
                className={`relative h-9 rounded-[8px] flex items-center justify-center gap-1.5 text-[12.5px] font-bold transition-colors ${
                  active ? 'text-white' : 'text-[#466080]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-leaderboard-switch"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 36 }
                    }
                    style={{ backgroundColor: tab.activeBg }}
                    className="absolute inset-0 rounded-[8px] shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <Icon size={14} weight="fill" className="relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-board selector when Design is active */}
        {board === 'design' ? (
          <div className="space-y-1.5">
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-[9px] bg-[#FFF1F2] border border-[#FECDD3]">
              {(Object.keys(DESIGN_BOARD_META) as DesignSubBoard[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDesignSub(k)}
                  className={`py-1.5 rounded-[7px] text-[11px] font-bold transition-colors whitespace-nowrap ${
                    designSub === k ? 'bg-[#E0282E] text-white shadow-2xs' : 'text-[#9F1239]'
                  }`}
                >
                  {DESIGN_BOARD_META[k].label}
                </button>
              ))}
            </div>
            <div className="font-mono-tech text-[10px] text-[#5C7696] px-0.5">
              {designConfig.subtitle}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="font-mono-tech text-[10px] text-[#5C7696]">
              AA Intelligence Index v5.0.1 · 2026-11-23
            </span>
            <span className="font-mono-tech text-[10px] font-bold text-[#1D7BFF]">
              {query ? `命中 ${filteredAA.length} 项` : `Top ${filteredAA.length}`}
            </span>
          </div>
        )}

        <p className="text-[10.5px] text-[#748CA8] leading-snug px-0.5">
          注：榜单仅为参考，存在刷分现象，以实际使用体验为准。点击入库模型可查看详情。
        </p>
      </div>

      {/* BOARD BODY: AA INTELLIGENCE INDEX */}
      {board === 'aa' ? (
        <div className="space-y-3">
          {/* Mobile Hero Podium: #1 Full-Width Crown Card + #2 & #3 2-Column Split */}
          {!query && AA_LEADERBOARD.length >= 3 && (
            <div className="space-y-2">
              {(() => {
                const top1 = AA_LEADERBOARD[0];
                return (
                  <button
                    type="button"
                    onClick={() => handleRowClick(top1.modelId, top1.linkedElementNumber)}
                    className="w-full p-3.5 rounded-[14px] specimen-crystal border border-[#F59E0B]/60 text-left active:scale-[0.99] transition-transform"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,251,235,0.96) 0%, rgba(255,255,255,0.95) 60%, rgba(238,246,255,0.92) 100%)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold px-2 py-0.5 rounded-[6px] bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]">
                        <Crown size={12} weight="fill" />
                        NO.1 · AA 智能总榜冠军
                      </span>
                      <span className="font-mono-tech text-[22px] font-bold text-[#132238] leading-none">
                        {top1.score.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 mt-2">
                      <span className="font-display text-[17px] font-bold text-[#132238]">
                        {top1.name}
                      </span>
                      <span className="font-mono-tech text-[10.5px] text-[#5C7696] shrink-0">
                        {top1.lab} · {top1.tier}
                      </span>
                    </div>
                    {top1.note && (
                      <p className="text-[11px] text-[#466080] mt-1">{top1.note}</p>
                    )}
                  </button>
                );
              })()}

              <div className="grid grid-cols-2 gap-2">
                {AA_LEADERBOARD.slice(1, 3).map((item) => {
                  const medal = getRankMedalStyle(item.rank);
                  return (
                    <button
                      key={item.modelId}
                      type="button"
                      onClick={() => handleRowClick(item.modelId, item.linkedElementNumber)}
                      className="p-3 rounded-[13px] specimen-crystal border border-white text-left active:scale-[0.98] transition-transform"
                      style={{ borderTopWidth: '3px', borderTopColor: item.accentHex }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border"
                          style={{
                            backgroundColor: medal.bg,
                            color: medal.text,
                            borderColor: medal.border,
                          }}
                        >
                          #{item.rank}
                        </span>
                        <span className="font-mono-tech text-[17px] font-bold text-[#132238]">
                          {item.score.toFixed(1)}
                        </span>
                      </div>
                      <div className="font-display text-[13.5px] font-bold text-[#132238] mt-1.5 truncate">
                        {item.name}
                      </div>
                      <div className="font-mono-tech text-[10px] text-[#5C7696] truncate">
                        {item.lab} · {item.tier}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ranked Rows */}
          <div className="space-y-2">
            {filteredAA.map((row) => {
              const medal = getRankMedalStyle(row.rank);
              const pct = Math.max(12, Math.min(100, (row.score / 66) * 100));
              return (
                <button
                  key={row.modelId}
                  type="button"
                  onClick={() => handleRowClick(row.modelId, row.linkedElementNumber)}
                  className="w-full p-3 rounded-[13px] bg-white/92 active:bg-white border border-white shadow-[0_3px_12px_rgba(19,34,56,0.06)] flex items-center gap-2.5 text-left active:scale-[0.99] transition-transform"
                >
                  <span
                    className="font-mono-tech w-8 h-7 rounded-[7px] border text-[11px] font-bold flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: medal.bg,
                      color: medal.text,
                      borderColor: medal.border,
                    }}
                  >
                    #{row.rank}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-display text-[13.5px] font-bold text-[#132238] truncate">
                        {row.name}
                      </span>
                      <span className="font-mono-tech text-[9.5px] px-1.5 py-0.5 rounded bg-[#F1F6FC] text-[#466080]">
                        {row.tier}
                      </span>
                      {row.openWeight && (
                        <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9px] px-1.5 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF] font-semibold">
                          <LockOpen size={9} weight="bold" />
                          开源
                        </span>
                      )}
                    </div>
                    <div className="h-[5px] rounded-full bg-[#E4EFFB] overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: row.accentHex }}
                      />
                    </div>
                    {row.note && (
                      <div className="text-[10.5px] text-[#5C7696] mt-1 truncate">
                        {row.note}
                      </div>
                    )}
                  </div>

                  <div className="text-right shrink-0 w-12">
                    <div className="font-mono-tech text-[15px] font-bold text-[#132238]">
                      {row.score.toFixed(1)}
                    </div>
                    <div className="text-[9.5px] text-[#748CA8] truncate">
                      {row.lab.split(' ')[0]}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* BOARD BODY: DESIGN / WEBDEV ARENA */
        <div className="space-y-3">
          {!query && designConfig.rows.length >= 3 && (
            <div className="space-y-2">
              {(() => {
                const top1 = designConfig.rows[0];
                const clickable = Boolean(top1.modelId || top1.linkedElementNumber);
                return (
                  <button
                    type="button"
                    disabled={!clickable}
                    onClick={() => handleRowClick(top1.modelId, top1.linkedElementNumber)}
                    className="w-full p-3.5 rounded-[14px] specimen-crystal border border-[#FDA4AF] text-left active:scale-[0.99] transition-transform disabled:opacity-90"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,241,242,0.95) 0%, rgba(255,255,255,0.96) 60%, rgba(238,246,255,0.92) 100%)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold px-2 py-0.5 rounded-[6px] bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]">
                        <Crown size={12} weight="fill" />
                        NO.1 · {designConfig.label} 榜首
                      </span>
                      <span className="font-mono-tech text-[21px] font-bold text-[#E0282E] leading-none">
                        {top1.elo}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 mt-2">
                      <span className="font-display text-[17px] font-bold text-[#132238]">
                        {top1.name}
                      </span>
                      <span className="font-mono-tech text-[10.5px] text-[#5C7696] shrink-0">
                        {top1.lab}{top1.tier ? ` · ${top1.tier}` : ''}
                      </span>
                    </div>
                    {top1.note && (
                      <p className="text-[11px] text-[#466080] mt-1">{top1.note}</p>
                    )}
                  </button>
                );
              })()}

              <div className="grid grid-cols-2 gap-2">
                {designConfig.rows.slice(1, 3).map((item) => {
                  const medal = getRankMedalStyle(item.rank);
                  const clickable = Boolean(item.modelId || item.linkedElementNumber);
                  return (
                    <button
                      key={`${designSub}-${item.rank}-${item.name}`}
                      type="button"
                      disabled={!clickable}
                      onClick={() => handleRowClick(item.modelId, item.linkedElementNumber)}
                      className="p-3 rounded-[13px] specimen-crystal border border-white text-left active:scale-[0.98] transition-transform disabled:opacity-85"
                      style={{ borderTopWidth: '3px', borderTopColor: item.accentHex }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border"
                          style={{
                            backgroundColor: medal.bg,
                            color: medal.text,
                            borderColor: medal.border,
                          }}
                        >
                          #{item.rank}
                        </span>
                        <span className="font-mono-tech text-[16px] font-bold text-[#E0282E]">
                          {item.elo}
                        </span>
                      </div>
                      <div className="font-display text-[13.5px] font-bold text-[#132238] mt-1.5 truncate">
                        {item.name}
                      </div>
                      <div className="font-mono-tech text-[10px] text-[#5C7696] truncate">
                        {item.lab}{item.tier ? ` · ${item.tier}` : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ranked Rows */}
          <div className="space-y-2">
            {filteredDesign.map((row) => {
              const medal = getRankMedalStyle(row.rank);
              const pct = Math.max(
                14,
                Math.min(
                  100,
                  ((row.elo - designConfig.minElo) / (designConfig.maxElo - designConfig.minElo)) *
                    100,
                ),
              );
              const clickable = Boolean(row.modelId || row.linkedElementNumber);

              return (
                <button
                  key={`${designSub}-${row.rank}-${row.name}`}
                  type="button"
                  disabled={!clickable}
                  onClick={() => handleRowClick(row.modelId, row.linkedElementNumber)}
                  className={`w-full p-3 rounded-[13px] bg-white/92 border border-white shadow-[0_3px_12px_rgba(19,34,56,0.06)] flex items-center gap-2.5 text-left transition-transform ${
                    clickable ? 'active:scale-[0.99]' : 'opacity-80'
                  }`}
                >
                  <span
                    className="font-mono-tech w-8 h-7 rounded-[7px] border text-[11px] font-bold flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: medal.bg,
                      color: medal.text,
                      borderColor: medal.border,
                    }}
                  >
                    #{row.rank}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-display text-[13.5px] font-bold text-[#132238] truncate">
                        {row.name}
                      </span>
                      {row.tier && (
                        <span className="font-mono-tech text-[9.5px] px-1.5 py-0.5 rounded bg-[#FFF1F2] text-[#9F1239]">
                          {row.tier}
                        </span>
                      )}
                      {!clickable && (
                        <span className="font-mono-tech text-[9px] px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#64748B]">
                          上代参照
                        </span>
                      )}
                    </div>
                    <div className="h-[5px] rounded-full bg-[#FFE4E6] overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: row.accentHex }}
                      />
                    </div>
                    {row.note && (
                      <div className="text-[10.5px] text-[#5C7696] mt-1 truncate">
                        {row.note}
                      </div>
                    )}
                  </div>

                  <div className="text-right shrink-0 w-13">
                    <div className="font-mono-tech text-[14.5px] font-bold text-[#132238]">
                      {row.elo}
                    </div>
                    <div className="text-[9.5px] text-[#748CA8]">Elo</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="glass-stage rounded-[12px] p-3 text-[10.5px] text-[#5C7696] leading-relaxed">
            <strong>免责与口径提示：</strong>榜单仅为参考，存在刷分现象，以实际使用体验为准。LMArena WebDev Arena 与 Design Arena（Website / Agentic）各自独立计分，绝不混排。
          </div>
        </div>
      )}
    </section>
  );
}
