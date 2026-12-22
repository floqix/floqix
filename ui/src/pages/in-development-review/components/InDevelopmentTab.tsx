import type { ReactNode } from 'react';
import { FeatureList } from '@/pages/in-development-review/components/FeatureList';
import { TabHeading } from '@/pages/in-development-review/components/TabHeading';
import type { FeaturePicks } from '@/pages/in-development-review/lib/featurePicks';
import { SampleFeatures } from '@/pages/in-development-review/lib/sampleFeatures';

// The In development tab on the demos' Settings page, in the look the user picked as
// option A of the first review: its heading, saying its features are still being built,
// for working on Floqix, in early development and may not fully work yet, so each stays
// off until you turn it on; the card of switches (FeatureList), on for those picks has
// on, each reporting through onSwitch; and under the card what the option adds
// (children), such as what decides who sees the tab.
interface InDevelopmentTabProps {
  picks: FeaturePicks;
  onSwitch: (id: string, on: boolean) => void;
  children?: ReactNode;
}

export function InDevelopmentTab({ picks, onSwitch, children }: InDevelopmentTabProps) {
  return (
    <section aria-label={SampleFeatures.TAB} className="flex flex-col gap-3">
      <TabHeading title={SampleFeatures.TAB}>
        Features still being built, for working on Floqix. They're in early development and may not fully work
        yet, so each stays off until you turn it on.
      </TabHeading>
      <FeatureList picks={picks} onSwitch={onSwitch} />
      {children}
    </section>
  );
}
