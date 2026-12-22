import type { ReactNode } from 'react';
import { Minus, Plus, Square, X } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { PerformanceRow } from '@/components/sidebar/components/PerformanceRow';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { SkillsRow } from '@/components/sidebar/components/SkillsRow';
import { OutlineBadge } from '@/pages/experiments-tab-review/components/OutlineBadge';

// How the sidebar's Board row shows, while the Board experiment is on: as the rows under
// it, or with the Experiment tag after its name, as option B has it.
export type BoardRowLook = 'plain' | 'tagged';

// A small copy of the app's window on Windows, for a demo to show its Settings page in
// place: the title bar, with the window's buttons drawn but doing nothing; the sidebar,
// 240px wide as it starts, with the app's own headings and foot rows, a session, and a
// project with two, Settings selected; and the centre panel, which shows the demo's
// Settings page (children). While the Board experiment is on (board), a Board row comes
// in at the sidebar's foot, over Skills.
interface MiniWindowProps {
  board?: BoardRowLook;
  children: ReactNode;
}

export function MiniWindow({ board, children }: MiniWindowProps) {
  // The sidebar's headings and rows answer as in the app, but open nothing here.
  function ignore() {}

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none">
      <div aria-hidden="true" className="flex h-9 shrink-0 justify-end">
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
              <MockSession title="Plan the spring release" age="2m" />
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
                <MockSession title="Parse fractions in recipes" age="15m" />
                <MockSession title="Review pantry for issues" working />
              </div>
            </div>
          </div>
          {board && <BoardRow tagged={board === 'tagged'} />}
          <SkillsRow selected={false} onOpen={ignore} />
          <PerformanceRow selected={false} onOpen={ignore} />
          <SettingsRow selected onOpen={ignore} />
        </div>

        <div className="mr-2 mb-2 min-w-0 flex-1 overflow-hidden rounded-[12px] bg-background">{children}</div>
      </div>
    </div>
  );
}

// The Board row that the Board experiment brings into the sidebar's foot, drawn as the
// Skills row under it is (SkillsRow): a 32px row of 14px medium grey text, 10px in, whose
// text darkens as you point at it, tinted 4% with a mouse or keyboard focus. With tagged,
// the Experiment tag (OutlineBadge) follows its name, 8px after it. It fades in as it
// comes, and opens nothing here.
interface BoardRowProps {
  tagged: boolean;
}

function BoardRow({ tagged }: BoardRowProps) {
  return (
    <button
      type="button"
      className="mx-2 mb-0.5 flex h-8 shrink-0 animate-in cursor-pointer items-center gap-2 rounded-lg pr-1 pl-2.5 text-left text-label font-medium text-muted-foreground outline-none duration-200 fade-in-0 hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
    >
      <span className="truncate">Board</span>
      {tagged && <OutlineBadge label="Experiment" />}
    </button>
  );
}

// A session's row in the sidebar, drawn as SidebarTab draws it, but still: its mark
// (StatusMark), its title, and how long ago its last message came (age).
interface MockSessionProps {
  title: string;
  age?: string;
  working?: boolean;
}

function MockSession({ title, age, working = false }: MockSessionProps) {
  return (
    <div
      className={`relative flex h-8 shrink-0 items-center gap-1.5 rounded-lg pl-1.5 text-label text-muted-foreground ${age ? 'pr-[36px]' : 'pr-2.5'}`}
    >
      <StatusMark working={working} />
      <span className="min-w-0 flex-1 truncate">{title}</span>
      {age && (
        <span className="absolute inset-y-0 right-2 flex items-center text-micro whitespace-nowrap text-passive tabular-nums">
          {age}
        </span>
      )}
    </div>
  );
}
