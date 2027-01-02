import { ChatScene } from './chatScene.ts';
import { ConcurrencyLimitScene } from './concurrencyLimitScene.ts';
import { ContainerScene } from './containerScene.ts';
import { FirstSessionScene } from './firstSessionScene.ts';
import { ForkScene } from './forkScene.ts';
import { HostsScene } from './hostsScene.ts';
import { McpServersScene } from './mcpServersScene.ts';
import { MessagesScene } from './messagesScene.ts';
import { MountedFolderScene } from './mountedFolderScene.ts';
import { PerformanceScene } from './performanceScene.ts';
import { PluginsScene } from './pluginsScene.ts';
import { ProjectPageScene } from './projectPageScene.ts';
import { ProjectsScene } from './projectsScene.ts';
import { QuestionsScene } from './questionsScene.ts';
import { QueueScene } from './queueScene.ts';
import { RollbackScene } from './rollback-scene/rollbackScene.ts';
import type { Scene } from './scene.ts';
import { SessionsScene } from './sessionsScene.ts';
import { SettingsScene } from './settingsScene.ts';
import { SidePanelScene } from './side-panel-scene/sidePanelScene.ts';
import { SkillsScene } from './skillsScene.ts';
import { SshHostScene } from './sshHostScene.ts';
import { SubagentsScene } from './subagentsScene.ts';
import { TasksScene } from './tasksScene.ts';
import { WindowScene } from './windowScene.ts';

// Every scene that the documentation's pictures are taken in.
export class Scenes {
  private static readonly ALL: readonly Scene[] = [
    new WindowScene(),
    new FirstSessionScene(),
    new SessionsScene(),
    new ChatScene(),
    new MessagesScene(),
    new QuestionsScene(),
    new ProjectsScene(),
    new ProjectPageScene(),
    new ContainerScene(),
    new MountedFolderScene(),
    new SshHostScene(),
    new HostsScene(),
    new TasksScene(),
    new ConcurrencyLimitScene(),
    new QueueScene(),
    new ForkScene(),
    new RollbackScene(),
    new SubagentsScene(),
    new SidePanelScene(),
    new SkillsScene(),
    new McpServersScene(),
    new PluginsScene(),
    new PerformanceScene(),
    new SettingsScene(),
  ];

  // The scenes with the names given, or all of them without any.
  static of(names: string[]) {
    const unknown = names.find((name) => !Scenes.ALL.some((scene) => scene.name === name));
    if (unknown) throw new Error(`There's no scene called ${unknown}. They are ${Scenes.ALL.map(({ name }) => name).join(', ')}.`);
    return names.length === 0 ? Scenes.ALL : Scenes.ALL.filter(({ name }) => names.includes(name));
  }
}
