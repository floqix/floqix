import type { ReactNode } from 'react';
import { ArrowUp, ChevronDown, DangerTriangle, Minus, PanelRight, Plus, Square, X } from '@mynaui/icons-react';
import { AddButton } from '@/components/common/AddButton';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { MANUAL_MODE } from '@/components/claude-input/components/text-box/components/permission-mode-picker/components/ManualOption';
import { ContextMeter } from '@/components/claude-input/components/text-box/components/context-meter/ContextMeter';
import { PerformanceRow } from '@/components/sidebar/components/PerformanceRow';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { SkillsRow } from '@/components/sidebar/components/SkillsRow';

// A small copy of the app's window on Windows, for a demo to show its usage display in
// place: the title bar the app draws, with the window's buttons drawn but doing nothing;
// the sidebar, with its headings, a session, a project with three, and its foot rows;
// and the centre panel with a short chat and the text box, whose row of tools has the +,
// the context meter (ContextMeter, a tenth full), and the model, Opus 5.5 at Max effort
// with its amber triangle, as the app shows them, then the mode and the send button.
//
// The demo puts its parts in four places: over the Skills row (sidebarFoot), after the
// model's name (afterModel), at the top of the centre panel (overChat), and in place of
// the chat and its text box (page), for a page the sidebar opens. The Settings row opens
// a demo's page through onOpenSettings, selected while it's open (settingsSelected), and
// a session's row goes back to the chat through onOpenChat. The rest answer as in the
// app, but open nothing here.
interface MiniWindowProps {
  sidebarFoot?: ReactNode;
  afterModel?: ReactNode;
  overChat?: ReactNode;
  page?: ReactNode;
  settingsSelected?: boolean;
  onOpenSettings?: () => void;
  onOpenChat?: () => void;
}

const ManualIcon = MANUAL_MODE.icon;

export function MiniWindow({
  sidebarFoot,
  afterModel,
  overChat,
  page,
  settingsSelected = false,
  onOpenSettings,
  onOpenChat,
}: MiniWindowProps) {
  function ignore() {}

  function handleOpenSettings() {
    onOpenSettings?.();
  }

  function handleOpenChat() {
    onOpenChat?.();
  }

  return (
    <div data-mini-window="" className="relative flex h-[440px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none">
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
              <MockSession title="When should a recipe scale?" age="1h" onSelect={handleOpenChat} />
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
                <MockSession title="Parse fractions in recipes" age="2m" selected={!page} onSelect={handleOpenChat} />
                <MockSession title="Fork of Parse fractions in recipes" onSelect={handleOpenChat} />
                <MockSession title="Review pantry for issues" age="1m" working onSelect={handleOpenChat} />
              </div>
            </div>
          </div>
          {sidebarFoot}
          <SkillsRow selected={false} onOpen={ignore} />
          <PerformanceRow selected={false} onOpen={ignore} />
          <SettingsRow selected={settingsSelected} onOpen={handleOpenSettings} />
        </div>

        <div className="relative mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
          <div className="absolute top-2 right-2 z-10 flex items-center">
            <span aria-hidden="true" className="grid size-7 place-items-center text-muted-foreground">
              <PanelRight size={14} />
            </span>
          </div>
          {overChat}
          {page ?? (
            <>
              <div className="mx-auto flex min-h-0 w-full max-w-[520px] flex-1 flex-col gap-4 overflow-hidden px-6 pt-6">
                <p className="max-w-[80%] self-end rounded-2xl bg-secondary px-3.5 py-2 text-reply">
                  Make the parser read fractions, such as 1/2 and ½.
                </p>
                <p className="text-reply">
                  The parser now reads fractions. recipes/pancakes.txt loads without crashing, and at --serves 8 the
                  CLI prints 3 cup flour. All 16 tests pass.
                </p>
              </div>
              <div className="mx-auto w-full max-w-[540px] px-4 pb-3">
                <div className="rounded-[18px] border border-border bg-card">
                  <p className="px-4 pt-3 pb-1 text-prompt text-passive">Message the agent</p>
                  <div className="flex items-center gap-1.5 px-3 pb-3">
                    <div className="flex min-w-0 flex-1 items-center gap-0.5">
                      <AddButton />
                      <ContextMeter context={{ used: 104_000, window: 1_000_000 }} />
                      <p className="flex h-7 min-w-0 shrink items-center gap-1 px-2 text-control whitespace-nowrap text-muted-foreground">
                        <span className="min-w-0 truncate">
                          Opus 5.5<span className="ml-1 text-passive">Max</span>
                        </span>
                        <span className="flex shrink-0 text-caution">
                          <DangerTriangle size={13} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
                        </span>
                      </p>
                      {afterModel}
                    </div>
                    <span className="flex h-7 shrink-0 items-center gap-1 px-2 text-control text-muted-foreground">
                      <ManualIcon size={14} aria-hidden="true" />
                      Manual
                      <ChevronDown size={12} aria-hidden="true" />
                    </span>
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-button-edge bg-button text-on-dark opacity-50 [--button-color:var(--color-primary)]">
                      <ArrowUp size={14} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// A session's row in the sidebar, drawn as SidebarTab draws it, but still: its mark
// (StatusMark), its title, and how long ago its last message came (age), in a row that's
// tinted while selected. A click goes back to the chat (onSelect).
interface MockSessionProps {
  title: string;
  age?: string;
  selected?: boolean;
  working?: boolean;
  onSelect: () => void;
}

function MockSession({ title, age, selected = false, working = false, onSelect }: MockSessionProps) {
  function handleClick() {
    onSelect();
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
          : 'text-muted-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <StatusMark working={working} />
      <span className="min-w-0 flex-1 truncate">{title}</span>
      {age && (
        <span className="absolute inset-y-0 right-2 flex items-center text-micro whitespace-nowrap text-passive tabular-nums">
          {age}
        </span>
      )}
    </button>
  );
}
