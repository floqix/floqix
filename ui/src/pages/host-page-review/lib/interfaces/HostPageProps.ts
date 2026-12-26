import type { DemoHealth } from '../demoHealth.ts';
import type { DemoHost } from './DemoHost.ts';

// What each option's page of a host takes: the host and how it is (health); when that was last
// checked, in words (checked), or that it's being checked now (checking); whether the page
// takes the focus as it opens, as it does when you open it (takesFocus); and what you can do
// there.
export interface HostPageProps {
  host: DemoHost;
  health: DemoHealth;
  checked: string;
  checking: boolean;
  takesFocus: boolean;
  onCheckAgain: () => void;
  onReconnect: () => void;
  onUpdate: () => void;
  onOpenSession: (title: string) => void;
  onNewProject: () => void;
  onRemove: () => void;
  onBack: () => void;
}
