import type { ClaudeBridge } from './ClaudeBridge.ts';
import type { SessionsBridge } from './SessionsBridge.ts';
import type { NotificationsBridge } from './NotificationsBridge.ts';
import type { ProjectsBridge } from './ProjectsBridge.ts';
import type { HostsBridge } from './HostsBridge.ts';
import type { SkillsBridge } from './SkillsBridge.ts';
import type { ForksBridge } from './ForksBridge.ts';
import type { ArtifactsBridge } from './ArtifactsBridge.ts';
import type { ClipboardBridge } from './ClipboardBridge.ts';
import type { FilesBridge } from './FilesBridge.ts';
import type { SpeechBridge } from './SpeechBridge.ts';
import type { AppWindowBridge } from './AppWindowBridge.ts';
import type { PerformanceMonitorBridge } from './PerformanceMonitorBridge.ts';
import type { UpdatesBridge } from './UpdatesBridge.ts';
import type { EarlyDevelopmentBridge } from './EarlyDevelopmentBridge.ts';
import type { FeaturesInDevelopmentBridge } from './FeaturesInDevelopmentBridge.ts';

// Each API preload.ts gives the page, by its name on window.
export interface Bridges {
  claude: ClaudeBridge;
  sessions: SessionsBridge;
  notifications: NotificationsBridge;
  projects: ProjectsBridge;
  hosts: HostsBridge;
  skills: SkillsBridge;
  forks: ForksBridge;
  artifacts: ArtifactsBridge;
  clipboard: ClipboardBridge;
  files: FilesBridge;
  speech: SpeechBridge;
  appWindow: AppWindowBridge;
  performanceMonitor: PerformanceMonitorBridge;
  updates: UpdatesBridge;
  earlyDevelopment: EarlyDevelopmentBridge;
  featuresInDevelopment: FeaturesInDevelopmentBridge;
}
