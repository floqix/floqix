import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { UnreadCount } from '@/components/sidebar/components/UnreadCount';
import type { Project } from '@/lib/bridge';
import type { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';

// A project's row in a demo's sidebar (project), drawn as the app's (ProjectItem), without
// its buttons: a click folds or unfolds its sessions, and the name is semibold, with how
// many of them are unread after it, while any is. While the project is folded, its row
// lights up in place of a session in it that Claude has just started on a task in, which
// is in no view then.
interface DemoProjectRowProps {
  demo: DemoTasks;
  project: Project;
}

export function DemoProjectRow({ demo, project }: DemoProjectRowProps) {
  const sessions = demo.sessionsIn(project.id);
  const unread = sessions.filter((session) => session.unread).length;
  const glowId = project.open ? undefined : sessions.map((session) => demo.sessionGlow(session)).findLast((id) => id !== undefined);

  function handleToggle() {
    demo.toggleProject(project.id);
  }

  function handleGlowEnd() {
    if (glowId !== undefined) demo.endGlow(glowId);
  }

  return (
    <button
      type="button"
      aria-expanded={project.open}
      aria-label={unread > 0 ? `${project.name}, ${unread} unread` : project.name}
      onClick={handleToggle}
      className="relative flex h-8 w-full shrink-0 cursor-pointer items-center gap-2 rounded-lg pr-2 pl-2.5 text-left text-label font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
    >
      {glowId !== undefined && <ArrivalGlow key={glowId} onEnd={handleGlowEnd} />}
      <CollapseChevron open={project.open} animated />
      <span className={`min-w-0 flex-1 truncate ${unread > 0 ? 'font-semibold text-foreground' : ''}`}>{project.name}</span>
      {unread > 0 && <UnreadCount count={unread} />}
    </button>
  );
}
