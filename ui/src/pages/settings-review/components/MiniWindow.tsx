import type { ReactNode } from 'react';
import { Minus, PanelRight, Plus, Square, X } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { PerformanceSection } from '@/components/sidebar/components/PerformanceSection';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/StatusMark';
import { SkillsSection } from '@/components/sidebar/components/SkillsSection';

// A small copy of the app's window, for a demo to show Settings in place: the title bar
// as the app draws it on Windows, with the window's buttons drawn but doing nothing; the
// sidebar, with the app's own headings and foot rows, a session, and a project with
// three; and the centre panel with a short chat and the text box. The demo adds its
// parts: the banner at the top of the centre panel (banner), the Settings row under the
// Performance row (settingsRow), a page in the chat's place (page), and a popup over the
// whole window (popup). A click on a session's row goes back to the chat (onOpenChat).
interface MiniWindowProps {
  banner?: ReactNode;
  settingsRow: ReactNode;
  page?: ReactNode;
  popup?: ReactNode;
  onOpenChat: () => void;
}

export function MiniWindow({ banner, settingsRow, page, popup, onOpenChat }: MiniWindowProps) {
  // The sidebar's headings and the Skills and Performance rows answer as in the app,
  // but open nothing here.
  function ignore() {}

  return (
    <div className="relative flex h-[460px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none">
      <div className="flex h-9 shrink-0 items-center justify-end">
        <div aria-hidden="true" className="flex h-full">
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
              <MockSession title="When should a recipe scale?" age="1m" unread onOpen={onOpenChat} />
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
                <MockSession title="Parse fractions in recipes" age="15m" selected={!page} onOpen={onOpenChat} />
                <MockSession title="Fork of Parse fractions in recipes" onOpen={onOpenChat} />
                <MockSession title="Review pantry for issues" age="1m" working onOpen={onOpenChat} />
              </div>
            </div>
          </div>
          <SkillsSection open={false} onOpen={ignore} />
          <PerformanceSection open={false} onOpen={ignore} />
          {settingsRow}
        </div>

        <div className="relative mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
          {banner}
          {page ?? (
            <>
              <span aria-hidden="true" className="absolute top-2 right-2 grid size-7 place-items-center text-muted-foreground">
                <PanelRight size={14} />
              </span>
              <div className="mx-auto flex min-h-0 w-full max-w-[520px] flex-1 flex-col gap-4 overflow-hidden px-6 pt-8">
                <p className="max-w-[80%] self-end rounded-2xl bg-secondary px-3.5 py-2 text-reply">
                  Make the parser read fractions, such as 1/2 and ½.
                </p>
                <p className="text-reply">
                  The parser now reads fractions. recipes/pancakes.txt loads without crashing, and at --serves 8 the
                  CLI prints 3 cup flour. All 16 tests pass.
                </p>
              </div>
              <div className="mx-auto w-full max-w-[540px] px-4 pb-3">
                <div className="rounded-[18px] border border-border bg-card px-4 pt-3 pb-9 text-prompt text-passive">
                  Message the agent
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {popup}
    </div>
  );
}

// A session's row in the sidebar, drawn as SidebarTab draws it: its mark (StatusMark), its
// title, and how long ago its last message came (age), in a row that's tinted while
// selected, and its title semibold and near-black while unread. A click goes back to the
// chat (onOpen).
interface MockSessionProps {
  title: string;
  age?: string;
  selected?: boolean;
  working?: boolean;
  unread?: boolean;
  onOpen: () => void;
}

function MockSession({ title, age, selected = false, working = false, unread = false, onOpen }: MockSessionProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={[
        'relative flex h-8 w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-lg pl-1.5 text-left text-label outline-none',
        age ? 'pr-[36px]' : 'pr-2.5',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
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
