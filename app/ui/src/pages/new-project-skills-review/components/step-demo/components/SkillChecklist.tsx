import { useState } from 'react';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { Library } from '../../../lib/library/library';
import { PickWords } from '../../../lib/pickWords';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { EmptyLibrary } from '../../EmptyLibrary';
import { NoMatch } from '../../NoMatch';
import { PickRow } from '../../PickRow';
import { ProjectNotes } from '../../ProjectNotes';
import { SearchField } from '../../SearchField';
import { KindCheckRow } from './KindCheckRow';

// Everything there is to pick, on one step of the dialog: a search, and a list that scrolls under it,
// by kind, each under a row that checks all of its kind (KindCheckRow), which stays at the list's top
// as you scroll. It's drawn as the list of Add skills.
interface SkillChecklistProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function SkillChecklist({ demo, draft }: SkillChecklistProps) {
  const [query, setQuery] = useState('');
  const library = demo.library();
  const found = library.matching(query);

  function handleOpenSkills() {
    demo.openSkillsPage(false);
  }

  if (library.isEmpty()) {
    return (
      <div className="px-5 pt-1 pb-2">
        <EmptyLibrary onOpen={handleOpenSkills} />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-col gap-3 px-5 pt-1 pb-2">
      <SearchField label={PickWords.search(library)} query={query} onQueryChange={setQuery} />
      <div className="relative flex min-h-40 shrink flex-col overflow-y-auto rounded-md border border-border [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {found.length === 0 && <NoMatch query={query} />}
        {Library.groups(found).map((group) => (
          <section key={group.kind.title} aria-label={group.kind.title} className="border-border not-first:border-t">
            <KindCheckRow draft={draft} kind={group.kind} items={library.ofKind(group.kind)} found={group.items} />
            <ul className="flex flex-col divide-y divide-border">
              {group.items.map((item) => (
                <PickRow key={item.id} demo={demo} draft={draft} item={item} />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <ProjectNotes draft={draft} />
    </div>
  );
}
