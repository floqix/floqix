import type { ComponentProps } from 'react';
import { Tabs } from 'radix-ui';
import { DemoPanel } from '@/pages/performance-review/components/DemoPanel';
import { PageHeading } from '@/pages/performance-review/components/PageHeading';
import { PageSections } from '@/pages/performance-review/components/PageSections';
import { RatingMark } from '@/pages/performance-review/components/RatingMark';
import { CoveredTime } from '@/pages/performance-review/lib/coveredTime';
import type { Rating } from '@/pages/performance-review/lib/performanceRatings';
import { PerformanceRatings } from '@/pages/performance-review/lib/performanceRatings';
import { SampleFigures } from '@/pages/performance-review/lib/sampleFigures';
import { SetupFacts } from '@/pages/performance-review/lib/setupFacts';
import { Vitals } from '@/pages/performance-review/lib/vitals';

// A tab, drawn as the Add a host popup's are (see AddHostDialog): 28px tall, 13px medium
// text, grey and darkening as you point at it, until it's the one open, which is white,
// with a 1px shadow under it and near-black text. Changes ease over 150ms. Keyboard focus
// shows the app's grey outline 2px out. Kept whole for Tailwind to find.
const TAB =
  'h-7 cursor-pointer rounded-md text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-elevation-sm data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground';

// What a tab holds: its line, then its sections.
type Tab = { value: string; label: string; rating: Rating; line: string; names: ComponentProps<typeof PageSections>['names'] };

// Option C, tabs as a task manager has them: today's sections, as they are, sorted under
// three tabs across the top, each over one stretch of time. Responsiveness holds what you
// felt since Clear: typing, slow frames and React renders. Processes holds what the app
// uses, live over the last two minutes: the CPU, each process and the main process. Setup
// holds how the app runs and what the page holds, now. A tab with something worth a look
// has its mark after its name.
//
// Its look: the tabs as the Add a host popup's, in a grey track 16px in; under them the
// open tab's line in 13px grey, 16px in, and its sections 24px under that.
export function TabsDemo() {
  const figures = SampleFigures.FIGURES;
  const vitals = Vitals.of(figures);
  const latest = figures.readings.at(-1);

  // The worst rating of the vitals named.
  function worstOf(names: string[]) {
    return PerformanceRatings.worst(vitals.filter((vital) => names.includes(vital.name)).map((vital) => vital.rating));
  }

  const tabs: Tab[] = [
    {
      value: 'responsiveness',
      label: 'Responsiveness',
      rating: worstOf(['typing', 'frames']),
      line: `${CoveredTime.since(figures)}: how long your keys took to show, the frames that held them up, and what React rendered.`,
      names: ['typing', 'frames', 'renders'],
    },
    {
      value: 'processes',
      label: 'Processes',
      rating: worstOf(['main', 'resources']),
      line: "Live, over the last 2 min: how busy the computer and the app are, each of the app's processes, and the main process.",
      names: ['cpu', 'processes', 'main'],
    },
    {
      value: 'setup',
      label: 'Setup',
      rating: PerformanceRatings.worst(latest ? SetupFacts.of(latest).map((fact) => fact.rating) : []),
      line: 'Now: how the app runs, and what the page holds.',
      names: ['setup', 'page'],
    },
  ];

  return (
    <DemoPanel>
      <PageHeading line="What makes the app slow, under three tabs: what you felt, what the app uses, and how it runs." />
      <Tabs.Root defaultValue="responsiveness" className="flex flex-col gap-4">
        <Tabs.List aria-label="Figures" className="mx-4 grid grid-cols-3 gap-0.5 rounded-lg bg-secondary p-0.5">
          {tabs.map((tab) => (
            <Tabs.Trigger key={tab.value} value={tab.value} className={TAB}>
              <span className="inline-flex items-center gap-1.5">
                {tab.label}
                {tab.rating !== 'fine' && <RatingMark rating={tab.rating} iconOnly />}
              </span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Content key={tab.value} value={tab.value} tabIndex={-1} className="flex flex-col gap-6 outline-none">
            <p className="px-4 text-control text-pretty text-muted-foreground">{tab.line}</p>
            <PageSections names={tab.names} figures={figures} />
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </DemoPanel>
  );
}
