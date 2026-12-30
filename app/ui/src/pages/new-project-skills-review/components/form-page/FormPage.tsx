import { useId, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoApp } from '../../lib/demo-app/demoApp';
import { FirstProblem } from '../../lib/firstProblem';
import type { ProjectDraft } from '../../lib/projectDraft';
import { AdvancedField } from '../AdvancedField';
import { BackBar } from '../BackBar';
import { FolderField } from '../FolderField';
import { PickSummary } from '../PickSummary';
import { WherePicker } from '../WherePicker';
import { PageNameField } from './components/PageNameField';

// New project and Project settings as a page in the session's place, drawn as New task's page is, for
// the options that make it one: the project's name as its heading, typed straight into, then where it
// is, its folder and its Advanced settings, and under a line its skills, which the option draws
// (children). The bar at its foot stays in sight as the page scrolls, with what you've picked, unless
// the page lists it anyway (listed), or in settings, what saving would change, across from the buttons.
//
// As on New task's page, going back keeps what's filled in, and only Cancel discards it, Enter in a
// field doesn't submit the page, and Ctrl+Enter anywhere in it does.
interface FormPageProps {
  demo: DemoApp;
  draft: ProjectDraft;
  listed?: boolean;
  children: ReactNode;
}

export function FormPage({ demo, draft, listed, children }: FormPageProps) {
  const whereId = useId();
  const isNew = demo.isNew();
  const title = isNew ? 'New project' : 'Project settings';
  const action = isNew ? 'Create project' : 'Save';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!demo.save()) FirstProblem.focusIn(event.currentTarget);
  }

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
      <div className="relative min-h-0 flex-1 scroll-pb-16 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
        <div className="centre-column flex min-h-full flex-col pt-6">
          <div className="flex flex-1 flex-col gap-5">
            <PageNameField draft={draft} label={title} autoFocus={demo.takesFocus()} />
            <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-3 @max-md:grid-cols-1 @max-md:gap-y-1.5">
              <span id={whereId} className="flex h-7 items-center text-control text-muted-foreground @max-md:h-auto">
                Where
              </span>
              <div className="flex min-w-0 @max-md:pb-1.5">
                <WherePicker demo={demo} draft={draft} labelId={whereId} />
              </div>
              <span aria-hidden="true" className="flex h-8 items-center text-control text-muted-foreground @max-md:h-auto">
                Folder
              </span>
              <FolderField draft={draft} unlabelled />
            </div>
            <AdvancedField draft={draft} />
            <div className="h-px bg-divider" />
            {children}
          </div>
          <div className="sticky bottom-0 z-10 mt-5 flex items-center gap-2 border-t border-divider bg-background py-3">
            <PickSummary demo={demo} draft={draft} listed={listed} />
            <button type="button" onClick={handleCancel} className={PageButtons.SECONDARY_SM}>
              Cancel
            </button>
            <button type="submit" title={`${action} (Ctrl+Enter)`} className={PageButtons.PRIMARY_SM}>
              {action}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
