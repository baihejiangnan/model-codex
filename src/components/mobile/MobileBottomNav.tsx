import { motion, useReducedMotion } from 'motion/react';
import { Atom, Cards, GridFour, Trophy, Wallet } from '@phosphor-icons/react';
import type { ViewMode } from '../../types/periodic';

interface MobileBottomNavProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

/* Unified labels matching Desktop TopBar mental model */
const MOBILE_NAV_ITEMS: {
  id: ViewMode;
  label: string;
  icon: typeof Atom;
}[] = [
  { id: 'gemini', label: '周期表', icon: Atom },
  { id: 'cards', label: '典藏卡', icon: Cards },
  { id: 'leaderboard', label: '榜单', icon: Trophy },
  { id: 'atlas', label: '生态矩阵', icon: GridFour },
  { id: 'pricing', label: '订阅', icon: Wallet },
];

export function MobileBottomNav({ mode, onModeChange }: MobileBottomNavProps) {
  const reduceMotion = useReducedMotion();

  return (
    <nav
      aria-label="移动端主导航"
      className="fixed bottom-0 inset-x-0 z-30 glass-dock rounded-t-[16px]"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 6px)' }}
    >
      <div className="grid grid-cols-5 px-1.5 pt-1.5 pb-1">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;

          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onModeChange(item.id)}
              className="relative flex flex-col items-center justify-center py-1 rounded-[12px] transition-transform duration-150 active:scale-95"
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
                    className="absolute inset-0 rounded-full bg-[#132238] shadow-[0_3px_10px_rgba(16,30,51,0.16)]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  size={18}
                  weight={active ? 'fill' : 'regular'}
                  className={`relative z-10 transition-colors duration-150 ${
                    active ? 'text-[#7CC4FF]' : 'text-[#506A87]'
                  }`}
                  aria-hidden="true"
                />
              </span>
              <span
                className={`text-[11px] mt-1 leading-none transition-colors duration-150 ${
                  active ? 'font-bold text-[#101E33]' : 'font-medium text-[#506A87]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
