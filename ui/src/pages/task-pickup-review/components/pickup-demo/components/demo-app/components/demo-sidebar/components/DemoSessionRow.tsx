import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { MessageAge } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/MessageAge';
import { StatusIndicator } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-indicator/StatusIndicator';
import type { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';
import type { DemoSession } from '@/pages/task-pickup-review/lib/interfaces/DemoSession';

// A session's row in a demo's sidebar (session), drawn as SidebarTab draws one, without its
// menu and its trash button: what Claude is doing in it (StatusIndicator), its title,
// semibold while it's unread, and how long since it was last sent a message (MessageAge).
// A click opens its chat. As Claude starts on its task, the row lights up (ArrivalGlow),
// with the task's own on the Tasks page.
//
// Its look: a 32px row of 14px grey text, tinted 7% with near-black text while its chat is
// open (selected), and 4% while you point at it.
interface DemoSessionRowProps {
  demo: DemoTasks;
  session: DemoSession;
  selected: boolean;
}

export function DemoSessionRow({ demo, session, selected }: DemoSessionRowProps) {
  const glowId = demo.sessionGlow(session);

  function handleClick() {
    demo.showSession(session.id);
  }

  function handleGlowEnd() {
    if (glowId !== undefined) demo.endGlow(glowId);
  }

  return (
    <button
      type="button"
      aria-current={selected || undefined}
      aria-label={session.title}
      onClick={handleClick}
      className={[
        'relative flex h-8 w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-lg pr-[36px] pl-1.5 text-left text-label outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      {glowId !== undefined && <ArrivalGlow key={glowId} onEnd={handleGlowEnd} />}
      <StatusIndicator working={session.working} unread={session.unread} />
      <span className={`min-w-0 flex-1 truncate ${session.unread ? 'font-semibold text-foreground' : ''}`}>{session.title}</span>
      <MessageAge at={session.sentAt} />
    </button>
  );
}
