import type { ReactNode } from 'react';
import { DemoBar } from '@/pages/tasks-review/components/DemoBar';
import { DemoSessionRow } from '@/pages/tasks-review/components/DemoSessionRow';
import { DemoWindow } from '@/pages/tasks-review/components/DemoWindow';
import { NewTaskDialog } from '@/pages/tasks-review/components/NewTaskDialog';
import { SessionChat } from '@/pages/tasks-review/components/SessionChat';
import { TasksSection } from '@/pages/tasks-review/components/TasksSection';
import { TicketPage } from '@/pages/tasks-review/components/TicketPage';
import type { DemoSession } from '@/pages/tasks-review/lib/interfaces/DemoSession';
import { TaskSimulation } from '@/pages/tasks-review/lib/taskSimulation';
import { TicketItem } from './components/TicketItem';

// Option B's demo, a task holding its sessions, as a project does: each task's row under
// Tasks (TicketItem) has the sessions Claude works on it in under it, Session 1, Session
// 2 and on, each begun with the task's ticket. A click on the task's row opens its ticket
// in the chat's place (TicketPage), whose Start, while it's to do, starts the first, and
// the + on its row starts another at any time; either opens the new session's chat.
// Sessions of a task show only under it, not under pantry.
export function TicketGroupDemo() {
  const app = TaskSimulation.useTaskSimulation();
  const openTask = app.task(app.openTaskId());
  const openSession = app.session(app.openSessionId());

  function handleNewSession(taskId: number) {
    const sessionId = app.start(taskId);
    if (sessionId !== null) app.openChat(sessionId);
  }

  // A session's row, titled title: its own, or Session and its number under a task.
  function sessionRow(session: DemoSession, title = session.title) {
    return (
      <DemoSessionRow
        key={session.id}
        title={title}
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
        onStart={() => handleNewSession(openTask.id)}
        onStatusChange={(status) => app.setStatus(openTask.id, status)}
      />
    );
  } else if (openSession) {
    panel = <SessionChat session={openSession} task={app.task(openSession.taskId ?? null)} />;
  }

  const ownSessions = app.sessions().filter((session) => session.taskId === undefined);
  const taskSessions = app.sessions().filter((session) => session.taskId !== undefined);

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Start on the ticket, or the + on a task's row: Claude starts on it in a session under the task. Click a task's row for its ticket, and its chevron to fold its sessions away."
        onStartOver={app.startOver}
      />
      <DemoWindow
        sessions={ownSessions.filter((session) => !session.inProject).map((session) => sessionRow(session))}
        projectSessions={ownSessions.filter((session) => session.inProject).map((session) => sessionRow(session))}
        tasks={
          <TasksSection unread={taskSessions.filter((session) => session.unread).length} onNewTask={() => app.setCreating(true)}>
            {app.tasks().map((task) => {
              const sessions = app.sessionsOf(task.id);
              return (
                <TicketItem
                  key={task.id}
                  title={task.title}
                  status={task.status}
                  selected={task.id === app.openTaskId()}
                  unread={sessions.filter((session) => session.unread).length}
                  hasSessions={sessions.length > 0}
                  onOpen={() => app.openTask(task.id)}
                  onNewSession={() => handleNewSession(task.id)}
                >
                  {sessions.map((session, index) => sessionRow(session, `Session ${index + 1}`))}
                </TicketItem>
              );
            })}
          </TasksSection>
        }
        panel={panel}
      />
      <NewTaskDialog open={app.isCreating()} onOpenChange={app.setCreating} onCreate={app.create} />
    </div>
  );
}
