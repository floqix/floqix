import { Plus } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { PerformanceRow } from '@/components/sidebar/components/PerformanceRow';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { SkillsRow } from '@/components/sidebar/components/SkillsRow';

// The demo window's sidebar, drawn with the app's own parts but still: its headings, a
// session, a project with three, the chat's selected, its mark spinning while Claude
// works in it (working), and the rows at its foot.
interface DemoSidebarProps {
  working: boolean;
}

export function DemoSidebar({ working }: DemoSidebarProps) {
  function ignore() {}

  return (
    <div className="flex w-[220px] shrink-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden pb-2">
        <SectionHeading label="Sessions" open onToggle={ignore}>
          <IconButton label="New session">
            <Plus size={14} aria-hidden="true" />
          </IconButton>
        </SectionHeading>
        <div className="px-2 pt-0.5">
          <DemoSession title="When should a recipe scale?" age="1h" />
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
            <DemoSession title="Fix the sign-in redirect" age={working ? undefined : 'now'} selected working={working} />
            <DemoSession title="Parse fractions in recipes" age="2h" />
            <DemoSession title="Review pantry for issues" age="3h" />
          </div>
        </div>
      </div>
      <SkillsRow selected={false} onOpen={ignore} />
      <PerformanceRow selected={false} onOpen={ignore} />
      <SettingsRow selected={false} onOpen={ignore} />
    </div>
  );
}

// A session's row, drawn as SidebarTab draws it, but still: its mark (StatusMark), its
// title, and how long ago its last message came (age), in a row that's tinted while
// selected.
interface DemoSessionProps {
  title: string;
  age?: string;
  selected?: boolean;
  working?: boolean;
}

function DemoSession({ title, age, selected = false, working = false }: DemoSessionProps) {
  return (
    <div
      className={[
        'relative flex h-8 w-full shrink-0 items-center gap-1.5 rounded-lg pl-1.5 text-label',
        age ? 'pr-[36px]' : 'pr-2.5',
        selected ? 'bg-interactive-active text-foreground' : 'text-muted-foreground',
      ].join(' ')}
    >
      <StatusMark working={working} />
      <span className="min-w-0 flex-1 truncate">{title}</span>
      {age ? (
        <span className="absolute inset-y-0 right-2 flex items-center text-micro whitespace-nowrap text-passive tabular-nums">{age}</span>
      ) : null}
    </div>
  );
}
