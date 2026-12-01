import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Atom,
  Flask,
  MagnifyingGlass,
  Snowflake,
  X,
} from '@phosphor-icons/react';
import type { VeilPreset } from '../WinterAtmosphere';

interface MobileHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  veil: VeilPreset;
  onCycleVeil: () => void;
  compoundFormula: string;
  compoundCount: number;
  onOpenBench: () => void;
}

const VEIL_SHORT: Record<VeilPreset, string> = {
  clear: '清透',
  mist: '雪雾',
  frost: '霜白',
};

export function MobileHeader({
  searchQuery,
  onSearchChange,
  veil,
  onCycleVeil,
  compoundFormula,
  compoundCount,
  onOpenBench,
}: MobileHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [searchOpen]);

  const showSearchBar = searchOpen || searchQuery.length > 0;

  return (
    <header
      className="sticky top-0 z-30 glass-header"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="h-[52px] px-3.5 flex items-center justify-between gap-2">
        {/* Compact Brand Identity */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative w-8 h-8 rounded-[9px] bg-gradient-to-br from-[#1D7BFF] to-[#1356C8] text-white flex items-center justify-center shadow-[0_3px_12px_rgba(29,123,255,0.32)] shrink-0">
            <Atom size={17} weight="bold" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#E0282E] ring-2 ring-white" />
          </div>
          <div className="min-w-0 leading-tight">
            <h1 className="font-display text-[15.5px] font-bold tracking-tight text-[#132238] truncate">
              大模型万象谱
            </h1>
            <div className="font-mono-tech text-[9.5px] font-medium text-[#5C7696] tracking-wide">
              MODEL CODEX
            </div>
          </div>
        </div>

        {/* Right Action Pill Cluster */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Compound Bench Trigger Pill */}
          <button
            type="button"
            onClick={onOpenBench}
            aria-label="打开分子合成台"
            className="h-9 px-2.5 rounded-[10px] bg-white/88 active:bg-white border border-white shadow-[0_2px_8px_rgba(19,34,56,0.06)] flex items-center gap-1.5 transition-transform active:scale-95"
          >
            <Flask size={15} weight="fill" className="text-[#1D7BFF] shrink-0" />
            <span className="font-mono-tech text-[11px] font-bold text-[#E0282E] max-w-[54px] truncate">
              {compoundCount > 0 ? compoundFormula : '合成'}
            </span>
            {compoundCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#132238] text-white font-mono-tech text-[9.5px] font-bold flex items-center justify-center">
                {compoundCount}
              </span>
            )}
          </button>

          {/* Search Toggle Button */}
          <button
            type="button"
            onClick={() => {
              if (showSearchBar && !searchQuery) {
                setSearchOpen(false);
              } else {
                setSearchOpen((prev) => !prev);
              }
            }}
            aria-label="搜索元素或模型"
            aria-expanded={showSearchBar}
            className={`relative w-9 h-9 rounded-[10px] border flex items-center justify-center transition-all active:scale-95 ${
              showSearchBar
                ? 'bg-[#1D7BFF] text-white border-[#1D7BFF] shadow-[0_3px_10px_rgba(29,123,255,0.28)]'
                : 'bg-white/88 text-[#132238] border-white shadow-[0_2px_8px_rgba(19,34,56,0.06)]'
            }`}
          >
            <MagnifyingGlass size={16} weight="bold" />
            {searchQuery && !searchOpen && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#E0282E]" />
            )}
          </button>

          {/* Snow Veil Switcher */}
          <button
            type="button"
            onClick={onCycleVeil}
            aria-label={`切换背景光幕，当前${VEIL_SHORT[veil]}`}
            className="h-9 px-2 rounded-[10px] bg-white/88 active:bg-white border border-white shadow-[0_2px_8px_rgba(19,34,56,0.06)] flex items-center gap-1 text-[11px] font-semibold text-[#132238] transition-transform active:scale-95"
          >
            <Snowflake size={14} weight="bold" className="text-[#1D7BFF] shrink-0" />
            <span>{VEIL_SHORT[veil]}</span>
          </button>
        </div>
      </div>

      {/* Expandable Search Drawer Row */}
      <AnimatePresence initial={false}>
        {showSearchBar && (
          <motion.div
            key="mobile-search-bar"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/80"
          >
            <div className="px-3.5 py-2 flex items-center gap-2">
              <div className="relative flex-1">
                <MagnifyingGlass
                  size={15}
                  weight="bold"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5C7696] pointer-events-none"
                />
                <input
                  ref={inputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="搜索元素符号、模型名称或实验室…"
                  aria-label="搜索元素或模型"
                  className="w-full h-9 pl-9 pr-8 rounded-[10px] bg-white/95 border border-[#CBE2FF] text-[13px] text-[#132238] placeholder:text-[#748CA8] focus:outline-none focus:border-[#1D7BFF]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="清空搜索词"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#EAF3FF] text-[#466080] flex items-center justify-center"
                  >
                    <X size={11} weight="bold" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setSearchOpen(false);
                }}
                className="text-[12.5px] font-semibold text-[#466080] px-1.5 py-1 shrink-0"
              >
                取消
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
