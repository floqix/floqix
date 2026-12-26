import type { PageMeasures } from '@/lib/interfaces/PageMeasures';
import type { Render } from '@/lib/interfaces/Render';
import { RenderTotal } from './renderTotal';

// The renders of the parts of the app, as React's Profilers report them (see
// PagePerformance.recordRender): the latest, and each part's added up.
export class RenderRecords {
  // How many renders are kept, the latest.
  private static readonly KEPT = 5_000;

  private renders: Render[] = [];
  private readonly byPart = new Map<string, RenderTotal>();

  // Keeps render, and adds it to its part's.
  record(render: Render) {
    this.renders.push(render);
    if (this.renders.length > RenderRecords.KEPT * 2) this.renders = this.renders.slice(-RenderRecords.KEPT);
    const total = this.byPart.get(render.id) ?? new RenderTotal();
    total.record(render.ms);
    this.byPart.set(render.id, total);
  }

  // The latest renders, as a copy.
  latest(): Render[] {
    return this.renders.slice(-RenderRecords.KEPT);
  }

  // Every render added up, by the part it's of, as a copy.
  totals(): PageMeasures['renderTotals'] {
    return new Map([...this.byPart].map(([id, total]) => [id, total.summary()]));
  }

  // Forgets every render.
  clear() {
    this.renders = [];
    this.byPart.clear();
  }
}
