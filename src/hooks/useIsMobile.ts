import { useEffect, useState } from 'react';

/** 与 index.css 中桌面断点 `@media (min-width: 768px)` 同方向，避免 767–768px 分数像素区间判断不一致 */
const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

/**
 * Reactive viewport switcher strictly separating the Desktop workstation layout (>= 768px)
 * from the dedicated Mobile native-app layout (< 768px).
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const onChange = (event: MediaQueryListEvent) => setIsMobile(!event.matches);
    setIsMobile(!mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}
