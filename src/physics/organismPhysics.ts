import type { RouteId, KanjiMotif } from '../data/universeData';
export interface PhysicsSnapshot { time: number; route: RouteId; activeKanji: KanjiMotif['id'] | null }
class OrganismPhysicsEngine {
  private route: RouteId = 'home';
  private activeKanji: KanjiMotif['id'] | null = null;
  public setRoute(route: RouteId) { this.route = route; }
  public setActiveKanji(kanji: KanjiMotif['id'] | null) { this.activeKanji = kanji; }
  public getSnapshot(): PhysicsSnapshot { return {time: 0, route: this.route, activeKanji: this.activeKanji}; }
}
export const organismPhysics = new OrganismPhysicsEngine();
