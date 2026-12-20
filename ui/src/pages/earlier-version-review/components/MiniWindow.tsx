import type { ReactNode } from 'react';
import { Minus, Plus, Square, X } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { PerformanceRow } from '@/components/sidebar/components/PerformanceRow';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { SkillsRow } from '@/components/sidebar/components/SkillsRow';

// The two pages the small window's centre panel shows: a chat, or the Settings page.
export type MiniPage = 'chat' | 'settings';

// A small copy of the app's window, for a demo to show its way back in place: the title
// bar the app draws on Windows, its buttons drawn but doing nothing; the sidebar, with
// the app's own headings and foot rows, a session, and a project with three; and the
// centre panel, which shows the chat (chat) while a project's first session is selected,
// or the Settings page (settings) while the Settings row is, each row opening its page
// through onOpenPage, under the banner (banner), when there is one. While the app closes
// and opens on another version, the window shows only what it's doing (switchMessage),
// as the app would between closing and opening again. tall gives a longer Settings page
// the room it needs.
interface MiniWindowProps {
  page: MiniPage;
  onOpenPage: (page: MiniPage) => void;
  chat: ReactNode;
  settings: ReactNode;
  banner?: ReactNode;
  switchMessage?: string | null;
  tall?: boolean;
}

export function MiniWindow({ page, onOpenPage, chat, settings, banner, switchMessage, tall = false }: MiniWindowProps) {
  // The sidebar's other headings and rows answer as in the app, but open nothing here.
  function ignore() {}

  function handleOpenChat() {
    onOpenPage('chat');
  }

  function handleOpenSettings() {
    onOpenPage('settings');
  }

  return (
    <div
      className={[
        'relative flex flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none',
        tall ? 'h-[680px]' : 'h-[440px]',
      ].join(' ')}
    >
      <div aria-hidden="true" className="flex h-9 shrink-0 items-center justify-end">
        <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
          <Minus size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
        </span>
        <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
          <Square size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
        </span>
        <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
          <X size={14} />
        </span>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="flex w-[240px] shrink-0 flex-col">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden pb-2">
            <SectionHeading label="Sessions" open onToggle={ignore}>
              <IconButton label="New session">
                <Plus size={14} aria-hidden="true" />
              </IconButton>
            </SectionHeading>
            <div className="px-2 pt-0.5">
              <MockSession title="When should a recipe scale?" age="1m" unread />
            </div>
            <SectionHeading label="Projects" open onToggle={ignore}>
              <IconButton label="New project">
                <Plus size={14} aria-hidden="true" />
              </IconButton>
            </SectionHeading>
            <div className="flex flex-col gap-0.5 px-2 pt-0.5">
              <div className="flex h-8 items-center gap-2 rounded-lg pr-1 pl-2.5 text-label font-medium text-muted-foreground">
                <CollapseChevron open />
                <span className="truncate">pantry</span>
              </div>
              <div className="ml-3.5 flex flex-col gap-0.5 py-1">
                <MockSession title="Parse fractions in recipes" age="15m" selected={page === 'chat'} onSelect={handleOpenChat} />
                <MockSession title="Fork of Parse fractions in recipes" />
                <MockSession title="Review pantry for issues" age="1m" working />
              </div>
            </div>
          </div>
          <SkillsRow selected={false} onOpen={ignore} />
          <PerformanceRow selected={false} onOpen={ignore} />
          <SettingsRow selected={page === 'settings'} onOpen={handleOpenSettings} />
        </div>

        <div className="relative mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
          {banner}
          {page === 'chat' ? chat : settings}
        </div>
      </div>

      {switchMessage && (
        <div className="absolute inset-0 z-10 flex animate-in items-center justify-center gap-2 bg-sidebar text-control text-muted-foreground duration-200 fade-in-0 motion-reduce:animate-none">
          <StatusMark working />
          {switchMessage}
        </div>
      )}
    </div>
  );
}

// A session's row in the sidebar, drawn as SidebarTab draws it: its mark (StatusMark),
// its title, and how long ago its last message came (age), in a row that's tinted while
// selected, and its title semibold and near-black while unread. Given onSelect, a click
// on it opens its chat.
interface MockSessionProps {
  title: string;
  age?: string;
  selected?: boolean;
  working?: boolean;
  unread?: boolean;
  onSelect?: () => void;
}

function MockSession({ title, age, selected = false, working = false, unread = false, onSelect }: MockSessionProps) {
  function handleClick() {
    onSelect?.();
  }

  return (
    <button
      type="button"
      tabIndex={onSelect ? 0 : -1}
      onClick={handleClick}
      className={[
        'relative flex h-8 w-full shrink-0 items-center gap-1.5 rounded-lg pl-1.5 text-left text-label outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        age ? 'pr-[36px]' : 'pr-2.5',
        selected ? 'bg-interactive-active text-foreground' : 'text-muted-foreground',
        onSelect ? 'cursor-pointer' : 'cursor-default',
      ].join(' ')}
    >
      <StatusMark working={working} unread={unread} />
      <span className={`min-w-0 flex-1 truncate ${unread ? 'font-semibold text-foreground' : ''}`}>{title}</span>
      {age && (
        <span className="absolute inset-y-0 right-2 flex items-center text-micro whitespace-nowrap text-passive tabular-nums">
          {age}
        </span>
      )}
    </button>
  );
}
