import { useState } from 'react';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { Library } from '../../../lib/library/library';
import { PickWords } from '../../../lib/pickWords';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { NoMatch } from '../../NoMatch';
import { SearchField } from '../../SearchField';
import { SkillCard } from './SkillCard';

// Everything there is to pick, as cards (SkillCard), as many beside each other as fit, by kind, under
// a search.
interface SkillGalleryProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function SkillGallery({ demo, draft }: SkillGalleryProps) {
  const [query, setQuery] = useState('');
  const library = demo.library();
  const found = library.matching(query);

  return (
    <div className="flex flex-col gap-4">
      <SearchField label={PickWords.search(library)} query={query} onQueryChange={setQuery} />
      {found.length === 0 && <NoMatch query={query} />}
      {Library.groups(found).map((group) => (
        <section key={group.kind.title} aria-label={group.kind.title} className="flex flex-col gap-1.5">
          <h3 className="text-small font-medium text-muted-foreground">{group.kind.title}</h3>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] gap-2">
            {group.items.map((item) => (
              <SkillCard key={item.id} draft={draft} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
