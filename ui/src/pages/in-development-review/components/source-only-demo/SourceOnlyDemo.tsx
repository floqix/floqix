import { useState } from 'react';
import { DemoBar } from '@/pages/in-development-review/components/DemoBar';
import { InDevelopmentTab } from '@/pages/in-development-review/components/InDevelopmentTab';
import { MiniWindow } from '@/pages/in-development-review/components/MiniWindow';
import { SettingsFrame, type SettingsTab } from '@/pages/in-development-review/components/SettingsFrame';
import { UpdatesTabCopy } from '@/pages/in-development-review/components/UpdatesTabCopy';
import { FeaturePicks } from '@/pages/in-development-review/lib/featurePicks';
import { SampleFeatures } from '@/pages/in-development-review/lib/sampleFeatures';
import { CopyPicker, type CopyKind } from './components/CopyPicker';

// Option A: the In development tab shows only in a copy run from source, a developer's,
// or in an installed copy started with --in-development. Any other installed copy has no
// such tab, and every feature in development stays off in it. The picker over the window
// (CopyPicker) switches between the three kinds of copy.
export function SourceOnlyDemo() {
  const [copy, setCopy] = useState<CopyKind>('source');
  const [picks, setPicks] = useState(() => new FeaturePicks());
  const [tab, setTab] = useState<SettingsTab>('in-development');
  const shows = copy !== 'installed';
  const open = shows ? tab : 'updates';

  function pickCopy(next: CopyKind) {
    setCopy(next);
  }

  function switchFeature(id: string, on: boolean) {
    setPicks((current) => current.withSwitched(id, on));
  }

  function openTab(next: SettingsTab) {
    setTab(next);
  }

  function startOver() {
    setCopy('source');
    setPicks(new FeaturePicks());
    setTab('in-development');
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Turn on Board, then make this copy an installed one: the In development tab goes, and Board's row with it. Started with --in-development, it has the tab again."
        onStartOver={startOver}
      />
      <CopyPicker copy={copy} onPick={pickCopy} />
      <MiniWindow board={shows && picks.isOn(SampleFeatures.BOARD)}>
        <SettingsFrame inDevelopment={shows} open={open} onOpen={openTab}>
          {open === 'updates' ? (
            <UpdatesTabCopy />
          ) : (
            <InDevelopmentTab picks={picks} onSwitch={switchFeature}>
              <p className="px-4 text-small text-pretty text-muted-foreground">
                Only a copy of Floqix run from source has this tab, or an installed one started with{' '}
                <span className="font-mono whitespace-nowrap">--in-development</span>. In any other, these features stay off.
              </p>
            </InDevelopmentTab>
          )}
        </SettingsFrame>
      </MiniWindow>
    </div>
  );
}
