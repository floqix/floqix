import type { PanelTab } from '@/pages/side-panel-tabs-review/lib/interfaces/PanelTab';

// A tab with nothing in it yet (tab), such as Performance for now: in the middle, what
// will show there, drawn as the Artifacts list draws itself before Claude has made
// anything (see ArtifactList): the tab's icon, 20px and light grey, over 13px grey words.
interface EmptyTabProps {
  tab: PanelTab;
}

export function EmptyTab({ tab }: EmptyTabProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-8 pb-16 text-center">
      <tab.Icon size={20} aria-hidden="true" className="text-passive" />
      <p className="max-w-[300px] text-control text-muted-foreground">{tab.empty}</p>
    </div>
  );
}
