import { MessageAge } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/MessageAge';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import type { DemoSession } from '@/pages/session-limit-review/lib/interfaces/DemoSession';
import { SessionLimit } from '@/pages/session-limit-review/lib/sessionLimit';
import { WaitingMark, type MarkKind } from './WaitingMark';

// A session's row in a demo's sidebar, drawn as the app's own (SidebarTab) but for its
// trash and its menu, with a mark of its own while the session waits its turn
// (WaitingMark, of the kind mark), at its place in line (place), which the project's limit
// (limit) has it do. A click opens its chat (onSelect).
interface DemoTabProps {
  title: string;
  doing: DemoSession['doing'];
  unread: boolean;
  selected: boolean;
  lastMessageAt?: number;
  limit: number | null;
  place: number;
  mark: MarkKind;
  onSelect: () => void;
}

export function DemoTab({ title, doing, unread, selected, lastMessageAt, limit, place, mark, onSelect }: DemoTabProps) {
  const needsYou = unread || doing === 'asking';

  function handleClick() {
    onSelect();
  }

  return (
    <div
      className={`group/tab relative flex h-8 w-full shrink-0 rounded-lg ${selected ? 'bg-interactive-active' : 'has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover'}`}
    >
      <button
        type="button"
        aria-current={selected || undefined}
        aria-label={doing === 'waiting' ? `${title}, waiting its turn` : title}
        onClick={handleClick}
        className={[
          'relative flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-lg pl-1.5 text-left text-label outline-none',
          lastMessageAt ? 'pr-[36px]' : 'pr-2.5',
          selected ? 'text-foreground' : 'text-muted-foreground group-hover/tab:text-foreground',
        ].join(' ')}
      >
        {doing === 'waiting' && limit !== null ? (
          <WaitingMark kind={mark} place={place} why={`${SessionLimit.placeInWords(place)}. ${DemoProject.NAME} runs ${SessionLimit.inWords(limit)}.`} />
        ) : (
          <StatusMark working={doing === 'working'} asking={doing === 'asking'} unread={unread} />
        )}
        <span className={`min-w-0 flex-1 truncate ${needsYou ? 'font-semibold text-foreground' : ''}`}>{title}</span>
        {lastMessageAt && <MessageAge at={lastMessageAt} />}
      </button>
    </div>
  );
}
