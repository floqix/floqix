import { useId, type ReactNode, type RefObject } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { AddButton } from '@/components/common/AddButton';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { DescriptionEditor } from '@/components/task-editor/components/description-editor/DescriptionEditor';
import { ProjectSelect } from '@/components/task-editor/components/ProjectSelect';
import { DescriptionCursor } from '@/components/task-editor/lib/descriptionCursor';
import { AvailableWords } from '../lib/availableWords';
import { DemoProjects } from '../lib/demoProjects';
import { DemoTask } from '../lib/demoTask';

// The page New task opens, as each demo draws it: the app's own project picker and
// description editor, laid out as TaskEditor lays them out, with task in them, and room for
// what the option adds: across from Tasks (barEnd), beside the project (besideProject),
// under it, in a grid whose first column its label is in, as wide as "MCP servers" whatever
// is there, null for nothing now (underProject), under the description (underDescription),
// and beside the whole page (panel), which, where it covers
// the page (covered), leaves it out of reach. roomRef goes on the element that the page and
// the panel share, whose height is then the demo's own. Over it all, what to try (hint). A
// screen reader hears what the project you pick adds.
//
// Its look: the app's, in a card with 12px corners and a hairline round it, with its column
// up to 48rem wide, as the app's is. The buttons in its foot do nothing.
interface DemoTaskPageProps {
  task: DemoTask;
  hint: string;
  barEnd?: ReactNode;
  besideProject?: ReactNode;
  underProject?: ReactNode;
  underDescription: ReactNode;
  panel?: ReactNode;
  covered?: boolean;
  roomRef?: RefObject<HTMLDivElement | null>;
}

export function DemoTaskPage({ task, hint, barEnd, besideProject, underProject, underDescription, panel, covered = false, roomRef }: DemoTaskPageProps) {
  const projectFieldId = useId();
  const cursor = DescriptionCursor.useDescriptionCursor(false);

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="text-small-relaxed text-muted-foreground">{hint}</p>
      <div
        ref={roomRef}
        className={`relative flex overflow-hidden rounded-[12px] border border-border bg-background ${roomRef ? 'h-[660px]' : ''}`}
      >
        <div
          inert={covered}
          className={`min-w-0 flex-1 ${roomRef ? 'overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]' : ''}`}
        >
          <div className="flex h-10 items-center justify-between pr-2 pl-2">
            <button type="button" className={PageButtons.QUIET_SM}>
              <ChevronLeft size={14} aria-hidden="true" />
              Tasks
            </button>
            {barEnd}
          </div>
          <div className="mx-auto flex max-w-[calc(48rem+32px)] flex-col px-4 pt-4">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <p className="text-small font-medium text-muted-foreground">New task</p>
                <input
                  aria-label="Name"
                  defaultValue={DemoTask.NAME}
                  autoComplete="off"
                  placeholder="Task name"
                  className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-heading text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
                />
              </div>
              <div className={`grid gap-x-3 gap-y-1.5 ${underProject === undefined ? 'grid-cols-[max-content_minmax(0,1fr)]' : 'grid-cols-[76px_minmax(0,1fr)]'}`}>
                <label htmlFor={projectFieldId} className="flex h-7 items-center text-control text-muted-foreground">
                  Project
                </label>
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <ProjectSelect id={projectFieldId} projects={DemoProjects.ALL} projectId={task.projectId()} onChange={task.choose} />
                  {besideProject}
                </div>
                {underProject}
              </div>
              <div className="h-px bg-divider" />
              <div ref={task.descriptionRef}>
                <DescriptionEditor
                  description={DemoTask.DESCRIPTION}
                  skills={task.skills}
                  whereLabel={task.whereLabel()}
                  cursor={cursor}
                  reveal={task.reveal()}
                  onChange={task.write}
                  onLeave={() => {}}
                />
              </div>
              {underDescription}
            </div>
            <div className="mt-5 flex items-center gap-2 border-t border-divider bg-background py-3">
              <div className="flex-1">
                <AddButton label="Add images" title="Add images" />
              </div>
              <button type="button" className={PageButtons.SECONDARY_SM}>
                Cancel
              </button>
              <button type="button" className={PageButtons.SECONDARY_SM}>
                Create and start
              </button>
              <button type="button" className={PageButtons.PRIMARY_SM}>
                Create task
              </button>
            </div>
          </div>
          <p role="status" className="sr-only">
            {AvailableWords.announcement(task)}
          </p>
        </div>
        {panel}
      </div>
    </div>
  );
}
