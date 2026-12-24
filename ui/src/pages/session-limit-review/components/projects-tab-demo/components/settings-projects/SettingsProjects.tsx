import { useState } from 'react';
import { ArrowUpCircle, ChartPie, CodeCircle, Folder } from '@mynaui/icons-react';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { ProjectLimits } from './components/ProjectLimits';
import { SettingsTabButton } from './components/SettingsTabButton';

// Option C's Settings page, drawn as the app's (SettingsPage): its heading, its tabs down
// the left with a new one, Projects, and beside them the tab that's open. It opens on
// Updates, as the app's does, or on Projects with website's Advanced open when you came
// for its limit (startOnAdvanced). The Projects tab lists each project (ProjectLimits) in
// a white card: website with the demo's own limit (limit), which applies as you pick it
// (onLimitChange), and api with one that's only for show. The other tabs are empty.
interface SettingsProjectsProps {
  limit: number | null;
  startOnAdvanced: boolean;
  onLimitChange: (limit: number | null) => void;
}

export function SettingsProjects({ limit, startOnAdvanced, onLimitChange }: SettingsProjectsProps) {
  const [tab, setTab] = useState(startOnAdvanced ? 'Projects' : 'Updates');
  const [otherLimit, setOtherLimit] = useState<number | null>(null);

  return (
    <div className="h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="flex flex-col gap-8 px-6 pt-8 pb-12">
        <header className="px-4">
          <h4 className="text-heading text-foreground">Settings</h4>
        </header>
        <div className="flex items-start gap-6">
          <nav aria-label="Settings" className="flex shrink-0 flex-col gap-0.5 px-1.5">
            <SettingsTabButton label="Updates" icon={<ArrowUpCircle size={14} aria-hidden="true" />} open={tab === 'Updates'} onOpen={setTab} />
            <SettingsTabButton label="Usage" icon={<ChartPie size={14} aria-hidden="true" />} open={tab === 'Usage'} onOpen={setTab} />
            <SettingsTabButton label="Projects" icon={<Folder size={14} aria-hidden="true" />} open={tab === 'Projects'} onOpen={setTab} />
            <SettingsTabButton label="In development" icon={<CodeCircle size={14} aria-hidden="true" />} open={tab === 'In development'} onOpen={setTab} />
          </nav>
          {tab === 'Projects' && (
            <section aria-label="Projects" className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="flex flex-col gap-1 px-4">
                <h5 className="text-label font-medium text-foreground">Projects</h5>
                <p className="text-control text-pretty text-muted-foreground">What’s set for one project alone.</p>
              </div>
              <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
                <ProjectLimits name={DemoProject.NAME} path={DemoProject.FOLDER} limit={limit} startOpen={startOnAdvanced} onLimitChange={onLimitChange} />
                <ProjectLimits divided name="api" path="/Users/you/code/api" limit={otherLimit} startOpen={false} onLimitChange={setOtherLimit} />
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
