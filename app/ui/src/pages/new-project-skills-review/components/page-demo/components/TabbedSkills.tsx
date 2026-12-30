import { useState } from 'react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { CustomizationKinds } from '../../../lib/customization-kind/customizationKinds';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { NoMatch } from '../../NoMatch';
import { KindTab } from './KindTab';
import { PickGroups } from './PickGroups';

// What there is to pick, in the Skills page's three tabs with its search, as you know it from there,
// each tab with how many of its kind are picked, and its rows with a checkbox (PickGroups). Where the
// page is too narrow for both, the search goes under the tabs, at the same end.
interface TabbedSkillsProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function TabbedSkills({ demo, draft }: TabbedSkillsProps) {
  const [tab, setTab] = useState(CustomizationKinds.SKILL.title);
  const [query, setQuery] = useState('');
  const kind = CustomizationKinds.titled(tab);
  const library = demo.library();
  const picks = draft.picks();
  const found = library.matching(query).filter((item) => item.kind === kind);

  function handleTabChange(next: string) {
    setTab(next);
    setQuery('');
  }

  return (
    <Tabs.Root value={tab} onValueChange={handleTabChange} className="flex flex-col gap-3">
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <Tabs.List aria-label="What to pick from" className={`w-fit grid-cols-3 ${TabStyles.LIST}`}>
          {CustomizationKinds.ALL.map((each) => (
            <KindTab key={each.title} kind={each} picked={library.ofKind(each).filter((item) => picks.has(item.id)).length} />
          ))}
        </Tabs.List>
        {library.ofKind(kind).length > 0 && (
          <div className="ml-auto flex min-w-0">
            <ToolbarSearch label={`Search ${kind.one}s`} query={query} onQueryChange={setQuery} />
          </div>
        )}
      </div>
      <Tabs.Content value={tab} tabIndex={-1} className="outline-none">
        {library.ofKind(kind).length === 0 && <p className="text-control text-pretty text-muted-foreground">{kind.none}</p>}
        {library.ofKind(kind).length > 0 && found.length === 0 && <NoMatch query={query} kind={kind} />}
        <PickGroups demo={demo} draft={draft} items={found} />
      </Tabs.Content>
    </Tabs.Root>
  );
}
