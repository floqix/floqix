import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { Project, SlashCommand } from '@/lib/bridge';

// The skills a demo's task can name: those claude has in the task's project, 'loading'
// while they're read, or 'unreadable' while its host can't be reached.
export type SkillList = SlashCommand[] | 'loading' | 'unreadable';

// The projects a demo's task can be for, and the skills claude has in each, which the app
// would read as it reads the chat's slash commands (see SlashCommandList), from a claude
// started in the project's folder on its host: your own skills and plugins' skills
// everywhere, and each project's own. Only skills are listed, not Claude Code's own
// commands or MCP servers' prompts, as Claude can use a skill a message names but can't
// run a command. Reading takes a moment, the first time for each project, and staging's
// SSH host is offline, so its skills can't be read. One DemoSkillLibrary is made by
// useDemoSkillLibrary for each demo, which starts on floqix.
export class DemoSkillLibrary {
  static readonly PROJECTS: Project[] = [
    { id: 1, name: 'floqix', path: '/workspace/floqix', open: true },
    { id: 2, name: 'docker project', path: '/workspace/docker-project', open: true, hostId: 1 },
    { id: 3, name: 'staging', path: '/srv/staging', open: true, hostId: 2 },
  ];

  private static readonly OFFLINE_PROJECT = 3;
  private static readonly READ_TIME = 700;

  private static readonly PERSONAL: SlashCommand[] = [
    DemoSkillLibrary.skill('code-review', 'Review the current diff for correctness bugs', '[level] [target]'),
    DemoSkillLibrary.skill('simplify', 'Review the changed code for reuse and simplification, then apply the fixes'),
    DemoSkillLibrary.skill('security-review', 'Review the pending changes on the current branch for security problems'),
    DemoSkillLibrary.skill('design-kit:mockup', 'Draw a clickable HTML mockup of a page or a flow', '<what to draw>', 'plugin'),
    DemoSkillLibrary.skill('design-kit:palette', 'Suggest an accessible colour palette from a brand colour', '<colour>', 'plugin'),
  ];

  private static readonly OF_PROJECT: Record<number, SlashCommand[]> = {
    1: [
      DemoSkillLibrary.skill('coding-style', 'How code in this repository is written'),
      DemoSkillLibrary.skill('terminology', 'The technical term for each thing in this project'),
      DemoSkillLibrary.skill('ui_ux_design', 'Research a design, then present working options side by side for you to pick', '[what to design]'),
      DemoSkillLibrary.skill('open-source-licensing', 'Check a license before copying code from another project'),
    ],
    2: [
      DemoSkillLibrary.skill('compose-up', 'Start the stack with Docker Compose and wait until it is healthy'),
      DemoSkillLibrary.skill('image-release', 'Build, tag and push the container image', '<version>'),
    ],
  };

  private chosen: number | null = 1;
  private readonly read = new Set<number | null>();
  private readonly listeners = new Set<() => void>();
  private version = 0;

  // The library for the demo that calls it, made once for it, which draws the demo again
  // each time the project or its skills change.
  static useDemoSkillLibrary(): DemoSkillLibrary {
    const made = useRef<DemoSkillLibrary | null>(null);
    made.current ??= new DemoSkillLibrary();
    const library = made.current;
    useSyncExternalStore(library.subscribe, library.snapshot);
    useEffect(() => library.readChosen(), [library]);
    return library;
  }

  // The ID of the task's project, or null for No project.
  projectId(): number | null {
    return this.chosen;
  }

  // The project's name, as a card says where a skill is missing: "in floqix", or
  // "outside a project".
  whereLabel(): string {
    const project = DemoSkillLibrary.PROJECTS.find((each) => each.id === this.chosen);
    return project ? `in ${project.name}` : 'outside a project';
  }

  // Why the skills can't be read, for a demo to say, while they can't.
  unreadableNote(): string {
    return "Can't read staging's skills while its SSH host is offline. You can still type a skill's name.";
  }

  skills(): SkillList {
    if (this.chosen === DemoSkillLibrary.OFFLINE_PROJECT) return 'unreadable';
    if (!this.read.has(this.chosen)) return 'loading';
    return [...DemoSkillLibrary.PERSONAL, ...(this.chosen === null ? [] : (DemoSkillLibrary.OF_PROJECT[this.chosen] ?? []))];
  }

  // The skills, or none while they're loading or can't be read.
  skillsKnown(): SlashCommand[] {
    const skills = this.skills();
    return Array.isArray(skills) ? skills : [];
  }

  readonly choose = (projectId: number | null) => {
    this.chosen = projectId;
    this.readChosen();
    this.changed();
  };

  private static skill(name: string, description: string, argumentHint = '', kind: SlashCommand['kind'] = 'skill'): SlashCommand {
    return { name, description, argumentHint, aliases: [], kind };
  }

  private readChosen() {
    const projectId = this.chosen;
    if (this.read.has(projectId) || projectId === DemoSkillLibrary.OFFLINE_PROJECT) return;
    window.setTimeout(() => {
      this.read.add(projectId);
      this.changed();
    }, DemoSkillLibrary.READ_TIME);
  }

  private changed() {
    this.version++;
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.version;
}
