import { useState } from 'react';
import { Tabs } from 'radix-ui';
import { DemoPanel } from '@/pages/performance-review/components/DemoPanel';
import { PageHeading } from '@/pages/performance-review/components/PageHeading';
import { PageSections } from '@/pages/performance-review/components/PageSections';
import { RatingMark } from '@/pages/performance-review/components/RatingMark';
import { CoveredTime } from '@/pages/performance-review/lib/coveredTime';
import type { Vital } from '@/pages/performance-review/lib/interfaces/Vital';
import { SampleFigures } from '@/pages/performance-review/lib/sampleFigures';
import { Vitals } from '@/pages/performance-review/lib/vitals';
import { SetupLine } from './components/SetupLine';
import { VitalTile } from './components/vital-tile/VitalTile';

// Option A, a verdict and four figures: the page opens on a line that says how the app is
// doing, by its worst figure (see Vitals.verdict), over four tiles, Typing, Smoothness,
// Main process, and CPU and memory, each a figure rated against its thresholds (see
// VitalTile). Picking a tile opens its details under the tiles: the page's own sections,
// as they are now, Typing's to start with. How the app runs is a line at the foot (see
// SetupLine).
//
// Its look: the verdict in 15px semibold beside its mark, 16px in; the tiles in two
// columns, 12px apart; the details 28px under them.
export function VitalsDemo() {
  const figures = SampleFigures.FIGURES;
  const vitals = Vitals.of(figures);
  const verdict = Vitals.verdict(vitals);
  const [open, setOpen] = useState<Vital['name']>('typing');

  function handleOpen(value: string) {
    const picked = vitals.find((vital) => vital.name === value);
    if (picked) setOpen(picked.name);
  }

  return (
    <DemoPanel>
      <PageHeading line={`${CoveredTime.since(figures)}. Pick a figure for what's behind it.`} />
      <Tabs.Root value={open} onValueChange={handleOpen} className="flex flex-col gap-4">
        <div className="flex items-start gap-2 px-4">
          <span className="pt-px">
            <RatingMark rating={verdict.rating} iconOnly large />
          </span>
          <p className="text-subtitle text-pretty text-foreground">{verdict.text}</p>
        </div>
        <Tabs.List aria-label="Figures" className="grid grid-cols-2 gap-3">
          {vitals.map((vital) => (
            <VitalTile key={vital.name} vital={vital} />
          ))}
        </Tabs.List>
        <Tabs.Content value="typing" tabIndex={-1} className="pt-6 outline-none">
          <PageSections names={['typing']} figures={figures} />
        </Tabs.Content>
        <Tabs.Content value="frames" tabIndex={-1} className="pt-6 outline-none">
          <PageSections names={['frames', 'renders']} figures={figures} />
        </Tabs.Content>
        <Tabs.Content value="main" tabIndex={-1} className="pt-6 outline-none">
          <PageSections names={['main']} figures={figures} />
        </Tabs.Content>
        <Tabs.Content value="resources" tabIndex={-1} className="pt-6 outline-none">
          <PageSections names={['cpu', 'processes', 'page']} figures={figures} />
        </Tabs.Content>
      </Tabs.Root>
      <SetupLine figures={figures} />
    </DemoPanel>
  );
}
