import { useId, type FormEvent, type KeyboardEvent } from 'react';
import { FormStyles } from '@/components/common/lib/formStyles';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { FirstProblem } from '../../../lib/firstProblem';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { AdvancedField } from '../../AdvancedField';
import { BackBar } from '../../BackBar';
import { FolderField } from '../../FolderField';
import { NameField } from '../../NameField';
import { PickSummary } from '../../PickSummary';
import { SkillsSection } from '../../SkillsSection';
import { WherePicker } from '../../WherePicker';
import { PickedList } from './PickedList';
import { SkillGallery } from './SkillGallery';

// The page in two halves, each scrolling on its own: at the left, 300px wide, the project's fields as
// the dialog has them now, and the list of what's picked; at the right, the cards to pick from. Under
// 780px there's no room for both, so the cards go under the form, and the page scrolls as one. The
// bar at its foot is under both, with the buttons.
interface GalleryPageProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function GalleryPage({ demo, draft }: GalleryPageProps) {
  const whereId = useId();
  const isNew = demo.isNew();
  const title = isNew ? 'New project' : 'Project settings';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!demo.save()) FirstProblem.focusIn(event.currentTarget);
  }

  // As on the other pages, Enter in a field doesn't submit the page, and Ctrl+Enter does.
  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Enter' || event.defaultPrevented) return;
    const submits = event.ctrlKey || event.metaKey;
    if (submits || event.target instanceof HTMLInputElement) event.preventDefault();
    if (submits) event.currentTarget.requestSubmit();
  }

  function handleCancel() {
    demo.cancel();
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate aria-label={title} className="flex h-full min-h-0 flex-col">
      <BackBar demo={demo} />
      <div className="relative min-h-0 flex-1 overflow-y-auto border-t border-divider [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] @min-[780px]:grid @min-[780px]:grid-cols-[300px_minmax(0,1fr)] @min-[780px]:overflow-hidden">
        <div className="relative flex flex-col gap-5 p-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] @min-[780px]:min-h-0 @min-[780px]:overflow-y-auto">
          <h1 className="text-heading text-foreground">{title}</h1>
          <NameField draft={draft} autoFocus={demo.takesFocus()} />
          <div className="flex flex-col gap-2">
            <span id={whereId} className={FormStyles.LABEL}>
              Where
            </span>
            <div className="flex min-w-0">
              <WherePicker demo={demo} draft={draft} labelId={whereId} />
            </div>
          </div>
          <FolderField draft={draft} />
          <AdvancedField draft={draft} />
          {!demo.library().isEmpty() && <PickedList demo={demo} draft={draft} />}
        </div>
        <div className="relative border-divider p-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] @max-[780px]:border-t @min-[780px]:min-h-0 @min-[780px]:overflow-y-auto @min-[780px]:border-l">
          <SkillsSection demo={demo} draft={draft}>
            <SkillGallery demo={demo} draft={draft} />
          </SkillsSection>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t border-divider px-4 py-3">
        <PickSummary demo={demo} draft={draft} listed />
        <button type="button" onClick={handleCancel} className={PageButtons.SECONDARY_SM}>
          Cancel
        </button>
        <button type="submit" title={`${isNew ? 'Create project' : 'Save'} (Ctrl+Enter)`} className={PageButtons.PRIMARY_SM}>
          {isNew ? 'Create project' : 'Save'}
        </button>
      </div>
    </form>
  );
}
