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

const NAV_ITEMS: { id: ViewMode; label: string; icon: typeof Atom }[] = [
  { id: 'gemini', label: '周期表', icon: Atom },
  { id: 'cards', label: '典藏卡牌', icon: Cards },
  { id: 'leaderboard', label: '榜单', icon: Trophy },
  { id: 'atlas', label: '生态矩阵', icon: GridFour },
  { id: 'pricing', label: '订阅推荐', icon: Wallet },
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
      {/* Rigid 3-column grid: center navigation stays mathematically pinned across all views */}
      <div className="max-w-[1600px] mx-auto h-full px-3 sm:px-5 grid grid-cols-[auto_1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-3 lg:gap-4">
        {/* Left: Strong Brand Wordmark */}
        <div className="flex items-center gap-2.5 justify-self-start min-w-0">
          <div className="relative w-8 h-8 rounded-[7px] bg-gradient-to-br from-[#1D7BFF] to-[#1356C8] text-white flex items-center justify-center shadow-[0_3px_10px_rgba(29,123,255,0.3)] shrink-0">
            <Atom size={17} weight="bold" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#D92329] ring-2 ring-white" />
          </div>
          <div className="flex items-baseline gap-2 min-w-0">
            <h1 className="sr-only lg:not-sr-only font-display text-[17px] font-bold tracking-[-0.025em] text-[#101E33] whitespace-nowrap">
              大模型万象谱
            </h1>
            <span className="hidden xl:inline text-[12px] font-medium text-[#506A87] whitespace-nowrap">
              Model Codex
            </span>
          </div>
        </div>

        {/* Exact Center: Cohesive Ink-Navy Segmented Site Navigation (semantic aria-current="page") */}
        <nav
          className="justify-self-center inline-flex items-center p-1 rounded-[9px] bg-white/85 border border-[#D4E5F9]/85 shadow-[0_2px_10px_rgba(16,30,51,0.05)]"
          aria-label="主视图导航"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onModeChange(item.id)}
                className={`relative inline-flex items-center justify-center gap-1.5 px-3 lg:px-3.5 h-8 rounded-[6px] text-[13px] font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active ? 'text-white' : 'text-[#3C5470] hover:text-[#101E33]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="topbar-active-nav-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 36 }
                    }
                    className="absolute inset-0 rounded-[6px] bg-[#132238] shadow-[0_3px_10px_rgba(16,30,51,0.18)]"
                    aria-hidden="true"
                  >
                    <span className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#60B2FF]/90" />
                  </motion.span>
                )}
                <Icon
                  size={14}
                  weight={active ? 'fill' : 'bold'}
                  className={`relative z-10 shrink-0 ${active ? 'text-[#7CC4FF]' : ''}`}
                  aria-hidden="true"
                />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Global Controls (Resource Portals + Snow Veil + Search) */}
        <div className="flex items-center gap-2 justify-self-end">
          {/* Quick Resource Portals Popover */}
          <div ref={popoverRef} className="relative">
            <button
              type="button"
              onClick={() => setLinksOpen((prev) => !prev)}
              aria-expanded={linksOpen}
              aria-label="打开实用网站导航"
              title="精选 AI 实用网站：AI HOT / AiCheap / AI使用指南 / 权威原榜"
              className={`inline-flex items-center justify-center gap-1.5 w-8 lg:w-auto lg:px-2.5 h-8 rounded-[7px] border text-[12.5px] font-semibold shadow-2xs transition-[background-color,border-color,color,transform] duration-150 whitespace-nowrap cursor-pointer active:translate-y-[1px] ${
                linksOpen
                  ? 'bg-[#132238] text-white border-[#132238]'
                  : 'bg-white/90 hover:bg-white border-[#D6E6FA] text-[#101E33] hover:border-[#1D7BFF]/55'
              }`}
            >
              <Compass
                size={14}
                weight="bold"
                className={linksOpen ? 'text-[#7CC4FF] shrink-0' : 'text-[#1D7BFF] shrink-0'}
                aria-hidden="true"
              />
              <span className="hidden lg:inline">导航</span>
            </button>

            <AnimatePresence>
              {linksOpen && (
                <motion.div
                  key="topbar-links-popover"
                  initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-10 z-50 w-[370px] rounded-[12px] p-4 glass-drawer border border-[#D4E5F9] shadow-[0_18px_46px_rgba(16,30,51,0.16)] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Compass size={16} weight="bold" className="text-[#1D7BFF]" aria-hidden="true" />
                      <span className="font-display text-[14px] font-bold text-[#101E33]">
                        精选实用网站传送门
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLinksOpen(false)}
                      aria-label="关闭传送门"
                      className="w-6 h-6 rounded-[5px] text-[#506A87] hover:text-[#101E33] hover:bg-[#EEF5FD] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X size={14} weight="bold" />
                    </button>
                  </div>

                  {/* Primary Recommended Sites */}
                  <div className="space-y-2">
                    {featuredLinks.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block p-2.5 rounded-[8px] bg-white hover:bg-[#F8FBFF] border border-[#DCEBFC] hover:border-[#1D7BFF]/55 shadow-2xs transition-[background-color,border-color] duration-150"
                        style={{ borderLeftWidth: '3px', borderLeftColor: item.accentHex }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-2 min-w-0">
                            <span className="font-display text-[13.5px] font-bold text-[#101E33] group-hover:text-[#1D7BFF] transition-colors truncate">
                              {item.name}
                            </span>
                            <span className="text-[11px] font-semibold text-[#506A87] shrink-0">
                              {item.category}
                            </span>
                          </div>
                          <ArrowUpRight
                            size={14}
                            weight="bold"
                            className="text-[#506A87] group-hover:text-[#1D7BFF] transition-colors shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-[12px] text-[#3C5470] mt-1 line-clamp-2 leading-snug">
                          {item.description}
                        </p>
                      </a>
                    ))}
                  </div>

                  {/* Official Benchmark / Gateway Quick Links */}
                  <div className="pt-2.5 border-t border-[#DCEBFC] grid grid-cols-2 gap-1.5">
                    {refLinks.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group px-2.5 py-2 rounded-[7px] bg-white hover:bg-[#F8FBFF] border border-[#DCEBFC] hover:border-[#1D7BFF]/45 flex items-center justify-between gap-1 text-[12px] font-semibold text-[#101E33] hover:text-[#1D7BFF] transition-colors"
                      >
                        <span className="truncate">{item.name}</span>
                        <ArrowUpRight
                          size={12}
                          weight="bold"
                          className="shrink-0 text-[#506A87] group-hover:text-[#1D7BFF] transition-colors"
                          aria-hidden="true"
                        />
                      </a>
                    ))}
                  </div>

                  <p className="text-[11px] text-[#506A87] leading-snug">
                    外部站点仅作资讯、比价与查榜参考，本站不对外部交易作担保。
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onCycleVeil}
            title="按 V 切换背景光幕：清透 / 雪雾 / 霜白"
            aria-label={`切换背景光幕，当前：${VEIL_LABELS[veil]}`}
            className="inline-flex items-center justify-center gap-1.5 w-8 lg:w-auto lg:px-2.5 h-8 rounded-[7px] bg-white/90 hover:bg-white border border-[#D6E6FA] hover:border-[#1D7BFF]/55 text-[12.5px] font-semibold text-[#101E33] shadow-2xs transition-[background-color,border-color,transform] duration-150 whitespace-nowrap cursor-pointer active:translate-y-[1px]"
          >
            <Snowflake size={14} weight="bold" className="text-[#1D7BFF] shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{VEIL_LABELS[veil]}</span>
          </button>

          <div className="relative w-36 lg:w-48">
            <MagnifyingGlass
              size={14}
              weight="bold"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#506A87] pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜元素 / 模型 (/)"
              aria-label="搜索元素或模型"
              className="w-full h-8 pl-8 pr-6 rounded-[7px] bg-white/92 border border-[#D6E6FA] text-[13px] text-[#101E33] placeholder:text-[#506A87] shadow-2xs focus:outline-none focus:bg-white focus:border-[#1D7BFF] transition-[background-color,border-color] duration-150"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="清空搜索"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#506A87] hover:text-[#101E33] cursor-pointer"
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
