import { useState } from 'react';
import { CardSection } from '@/components/common/CardSection';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { Library } from '../../../lib/library/library';
import { PickWords } from '../../../lib/pickWords';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { EmptyLibrary } from '../../EmptyLibrary';
import { NoMatch } from '../../NoMatch';
import { ProjectNotes } from '../../ProjectNotes';
import { SearchField } from '../../SearchField';
import { SwitchRow } from './SwitchRow';

// The Skills tab of a project's page: a switch for each thing there is to pick, by kind, under a
// search, each kind with how many of it are on. A switch copies at once, or takes the copy away.
interface ProjectSkillsTabProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function ProjectSkillsTab({ demo, draft }: ProjectSkillsTabProps) {
  const [query, setQuery] = useState('');
  const library = demo.library();
  const picks = draft.picks();
  const found = library.matching(query);

  function handleOpenSkills() {
    demo.openSkillsPage(true);
  }

  if (library.isEmpty()) return <EmptyLibrary onOpen={handleOpenSkills} />;
  return (
    <div className="flex flex-col gap-5">
      <p className="text-control text-pretty text-muted-foreground">
        What's on is copied to the project's .floqix folder at once, and Claude has it in every session that starts here from then on.
      </p>
      <SearchField label={PickWords.search(library)} query={query} onQueryChange={setQuery} />
      {found.length === 0 && <NoMatch query={query} />}
      {Library.groups(found).map((group) => {
        const all = library.ofKind(group.kind);
        return (
          <CardSection
            key={group.kind.title}
            title={group.kind.title}
            action={
              <span className="text-small text-muted-foreground tabular-nums">
                {all.filter((item) => picks.has(item.id)).length} of {all.length} on
              </span>
            }
          >
            <ul className="flex flex-col divide-y divide-border">
              {group.items.map((item) => (
                <SwitchRow key={item.id} demo={demo} draft={draft} item={item} />
              ))}
            </ul>
          </CardSection>
        );
      })}
      <ProjectNotes draft={draft} />
    </div>
  );
}
