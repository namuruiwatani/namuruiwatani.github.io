import type Lenis from 'lenis';

class ScrollLockController {
  private locks = new Set<string>();
  private savedScrollY = 0;
  private lenisInstance: Lenis | null = null;
  private onLockStateChange: ((locked: boolean) => void) | null = null;
  private prevStyles: {
    htmlOverflow: string;
    bodyOverflow: string;
    bodyPosition: string;
    bodyTop: string;
    bodyLeft: string;
    bodyRight: string;
    bodyWidth: string;
    bodyPaddingRight: string;
  } | null = null;

  public registerLenis(lenis: Lenis | null): void {
    this.lenisInstance = lenis;
    if (lenis && this.locks.size > 0) {
      lenis.stop();
    }
  }

  public registerPhysicsHook(cb: ((locked: boolean) => void) | null): void {
    this.onLockStateChange = cb;
  }

  public isLocked(): boolean {
    return this.locks.size > 0;
  }

  public getSavedScrollY(): number {
    return this.savedScrollY;
  }

  public acquire(id: string): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const wasLocked = this.locks.size > 0;
    this.locks.add(id);
    if (wasLocked) return;

    this.savedScrollY = this.lenisInstance
      ? Math.round(this.lenisInstance.scroll)
      : Math.round(window.scrollY || document.documentElement.scrollTop || 0);

    this.onLockStateChange?.(true);
    this.lenisInstance?.stop();

    const html = document.documentElement;
    const body = document.body;
    const scrollbarGap = Math.max(0, window.innerWidth - html.clientWidth);

    this.prevStyles = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      bodyPaddingRight: body.style.paddingRight,
    };

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${this.savedScrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    if (scrollbarGap > 0) {
      body.style.paddingRight = `${scrollbarGap}px`;
    }
  }

  public release(id: string): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!this.locks.has(id)) return;
    this.locks.delete(id);
    if (this.locks.size > 0) return;

    const html = document.documentElement;
    const body = document.body;

    if (this.prevStyles) {
      html.style.overflow = this.prevStyles.htmlOverflow;
      body.style.overflow = this.prevStyles.bodyOverflow;
      body.style.position = this.prevStyles.bodyPosition;
      body.style.top = this.prevStyles.bodyTop;
      body.style.left = this.prevStyles.bodyLeft;
      body.style.right = this.prevStyles.bodyRight;
      body.style.width = this.prevStyles.bodyWidth;
      body.style.paddingRight = this.prevStyles.bodyPaddingRight;
      this.prevStyles = null;
    }

    const restoreY = this.savedScrollY;
    window.scrollTo({ top: restoreY, behavior: 'auto' });

    if (this.lenisInstance) {
      this.lenisInstance.scrollTo(restoreY, { immediate: true });
      this.lenisInstance.start();
    }

    this.onLockStateChange?.(false);
  }
}

export const scrollLock = new ScrollLockController();
