import { motion, useReducedMotion } from 'motion/react';
import { Atom, Cards, GridFour, Trophy, Wallet } from '@phosphor-icons/react';
import type { ViewMode } from '../../types/periodic';

interface MobileBottomNavProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

const MOBILE_TABS: {
  id: ViewMode;
  label: string;
  accent: string;
  softBg: string;
  icon: typeof Atom;
}[] = [
  { id: 'gemini', label: '元素谱', accent: '#1D7BFF', softBg: '#EAF4FF', icon: Atom },
  { id: 'cards', label: '典藏卡', accent: '#E0282E', softBg: '#FFF1F2', icon: Cards },
  { id: 'leaderboard', label: '双榜单', accent: '#B45309', softBg: '#FEF3C7', icon: Trophy },
  { id: 'atlas', label: '生态库', accent: '#132238', softBg: '#E6EFF8', icon: GridFour },
  { id: 'pricing', label: '性价比', accent: '#0D9488', softBg: '#ECFDF5', icon: Wallet },
];

export function MobileBottomNav({ mode, onModeChange }: MobileBottomNavProps) {
  const reduceMotion = useReducedMotion();

  return (
    <nav
      aria-label="移动端主导航"
      className="fixed bottom-0 inset-x-0 z-30 glass-dock rounded-t-[18px]"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 6px)' }}
    >
      <div className="grid grid-cols-5 px-1.5 pt-1.5 pb-1">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(tab.id)}
              className="relative flex flex-col items-center justify-center py-1 rounded-[12px] transition-transform active:scale-95"
            >
              <span className="relative flex items-center justify-center w-11 h-7 rounded-full">
                {active && (
                  <motion.span
                    layoutId="mobile-bottom-nav-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 480, damping: 36 }
                    }
                    style={{ backgroundColor: tab.softBg }}
                    className="absolute inset-0 rounded-full"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  size={19}
                  weight={active ? 'fill' : 'regular'}
                  style={{ color: active ? tab.accent : '#5C7696' }}
                  className="relative z-10 transition-colors"
                />
              </span>
              <span
                className={`text-[10.5px] mt-0.5 leading-none transition-colors ${
                  active ? 'font-bold' : 'font-medium text-[#5C7696]'
                }`}
                style={active ? { color: tab.accent } : undefined}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
