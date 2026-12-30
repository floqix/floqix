import { useRef, useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { FormPage } from '../../form-page/FormPage';
import { PickedRow } from '../../PickedRow';
import { SkillsSection } from '../../SkillsSection';
import { LibraryPanel } from './LibraryPanel';

// The page with only what the project has, and Pick skills, which opens the panel beside it
// (LibraryPanel) and closes it again. For a new project the panel starts out open where there's room
// for both, as there's nothing in the project yet. Where there isn't, it covers the page once opened.
interface LibraryPageProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function LibraryPage({ demo, draft }: LibraryPageProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const covering = SidePanelRoom.useTooNarrow(rowRef);
  // Whether you've opened or closed the panel, until when it's open as said above.
  const [chosen, setChosen] = useState<boolean>();
  const library = demo.library();
  const picked = library.inOrderOf(draft.picks());
  const open = !library.isEmpty() && (chosen ?? (demo.isNew() && !covering));

  function handleToggle() {
    setChosen(!open);
  }

  function handleClose() {
    setChosen(false);
  }

  return (
    <div ref={rowRef} className="relative flex h-full min-h-0 overflow-clip">
      <div inert={covering && open} className="@container min-w-0 flex-1">
        <FormPage demo={demo} draft={draft} listed>
          <SkillsSection
            demo={demo}
            draft={draft}
            action={
              <button type="button" aria-expanded={open} onClick={handleToggle} className={PageButtons.SECONDARY_SM}>
                Pick skills
              </button>
            }
          >
            {picked.length === 0 ? (
              <p className="rounded-md border border-border px-4 py-6 text-center text-control text-muted-foreground">No skills picked yet.</p>
            ) : (
              <ul aria-label="In this project" className="flex flex-col divide-y divide-border rounded-md bg-card">
                {picked.map((item) => (
                  <PickedRow key={item.id} demo={demo} draft={draft} item={item} described />
                ))}
              </ul>
            )}
          </SkillsSection>
        </FormPage>
      </div>
      {open && <LibraryPanel demo={demo} draft={draft} covering={covering} onClose={handleClose} />}
    </div>
  );
}
