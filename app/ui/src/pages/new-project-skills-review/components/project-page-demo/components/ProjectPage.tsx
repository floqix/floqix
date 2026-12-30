import { useEffect, useRef } from 'react';
import { Folder } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { BackBar } from '../../BackBar';
import { ProjectSettingsTab } from './ProjectSettingsTab';
import { ProjectSkillsTab } from './ProjectSkillsTab';

// A project's own page, drawn as a host's is: its name, where it is and its folder, New session, and
// two tabs, Skills, whose switches work at once, and Settings, with what the dialog has now and its
// Save. The name takes the focus as the page opens, once you've used the demo.
interface ProjectPageProps {
  demo: DemoApp;
  draft: ProjectDraft;
  tab: string;
  onTabChange: (tab: string) => void;
}

export function ProjectPage({ demo, draft, tab, onTabChange }: ProjectPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const project = demo.project();

  useEffect(() => {
    if (demo.takesFocus()) headingRef.current?.focus({ preventScroll: true });
  }, []);

  function handleNewSession() {
    demo.leave();
  }

  if (!project) return null;
  return (
    <section aria-label={project.name} className="flex h-full min-h-0 flex-col">
      <BackBar demo={demo} />
      <div className="relative min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
        <div className="centre-column flex flex-col gap-6 pt-6 pb-10">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex min-w-0 items-start gap-2.5">
                <span className="flex h-[26px] items-center">
                  <Folder size={20} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                </span>
                <h1 ref={headingRef} tabIndex={-1} className="min-w-0 text-heading [overflow-wrap:anywhere] text-foreground outline-none">
                  {project.name}
                </h1>
              </div>
              <p className="text-control [overflow-wrap:anywhere] text-muted-foreground">
                {project.host.name} · {project.folder}
              </p>
            </div>
            <button type="button" onClick={handleNewSession} className={PageButtons.PRIMARY_SM}>
              New session
            </button>
          </header>
          <Tabs.Root value={tab} onValueChange={onTabChange} className="flex flex-col gap-5">
            <Tabs.List aria-label="About the project" className={`w-fit grid-cols-2 ${TabStyles.LIST}`}>
              <Tabs.Trigger value="Skills" className={`px-3 ${TabStyles.TAB}`}>
                Skills
              </Tabs.Trigger>
              <Tabs.Trigger value="Settings" className={`px-3 ${TabStyles.TAB}`}>
                Settings
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="Skills" tabIndex={-1} className="outline-none">
              <ProjectSkillsTab demo={demo} draft={draft} />
            </Tabs.Content>
            <Tabs.Content value="Settings" tabIndex={-1} className="outline-none">
              <ProjectSettingsTab demo={demo} draft={draft} />
            </Tabs.Content>
          </Tabs.Root>
        </div>
      </div>
    </section>
  );
}
