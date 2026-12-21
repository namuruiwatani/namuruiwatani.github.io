import { useEffect, useRef, type RefObject } from 'react';
import { scrollLock } from './scrollLock';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

interface UseDialogA11yOptions {
  open: boolean;
  lockId: string;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function useDialogA11y({
  open,
  lockId,
  containerRef,
  initialFocusRef,
  onClose,
}: UseDialogA11yOptions): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    const triggerEl =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    scrollLock.acquire(lockId);

    const rafId = requestAnimationFrame(() => {
      const target = initialFocusRef?.current || containerRef.current;
      target?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        e.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || !container.contains(active) || active === first || active === container) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else {
        if (!active || !container.contains(active) || active === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown, true);
      scrollLock.release(lockId);

      if (triggerEl && triggerEl.isConnected) {
        requestAnimationFrame(() => {
          triggerEl.focus({ preventScroll: true });
        });
      }
    };
  }, [open, lockId, containerRef, initialFocusRef]);
}
