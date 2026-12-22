import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import type { PerformanceReading } from '@/lib/interfaces/PerformanceReading';
import type { SetupFact } from './interfaces/SetupFact';

// How the app runs, as of a reading, in short facts, each rated as the Setup section
// colours it (see SetupSection): the dev server, open DevTools and costly switches worth
// a look, and drawing in software a problem.
export class SetupFacts {
  static of({ setup, computer }: PerformanceReading): SetupFact[] {
    const software = PerformanceStats.softwareDrawing(setup.gpu, setup.hardwareAcceleration);
    return [
      { text: setup.devServer ? "From Vite's dev server" : 'The built app', rating: setup.devServer ? 'look' : 'fine' },
      { text: setup.devTools ? 'DevTools open' : 'DevTools closed', rating: setup.devTools ? 'look' : 'fine' },
      { text: software ? 'Drawn in software' : 'Drawn on the GPU', rating: software ? 'problem' : 'fine' },
      ...setup.switches.map((name): SetupFact => ({ text: `--${name}`, rating: 'look' })),
      { text: `${computer.cores} cores, ${PerformanceStats.formatBytes(computer.memory)}`, rating: 'fine' },
      { text: `Electron ${setup.versions.electron}`, rating: 'fine' },
    ];
  }
}
