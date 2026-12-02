import { useEffect, useRef, type RefObject } from 'react';
import { useIsPresent } from 'motion/react';

/**
 * 统一的模态抽屉生命周期控制器（不渲染任何 DOM）。
 *
 * 必须渲染在 `<AnimatePresence>` 的子树内（与抽屉面板同级），这样：
 * - 进入：记住触发元素 → 焦点移入面板；
 * - 存续：仅最上层抽屉响应 Esc；Tab / Shift+Tab 在面板内循环；焦点被移到背景时拉回面板；
 * - 关闭（退场动画开始）：立即停止拦截并把焦点归还触发元素；
 * - 卸载（退场动画结束）：才释放滚动锁，避免退场期间背景可滚动。
 */

const layerStack: symbol[] = [];
let scrollLockCount = 0;
let savedBodyOverflow = '';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.getClientRects().length > 0 && !el.closest('[inert]'),
  );
}

interface ModalLayerProps {
  panelRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  /** 是否锁定 body 滚动（移动端底部抽屉需要） */
  lockScroll?: boolean;
}

export function ModalLayer({ panelRef, onClose, lockScroll = false }: ModalLayerProps) {
  const isPresent = useIsPresent();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // 滚动锁：覆盖整个挂载周期（含退场动画），引用计数支持多层叠加
  useEffect(() => {
    if (!lockScroll) return;
    if (scrollLockCount === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    scrollLockCount += 1;
    return () => {
      scrollLockCount -= 1;
      if (scrollLockCount === 0) {
        document.body.style.overflow = savedBodyOverflow;
      }
    };
  }, [lockScroll]);

  // 焦点管理 + Esc + 焦点陷阱：仅在「在场」期间生效
  useEffect(() => {
    if (!isPresent) return;

    const layerId = Symbol('modal-layer');
    layerStack.push(layerId);
    const isTopLayer = () => layerStack[layerStack.length - 1] === layerId;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const raf = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (panel && !panel.contains(document.activeElement)) {
        panel.focus({ preventScroll: true });
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isTopLayer() || e.isComposing) return;
      const panel = panelRef.current;
      if (!panel) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab') {
        const items = getFocusableElements(panel);
        if (items.length === 0) {
          e.preventDefault();
          panel.focus({ preventScroll: true });
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        const outside = !active || !panel.contains(active);
        if (e.shiftKey && (outside || active === first || active === panel)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (outside || active === last)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      if (!isTopLayer()) return;
      const panel = panelRef.current;
      if (panel && e.target instanceof Node && !panel.contains(e.target)) {
        panel.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusin', onFocusIn);

    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('focusin', onFocusIn);
      const idx = layerStack.indexOf(layerId);
      if (idx >= 0) layerStack.splice(idx, 1);
      if (trigger && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [isPresent, panelRef]);

  return null;
}

/** 当前是否有模态层处于打开状态（供全局快捷键判断） */
export function hasOpenModalLayer(): boolean {
  return layerStack.length > 0;
}
