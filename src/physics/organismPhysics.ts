import type { KanjiMotif, RouteId } from '../data/universeData';

export interface TrailImpulse {
  x: number;
  y: number;
  vx: number;
  vy: number;
  strength: number;
  age: number;
}

export interface PhysicsSnapshot {
  nx: number;
  ny: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  speed: number;
  energy: number;
  scrollProgress: number;
  scrollVel: number;
  time: number;
  route: RouteId;
  activeKanji: KanjiMotif['id'] | null;
  trail: readonly TrailImpulse[];
}

type Listener = (snap: PhysicsSnapshot) => void;

class OrganismPhysicsEngine {
  private nx = 0;
  private ny = 0;
  private targetNx = 0;
  private targetNy = 0;
  private px = 0;
  private py = 0;
  private vx = 0;
  private vy = 0;
  private speed = 0;
  private energy = 0;
  private scrollProgress = 0;
  private lastScrollY = 0;
  private scrollVel = 0;
  private route: RouteId = 'home';
  private activeKanji: KanjiMotif['id'] | null = null;
  private trail: TrailImpulse[] = [];
  private listeners = new Set<Listener>();
  private rafId = 0;
  private started = false;
  private lastTime = 0;
  private elapsed = 0;
  private reducedMotion = false;
  private scrollLocked = false;

  public setScrollLocked(locked: boolean): void {
    this.scrollLocked = locked;
    if (!locked) {
      this.lastScrollY = window.scrollY;
    }
  }

  public start(): void {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.px = window.innerWidth * 0.5;
    this.py = window.innerHeight * 0.5;
    this.lastScrollY = window.scrollY;
    this.lastTime = performance.now();

    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('touchmove', this.onTouchMove, { passive: true });
    window.addEventListener('scroll', this.onScroll, { passive: true });

    this.rafId = requestAnimationFrame(this.loop);
  }

  public stop(): void {
    if (!this.started || typeof window === 'undefined') return;
    this.started = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('scroll', this.onScroll);
  }

  public setRoute(route: RouteId): void {
    this.route = route;
    this.energy = Math.min(1, this.energy + 0.55);
  }

  public setActiveKanji(kanji: KanjiMotif['id'] | null): void {
    if (this.activeKanji !== kanji) {
      this.activeKanji = kanji;
      this.energy = Math.min(1, this.energy + 0.35);
    }
  }

  public injectImpulse(strength = 0.6): void {
    this.energy = Math.min(1, this.energy + strength);
  }

  public subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public getSnapshot(): PhysicsSnapshot {
    return {
      nx: this.nx,
      ny: this.ny,
      px: this.px,
      py: this.py,
      vx: this.vx,
      vy: this.vy,
      speed: this.speed,
      energy: this.energy,
      scrollProgress: this.scrollProgress,
      scrollVel: this.scrollVel,
      time: this.elapsed,
      route: this.route,
      activeKanji: this.activeKanji,
      trail: this.trail,
    };
  }

  private onPointerMove = (e: PointerEvent) => {
    this.pushPointer(e.clientX, e.clientY);
  };

  private onTouchMove = (e: TouchEvent) => {
    if (e.touches.length > 0) {
      this.pushPointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  private pushPointer(clientX: number, clientY: number) {
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    const nextNx = (clientX / w) * 2 - 1;
    const nextNy = -((clientY / h) * 2 - 1);

    const dvx = nextNx - this.targetNx;
    const dvy = nextNy - this.targetNy;
    const deltaSpeed = Math.min(Math.hypot(dvx, dvy) * 18, 2.5);

    this.px = clientX;
    this.py = clientY;
    this.targetNx = nextNx;
    this.targetNy = nextNy;

    if (!this.reducedMotion && deltaSpeed > 0.015) {
      this.vx = this.vx * 0.55 + dvx * 16;
      this.vy = this.vy * 0.55 + dvy * 16;
      this.energy = Math.min(1, this.energy + deltaSpeed * 0.22);

      this.trail.unshift({
        x: nextNx,
        y: nextNy,
        vx: dvx * 12,
        vy: dvy * 12,
        strength: Math.min(1, 0.25 + deltaSpeed * 0.5),
        age: 0,
      });
      if (this.trail.length > 22) {
        this.trail.length = 22;
      }
    }
  }

  private onScroll = () => {
    if (this.scrollLocked) return;
    const sy = window.scrollY;
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    this.scrollProgress = Math.min(Math.max(sy / maxScroll, 0), 1);
    const dy = sy - this.lastScrollY;
    this.lastScrollY = sy;
    if (!this.reducedMotion) {
      this.scrollVel = Math.max(-2.5, Math.min(2.5, this.scrollVel + dy * 0.008));
      this.energy = Math.min(1, this.energy + Math.min(Math.abs(dy) * 0.002, 0.3));
    }
  };

  private loop = (now: number) => {
    const dt = Math.min((now - this.lastTime) * 0.001, 0.05);
    this.lastTime = now;
    this.elapsed += this.reducedMotion ? dt * 0.12 : dt;

    const lerpFactor = 1 - Math.exp(-9.0 * dt);
    this.nx += (this.targetNx - this.nx) * lerpFactor;
    this.ny += (this.targetNy - this.ny) * lerpFactor;

    const decay = Math.exp(-4.2 * dt);
    this.vx *= decay;
    this.vy *= decay;
    this.scrollVel *= Math.exp(-5.0 * dt);
    this.energy *= Math.exp(-1.55 * dt);
    this.speed = Math.hypot(this.vx, this.vy);

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].age += dt;
      this.trail[i].strength *= Math.exp(-1.9 * dt);
      if (this.trail[i].strength < 0.02 || this.trail[i].age > 2.2) {
        this.trail.splice(i, 1);
      }
    }

    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));

    this.rafId = requestAnimationFrame(this.loop);
  };
}

export const organismPhysics = new OrganismPhysicsEngine();
