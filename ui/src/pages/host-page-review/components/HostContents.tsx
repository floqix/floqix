import { PageButtons } from '@/components/common/lib/pageButtons';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import type { DemoHealth } from '../lib/demoHealth';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { ProjectList } from './ProjectList';
import { SessionList } from './SessionList';

// What's on a host (host), under its health in options A and B: its sessions, which open with
// a click (onOpenSession), and its projects, with New project to start another (onNewProject),
// in sections as the Performance page has them. While the app can't reach the host (health), it
// says that they're as it last had them.
interface HostContentsProps {
  host: DemoHost;
  health: DemoHealth;
  onOpenSession: (title: string) => void;
  onNewProject: () => void;
}

export function HostContents({ host, health, onOpenSession, onNewProject }: HostContentsProps) {
  function handleNewProject() {
    onNewProject();
  }

  return (
    <>
      <MonitorSection title="Sessions" description={health.status() === 'offline' && host.sessions.length > 0 ? 'As the app last had them.' : undefined}>
        <div className="px-2 py-1">
          <SessionList host={host} onOpen={onOpenSession} />
        </div>
      </MonitorSection>
      <MonitorSection
        title="Projects"
        action={
          <span className="-mr-2.5 flex">
            <button type="button" onClick={handleNewProject} className={PageButtons.QUIET_SM}>
              New project
            </button>
          </span>
        }
      >
        <div className="px-2 py-1">
          <ProjectList host={host} />
        </div>
      </MonitorSection>
    </>
  );
}
