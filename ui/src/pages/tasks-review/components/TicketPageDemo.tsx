import type { ReactNode } from 'react';
import { DemoBar } from '@/pages/tasks-review/components/DemoBar';
import { DemoSessionRow } from '@/pages/tasks-review/components/DemoSessionRow';
import { DemoWindow } from '@/pages/tasks-review/components/DemoWindow';
import { NewTaskDialog } from '@/pages/tasks-review/components/NewTaskDialog';
import { SessionChat } from '@/pages/tasks-review/components/SessionChat';
import { TaskRow } from '@/pages/tasks-review/components/TaskRow';
import { TasksSection } from '@/pages/tasks-review/components/TasksSection';
import { TicketPage } from '@/pages/tasks-review/components/TicketPage';
import type { DemoSession } from '@/pages/tasks-review/lib/interfaces/DemoSession';
import { TaskSimulation } from '@/pages/tasks-review/lib/taskSimulation';

// Option A's demo, a ticket of its own, with its sessions in the project: a task's row
// under Tasks opens its ticket in the chat's place (TicketPage), and Start there starts
// Claude on it in a new session under pantry, named after it and begun with its ticket,
// whose chat opens. The ticket lists that session, and the task's row shows where it
// stands, following it: in progress while Claude works, in review once it has answered.
export function TicketPageDemo() {
  const app = TaskSimulation.useTaskSimulation();
  const openTask = app.task(app.openTaskId());
  const openSession = app.session(app.openSessionId());

  function handleStart(taskId: number) {
    const sessionId = app.start(taskId);
    if (sessionId !== null) app.openChat(sessionId);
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
    panel = (
      <TicketPage
        task={openTask}
        sessions={app.sessionsOf(openTask.id)}
        onStart={() => handleStart(openTask.id)}
        onStatusChange={(status) => app.setStatus(openTask.id, status)}
        onOpenSession={app.openChat}
      />
    );
  } else if (openSession) {
    panel = <SessionChat session={openSession} task={app.task(openSession.taskId ?? null)} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Start on the ticket: Claude starts on it in a new session under pantry, and the task's mark follows that session. Click the task's row to see its ticket again, now listing the session, or + beside Tasks for a new one."
        onStartOver={app.startOver}
      />
      <DemoWindow
        sessions={app.sessions().filter((session) => !session.inProject).map(sessionRow)}
        projectSessions={app.sessions().filter((session) => session.inProject).map(sessionRow)}
        tasks={
          <TasksSection onNewTask={() => app.setCreating(true)}>
            {app.tasks().map((task) => (
              <TaskRow
                key={task.id}
                title={task.title}
                status={task.status}
                selected={task.id === app.openTaskId()}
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
