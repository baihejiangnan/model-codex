import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Atom,
  Cards,
  GridFour,
  MagnifyingGlass,
  Snowflake,
  Trophy,
  Wallet,
  X,
} from '@phosphor-icons/react';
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
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
            <span className="hidden lg:inline font-mono-tech text-[10.5px] text-[#466080] whitespace-nowrap">
              Model Codex · 2026
            </span>
          </div>
        </div>

        {/* Exact Center: 3-Tab Segmented Switcher with Silky Spring layoutId Indicator */}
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

        {/* Right: Invariant Global Controls (Snow Veil + Quick Search — fixed width, never shifts) */}
        <div className="flex items-center gap-2 justify-self-end">
          <button
            type="button"
            onClick={onCycleVeil}
            title="按 V 切换背景光幕：清透 / 雪雾 / 霜白"
            className="inline-flex items-center justify-center gap-1 w-[68px] h-8 rounded-[6px] bg-white/82 hover:bg-white border border-white text-[11.5px] font-semibold text-[#132238] shadow-2xs transition-colors whitespace-nowrap cursor-pointer active:translate-y-[1px]"
          >
            <Snowflake size={13} weight="bold" className="text-[#1D7BFF] shrink-0" />
            <span>{VEIL_LABELS[veil]}</span>
          </button>

          <div className="relative w-28 sm:w-40 lg:w-48">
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
