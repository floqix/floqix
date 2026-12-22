import { DemoChat } from '@/pages/tasks-review/components/DemoChat';
import type { DemoSession } from '@/pages/tasks-review/lib/interfaces/DemoSession';
import type { DemoTask } from '@/pages/tasks-review/lib/interfaces/DemoTask';

// A session's chat in a demo's panel (DemoChat), begun with the message you sent, drawn
// as the chat draws yours: a grey bubble at the right, up to 80% of the column, in the
// reply's 14px text. When the session works on a task (task), that message is the
// task's ticket, its title on a line of its own, in semibold, over what to do.
interface SessionChatProps {
  session: DemoSession;
  task?: DemoTask;
}

export function SessionChat({ session, task }: SessionChatProps) {
  const message = (
    <div className="flex max-w-[80%] flex-col gap-1 self-end rounded-2xl bg-secondary px-3.5 py-2 text-reply text-foreground">
      {task && <p className="font-semibold">{task.title}</p>}
      <p>{task ? task.description || 'No description.' : session.message}</p>
    </div>
  );

  return <DemoChat first={message} working={session.working} reply={session.reply} />;
}
