import type { ReactNode } from 'react';
import { DemoBar } from '@/pages/tasks-review/components/DemoBar';
import { DemoChat } from '@/pages/tasks-review/components/DemoChat';
import { DemoSessionRow } from '@/pages/tasks-review/components/DemoSessionRow';
import { DemoWindow } from '@/pages/tasks-review/components/DemoWindow';
import { NewTaskDialog } from '@/pages/tasks-review/components/NewTaskDialog';
import { SessionChat } from '@/pages/tasks-review/components/SessionChat';
import { TaskRow } from '@/pages/tasks-review/components/TaskRow';
import { TasksSection } from '@/pages/tasks-review/components/TasksSection';
import type { DemoSession } from '@/pages/tasks-review/lib/interfaces/DemoSession';
import { TaskSimulation } from '@/pages/tasks-review/lib/taskSimulation';
import { TicketCard } from './components/TicketCard';

// Option C's demo, a task as a session that starts from a ticket: a task's row under
// Tasks opens its chat, which begins with the task's ticket (TicketCard) in place of your
// first message. Start there sends it, and Claude works and answers under it, in that
// chat, as in any session's; the row is the session's, unread while an answer you haven't
// opened waits in it, with the task's mark. A task's session shows only as its row, not
// under pantry.
export function TicketChatDemo() {
  const app = TaskSimulation.useTaskSimulation(true);
  const openTask = app.task(app.openTaskId());
  const openSession = app.session(app.openSessionId());

  function handleStart(taskId: number) {
    app.start(taskId);
  }

  function sessionRow(session: DemoSession) {
    return (
      <DemoSessionRow
        key={session.id}
        title={session.title}
        selected={session.id === app.openSessionId()}
        working={session.working}
        unread={session.unread}
        onOpen={() => app.openChat(session.id)}
      />
    );
  }

  let panel: ReactNode = null;
  if (openTask) {
    const session = app.sessionsOf(openTask.id).at(-1);
    panel = (
      <DemoChat
        first={
          <TicketCard
            task={openTask}
            onStart={() => handleStart(openTask.id)}
            onStatusChange={(status) => app.setStatus(openTask.id, status)}
          />
        }
        working={session?.working ?? false}
        reply={session?.reply}
      />
    );
  } else if (openSession) {
    panel = <SessionChat session={openSession} />;
  }

  const ownSessions = app.sessions().filter((session) => session.taskId === undefined);
  const unreadTasks = app.tasks().filter((task) => app.sessionsOf(task.id).some((session) => session.unread));

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Start on the ticket: it becomes the chat's first message, and Claude answers under it. Each task's row is its session's, and opens its chat, ticket and all."
        onStartOver={app.startOver}
      />
      <DemoWindow
        sessions={ownSessions.filter((session) => !session.inProject).map(sessionRow)}
        projectSessions={ownSessions.filter((session) => session.inProject).map(sessionRow)}
        tasks={
          <TasksSection unread={unreadTasks.length} onNewTask={() => app.setCreating(true)}>
            {app.tasks().map((task) => (
              <TaskRow
                key={task.id}
                title={task.title}
                status={task.status}
                selected={task.id === app.openTaskId()}
                unread={unreadTasks.includes(task)}
                onOpen={() => app.openTask(task.id)}
              />
            ))}
          </TasksSection>
        }
        panel={panel}
      />
      <NewTaskDialog open={app.isCreating()} onOpenChange={app.setCreating} onCreate={app.create} />
    </div>
  );
}
