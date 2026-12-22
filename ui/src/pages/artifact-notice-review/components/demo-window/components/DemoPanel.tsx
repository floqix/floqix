import { useLayoutEffect, useState } from 'react';
import { ArtifactList } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/ArtifactList';
import { ChatArtifacts } from '@/components/claude-input/lib/chatArtifacts';
import type { ReportedArtifact } from '@/lib/bridge';

// The demo chat's side panel, 300px wide, sliding open from the right over 200ms as the
// app's does and taking its room from the chat, in the panel's colour with a hairline at
// its left, with the app's own list of what Claude made in it (ArtifactList). Each time
// the list is drawn afresh (listKey), what the demo lights up (lit, by ChatArtifacts.keyOf)
// lights up as an arrival does; what arrives while it's open lights up anyway.
interface DemoPanelProps {
  open: boolean;
  artifacts: ReportedArtifact[];
  listKey: number;
  lit: string[];
}

export function DemoPanel({ open, artifacts, listKey, lit }: DemoPanelProps) {
  return (
    <div
      className={`h-full shrink-0 overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${open ? 'w-[300px]' : 'w-0'}`}
    >
      <aside aria-label="Side panel" className="h-full w-[300px] border-l border-border bg-background">
        <LitList key={listKey} artifacts={artifacts} lit={lit} />
      </aside>
    </div>
  );
}

// The list, drawn first without what's lit, then at once, before the window shows it,
// with everything, so ArtifactList takes the lit ones for arrivals and lights them up
// (see NewArrivals).
interface LitListProps {
  artifacts: ReportedArtifact[];
  lit: string[];
}

function LitList({ artifacts, lit }: LitListProps) {
  const [drawn, setDrawn] = useState(false);

  useLayoutEffect(() => {
    setDrawn(true);
  }, []);

  const shown = drawn ? artifacts : artifacts.filter((artifact) => !lit.includes(ChatArtifacts.keyOf(artifact)));
  return <ArtifactList artifacts={shown} />;
}
