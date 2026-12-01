import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Atom,
  Cards,
  Compass,
  GridFour,
  MagnifyingGlass,
  Snowflake,
  Trophy,
  Wallet,
  X,
} from '@phosphor-icons/react';
import { USEFUL_RESOURCES } from '../data/resources';
import type { ViewMode } from '../types/periodic';
import type { VeilPreset } from './WinterAtmosphere';

interface TopBarProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  veil: VeilPreset;
  onCycleVeil: () => void;
}

const VEIL_LABELS: Record<VeilPreset, string> = {
  clear: '清透',
  mist: '雪雾',
  frost: '霜白',
};

const NAV_TABS: { id: ViewMode; label: string; activeBg: string; icon: typeof Atom }[] = [
  { id: 'gemini', label: '周期表', activeBg: '#1D7BFF', icon: Atom },
  { id: 'cards', label: '典藏卡牌', activeBg: '#E0282E', icon: Cards },
  { id: 'leaderboard', label: '榜单', activeBg: '#B45309', icon: Trophy },
  { id: 'atlas', label: '生态矩阵', activeBg: '#132238', icon: GridFour },
  { id: 'pricing', label: '订阅推荐', activeBg: '#0D9488', icon: Wallet },
];

export function TopBar({
  mode,
  onModeChange,
  searchQuery,
  onSearchChange,
  veil,
  onCycleVeil,
}: TopBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [linksOpen, setLinksOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape' && linksOpen) {
        setLinksOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [linksOpen]);

  useEffect(() => {
    if (!linksOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setLinksOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [linksOpen]);

  const featuredLinks = USEFUL_RESOURCES.filter((r) => r.featured);
  const refLinks = USEFUL_RESOURCES.filter((r) => !r.featured);

  return (
    <header className="sticky top-0 z-30 h-14 glass-header">
      {/* Rigid 3-column grid: center nav is mathematically pinned at x=50% across ALL views, ZERO buttons appear/disappear */}
      <div className="max-w-[1600px] mx-auto h-full px-3 sm:px-5 grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
        {/* Left: Invariant Brand Identity */}
        <div className="flex items-center gap-2.5 justify-self-start min-w-0">
          <div className="relative w-7.5 h-7.5 rounded-[6px] bg-gradient-to-br from-[#1D7BFF] to-[#1356C8] text-white flex items-center justify-center shadow-[0_3px_12px_rgba(29,123,255,0.35)] shrink-0">
            <Atom size={16} weight="bold" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#E0282E] ring-2 ring-white" />
          </div>
          <div className="flex items-baseline gap-2 min-w-0">
            <h1 className="font-display text-[15px] font-bold tracking-tight text-[#132238] whitespace-nowrap">
              大模型万象谱
            </h1>
            <span className="hidden xl:inline font-mono-tech text-[10.5px] text-[#466080] whitespace-nowrap">
              Model Codex · 2026
            </span>
          </div>
        </div>

        {/* Exact Center: 5-Tab Segmented Switcher with Silky Spring layoutId Indicator */}
        <nav
          className="justify-self-center inline-flex items-center p-1 rounded-[8px] bg-white/75 border border-white shadow-[0_2px_12px_rgba(19,34,56,0.06)]"
          role="tablist"
          aria-label="主视图切换"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(tab.id)}
                className={`relative inline-flex items-center justify-center gap-1.5 w-[78px] lg:w-[88px] h-7 rounded-[6px] text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'text-white' : 'text-[#466080] hover:text-[#132238]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="topbar-active-tab-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 36 }
                    }
                    style={{ backgroundColor: tab.activeBg }}
                    className="absolute inset-0 rounded-[6px] shadow-[0_3px_10px_rgba(19,34,56,0.18)]"
                    aria-hidden="true"
                  />
                )}
                <Icon size={13.5} weight="bold" className="relative z-10 shrink-0" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Invariant Global Controls (Resource Portals + Snow Veil + Quick Search — fixed width, never shifts) */}
        <div className="flex items-center gap-2 justify-self-end">
          {/* Quick Resource Portals Popover */}
          <div ref={popoverRef} className="relative">
            <button
              type="button"
              onClick={() => setLinksOpen((prev) => !prev)}
              aria-expanded={linksOpen}
              aria-label="打开精选实用网站导航"
              title="精选 AI 实用网站：AI HOT / AiCheap / AI使用指南 / 权威原榜"
              className={`inline-flex items-center justify-center gap-1 w-[68px] h-8 rounded-[6px] border text-[11.5px] font-semibold shadow-2xs transition-colors whitespace-nowrap cursor-pointer active:translate-y-[1px] ${
                linksOpen
                  ? 'bg-[#1D7BFF] text-white border-[#1D7BFF]'
                  : 'bg-white/82 hover:bg-white border-white text-[#132238]'
              }`}
            >
              <Compass
                size={13.5}
                weight="bold"
                className={linksOpen ? 'text-white shrink-0' : 'text-[#0D9488] shrink-0'}
              />
              <span>导航</span>
            </button>

            <AnimatePresence>
              {linksOpen && (
                <motion.div
                  key="topbar-links-popover"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-10 z-50 w-[360px] rounded-[12px] p-3.5 glass-drawer border border-white shadow-[0_18px_46px_rgba(19,34,56,0.18)] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Compass size={15} weight="bold" className="text-[#0D9488]" />
                      <span className="font-display text-[13.5px] font-bold text-[#132238]">
                        精选实用网站传送门
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLinksOpen(false)}
                      aria-label="关闭传送门"
                      className="text-[#748CA8] hover:text-[#132238] cursor-pointer"
                    >
                      <X size={14} weight="bold" />
                    </button>
                  </div>

                  {/* Primary 3 Recommended Sites */}
                  <div className="space-y-1.5">
                    {featuredLinks.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block p-2.5 rounded-[8px] bg-white/90 hover:bg-white border border-white hover:border-[#1D7BFF]/55 shadow-2xs transition-all"
                        style={{ borderLeftWidth: '3px', borderLeftColor: item.accentHex }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-display text-[13px] font-bold text-[#132238] group-hover:text-[#1D7BFF] truncate">
                              {item.name}
                            </span>
                            <span
                              className="font-mono-tech text-[9px] font-bold px-1.5 py-0.5 rounded text-white shrink-0"
                              style={{ backgroundColor: item.accentHex }}
                            >
                              {item.category}
                            </span>
                          </div>
                          <ArrowUpRight
                            size={13}
                            weight="bold"
                            className="text-[#748CA8] group-hover:text-[#1D7BFF] shrink-0"
                          />
                        </div>
                        <p className="text-[11px] text-[#466080] mt-0.5 line-clamp-2 leading-snug">
                          {item.description}
                        </p>
                      </a>
                    ))}
                  </div>

                  {/* Official Benchmark / Gateway Quick Links */}
                  <div className="pt-2 border-t border-[#DCEBFC] grid grid-cols-2 gap-1.5">
                    {refLinks.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group px-2.5 py-1.5 rounded-[7px] bg-white/85 hover:bg-white border border-white hover:border-[#1D7BFF]/45 flex items-center justify-between gap-1 text-[11.5px] font-semibold text-[#132238] hover:text-[#1D7BFF] transition-colors"
                      >
                        <span className="truncate">{item.name}</span>
                        <ArrowUpRight size={11.5} weight="bold" className="shrink-0 text-[#748CA8] group-hover:text-[#1D7BFF]" />
                      </a>
                    ))}
                  </div>

                  <p className="text-[9.5px] text-[#748CA8] leading-snug">
                    注：外部站点仅作资讯、比价与查榜参考，本站不对外部交易作担保。
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onCycleVeil}
            title="按 V 切换背景光幕：清透 / 雪雾 / 霜白"
            className="inline-flex items-center justify-center gap-1 w-[68px] h-8 rounded-[6px] bg-white/82 hover:bg-white border border-white text-[11.5px] font-semibold text-[#132238] shadow-2xs transition-colors whitespace-nowrap cursor-pointer active:translate-y-[1px]"
          >
            <Snowflake size={13} weight="bold" className="text-[#1D7BFF] shrink-0" />
            <span>{VEIL_LABELS[veil]}</span>
          </button>

          <div className="relative w-28 sm:w-36 lg:w-44">
            <MagnifyingGlass
              size={13.5}
              weight="bold"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#748CA8] pointer-events-none"
            />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜元素 / 模型 (/)"
              aria-label="搜索元素或模型"
              className="w-full h-8 pl-8 pr-6 rounded-[6px] bg-white/84 border border-white text-[12px] text-[#132238] placeholder:text-[#748CA8] shadow-2xs focus:outline-none focus:bg-white focus:border-[#1D7BFF] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="清空搜索"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#748CA8] hover:text-[#132238] cursor-pointer"
              >
                <X size={13} weight="bold" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
