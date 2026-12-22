import { useState } from 'react';
import { ArrowUpCircle, ChartPie } from '@mynaui/icons-react';
import { UsageStory } from '../lib/usageStory';
import type { UsageMoment } from '../lib/usageStory';
import type { PlanLimit } from '../lib/PlanLimit';
import { LimitBanner } from './LimitBanner';
import { LimitSign } from './LimitSign';
import { MiniWindow } from './MiniWindow';
import { MomentSwitch } from './MomentSwitch';
import { UsageList } from './UsageList';

// Option D: nothing on screen while there's room. The sign under the text box comes when
// Claude Code warns, and the details are a Usage tab in Settings, which the Settings row,
// the sign and the banner open.
export function QuietDemo() {
  const [moment, setMoment] = useState<UsageMoment>('plenty');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const limits = UsageStory.limits(moment);

  function openSettings() {
    setSettingsOpen(true);
  }

  function openChat() {
    setSettingsOpen(false);
  }

  return (
    <div className="flex flex-col gap-3">
      <MomentSwitch
        hint="Click Settings for the Usage tab, and a session to go back. Pick a moment to see when the sign comes."
        moment={moment}
        onChange={setMoment}
      />
      <MiniWindow
        afterModel={<LimitSign limit={UsageStory.warned(limits)} onOpen={openSettings} />}
        overChat={<LimitBanner key={moment} limits={limits} onOpenDetails={openSettings} />}
        page={settingsOpen ? <SettingsUsagePage limits={limits} outlook={UsageStory.outlook(moment)} /> : undefined}
        settingsSelected={settingsOpen}
        onOpenSettings={openSettings}
        onOpenChat={openChat}
      />
    </div>
  );
}

// Settings, as the Settings row opens it in the chat's place, with a Usage tab under
// Updates, open: "Settings" in the page's 21px heading; its tabs down the left, drawn as
// the sidebar's rows are, each after a 14px icon, the open one tinted 7% and near-black;
// and beside them the Usage tab: what the figures cover, how the week is going (outlook),
// every limit (limits, see UsageList), and when they were read, with the link to
// claude.ai's own page.
interface SettingsUsagePageProps {
  limits: PlanLimit[];
  outlook: string;
}

function SettingsUsagePage({ limits, outlook }: SettingsUsagePageProps) {
  return (
    <div className="h-full overflow-y-auto px-6 pt-6 pb-8 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <h1 className="px-4 text-heading text-foreground">Settings</h1>
      <div className="mt-6 flex items-start gap-6">
        <nav aria-label="Settings" className="flex w-[150px] shrink-0 flex-col gap-0.5 px-1.5">
          <span className="flex h-8 items-center gap-2 rounded-lg px-2.5 text-label font-medium text-muted-foreground">
            <ArrowUpCircle size={14} aria-hidden="true" />
            Updates
          </span>
          <span
            aria-current="page"
            className="flex h-8 items-center gap-2 rounded-lg bg-interactive-active px-2.5 text-label font-medium text-foreground"
          >
            <ChartPie size={14} aria-hidden="true" />
            Usage
          </span>
        </nav>
        <div className="flex max-w-[420px] min-w-0 flex-1 flex-col gap-4 pt-1.5">
          <p className="text-small text-muted-foreground">
            Shared with claude.ai and Claude's apps, on every computer signed in to this account.
          </p>
          <p className="text-body font-medium text-foreground">{outlook}</p>
          <UsageList limits={limits} />
          <p className="text-small text-muted-foreground">
            Updated 2 min ago ·{' '}
            <a
              href="https://claude.ai/settings/usage"
              className="text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover hover:decoration-link-hover-underline"
            >
              Usage credits on claude.ai
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
