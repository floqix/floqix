import { DemoPanel } from '@/pages/performance-review/components/DemoPanel';
import { FoldAway } from '@/pages/performance-review/components/FoldAway';
import { PageHeading } from '@/pages/performance-review/components/PageHeading';
import { RatingMark } from '@/pages/performance-review/components/RatingMark';
import { CoveredTime } from '@/pages/performance-review/lib/coveredTime';
import { SampleFigures } from '@/pages/performance-review/lib/sampleFigures';
import { SlowdownCauses } from '@/pages/performance-review/lib/slowdownCauses';
import { FindingCard } from './components/FindingCard';

// Option B, what's slowing it down: the page works out the likely causes from its figures
// (see SlowdownCauses) and lists them, the worst first, each in a card with the figures
// that show it, what it costs and what to do (see FindingCard), as Lighthouse and Chrome's
// DevTools list their insights. What's fine is folded into one heading under them, as
// DevTools folds its passed insights.
//
// Its look: the findings' heading as a section's on the Performance page, the cards 12px
// apart under it; what's fine in one white card of rows parted by hairlines, each after
// its green mark.
export function FindingsDemo() {
  const figures = SampleFigures.FIGURES;
  const findings = SlowdownCauses.of(figures);
  const found = findings.filter((finding) => finding.rating !== 'fine');
  const fine = findings.filter((finding) => finding.rating === 'fine');

  return (
    <DemoPanel>
      <PageHeading line={`${CoveredTime.since(figures)}. What slowed the app in that time, the likeliest cause first.`} />
      <section aria-label="What slows the app" className="flex flex-col gap-3">
        <h3 className="px-4 text-label font-medium text-foreground">
          {found.length === 0 ? 'Nothing slows the app' : found.length === 1 ? 'One thing slows the app' : `${found.length} things slow the app`}
        </h3>
        {found.map((finding) => (
          <FindingCard key={finding.title} finding={finding} figures={figures} />
        ))}
      </section>
      <FoldAway title={`${fine.length} things are fine`} summary={fine.map((finding) => finding.title).join(' · ')}>
        <ul className="flex flex-col divide-y divide-border rounded-md bg-card py-1">
          {fine.map((finding) => (
            <li key={finding.title} className="flex items-start gap-2 px-4 py-2.5">
              <span className="pt-0.5">
                <RatingMark rating="fine" iconOnly />
              </span>
              <div className="min-w-0">
                <p className="text-label text-foreground">{finding.title}</p>
                <p className="mt-0.5 text-control text-pretty text-muted-foreground">{finding.evidence}</p>
              </div>
            </li>
          ))}
        </ul>
      </FoldAway>
    </DemoPanel>
  );
}
