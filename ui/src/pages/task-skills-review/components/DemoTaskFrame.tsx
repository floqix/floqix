import { useId, useState, type ReactNode } from 'react';
import { ProjectSelect } from '@/components/task-editor/components/ProjectSelect';
import { DemoSkillLibrary } from '../lib/demoSkillLibrary';
import { DemoTask } from '../lib/demoTask';

// A demo: what to try in it (hint), then a task's page as the task editor draws it
// (TaskEditor), in a card 520px tall that scrolls: Task in small grey, the name as the
// heading, the project it's for (library), which changes the skills it knows, and under
// a hairline the description (children), the option's own, with what goes under it
// (below), such as option D's list of skills.
interface DemoTaskFrameProps {
  hint: string;
  library: DemoSkillLibrary;
  children: ReactNode;
  below?: ReactNode;
}

export function DemoTaskFrame({ hint, library, children, below }: DemoTaskFrameProps) {
  const projectFieldId = useId();
  const [name, setName] = useState(DemoTask.NAME);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">{hint}</p>
      <div className="h-[520px] overflow-y-auto rounded-[12px] border border-border bg-background px-5 pt-6 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <p className="text-small font-medium text-muted-foreground">Task</p>
            <input
              aria-label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-heading text-foreground outline-none selection:bg-selection selection:text-foreground"
            />
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor={projectFieldId} className="text-control text-muted-foreground">
              Project
            </label>
            <ProjectSelect id={projectFieldId} projects={DemoSkillLibrary.PROJECTS} projectId={library.projectId()} onChange={library.choose} />
          </div>
          <div className="h-px bg-divider" />
          {children}
          {below}
        </div>
      </div>
    </div>
  );
}
