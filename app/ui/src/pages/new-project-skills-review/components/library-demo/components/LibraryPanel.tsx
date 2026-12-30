import { useState } from 'react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { Library } from '../../../lib/library/library';
import { PickWords } from '../../../lib/pickWords';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { NoMatch } from '../../NoMatch';
import { SearchField } from '../../SearchField';
import { LibraryRow } from './LibraryRow';

// The app's side panel with everything there is to pick, by kind, under a search, each with Add, or
// Remove once the project has it (LibraryRow). It covers the page where there's no room for both
// (covering).
interface LibraryPanelProps {
  demo: DemoApp;
  draft: ProjectDraft;
  covering: boolean;
  onClose: () => void;
}

export function LibraryPanel({ demo, draft, covering, onClose }: LibraryPanelProps) {
  const [query, setQuery] = useState('');
  const library = demo.library();
  const found = library.matching(query);

  return (
    <SidePanel title="Pick skills" subtitle="From your Skills page" storageKey="new-project-skills-review-panel" covering={covering} onClose={onClose}>
      <SearchField label={PickWords.search(library)} query={query} onQueryChange={setQuery} />
      {found.length === 0 && <NoMatch query={query} />}
      {Library.groups(found).map((group) => (
        <SidePanelSection key={group.kind.title} title={group.kind.title}>
          <ul className="flex flex-col">
            {group.items.map((item) => (
              <LibraryRow key={item.id} draft={draft} item={item} />
            ))}
          </ul>
        </SidePanelSection>
      ))}
    </SidePanel>
  );
}
