import { useState, useSyncExternalStore } from 'react';
import type { SlashCommand } from '@/lib/bridge';
import { SkillReferences } from '@/components/task-editor/lib/skillReferences';
import { SkillReveal } from '@/components/task-editor/lib/skillReveal';
import type { TaskSkillList } from '@/components/task-editor/lib/taskSkills';
import { DemoProjects } from './demoProjects';
import { DemoTaskSkills } from './demoTaskSkills';
import type { AvailableItem } from './interfaces/AvailableItem';
import { SkillNaming } from './skillNaming';

// How far claude has come in saying what it has in a project: still being asked
// (checking), out of reach on a host that's offline (offline), with every name known and
// its MCP servers still connecting (connecting), or done (checked).
type Stage = 'checking' | 'offline' | 'connecting' | 'checked';

// The task a demo is about: its project, its description, and what Claude has in that
// project, as the app would ask claude for it: the first time you pick a project, claude
// takes about a second to say what it has, and another to connect to the MCP servers, as
// measured; after that, what it said last shows at once. Each demo has one of its own, made
// by useDemoTask, and they all start the same.
export class DemoTask {
  static readonly NAME = 'Show a low-stock badge';

  // The description a demo starts with, which names two of storefront's skills.
  static readonly DESCRIPTION =
    'Once fewer than five of a product are left, say so on its card. The inventory server has the counts.\n' +
    'Cover it with /write-tests, then /deploy-preview so I can look at it on my phone.';

  private static readonly ANSWER_MS = 900;
  private static readonly CONNECT_MS = 1100;

  // The skills Claude has in the project, for the app's own editor.
  readonly skills = new DemoTaskSkills(
    () => this.skillList(),
    () => this.check(),
  );

  private chosen: number | null = DemoProjects.START;
  private text = DemoTask.DESCRIPTION;
  private asked: SkillReveal | undefined;
  private shownBefore: AvailableItem[] = [];
  private readonly stages = new Map<number | null, Stage>([[DemoProjects.START, 'checked']]);
  private descriptionElement: HTMLElement | null = null;
  private readonly listeners = new Set<() => void>();
  private version = 0;

  // The task of the demo that calls it, made once for it, which draws the demo again each
  // time something about it changes.
  static useDemoTask(): DemoTask {
    const [task] = useState(() => new DemoTask());
    useSyncExternalStore(task.subscribe, task.snapshot);
    return task;
  }

  // The ID of the project picked, or null for No project.
  projectId() {
    return this.chosen;
  }

  // The project's name, or undefined for No project.
  projectName() {
    return DemoProjects.of(this.chosen)?.name;
  }

  // The name of the host the project is on, or undefined on the local machine.
  hostName() {
    return DemoProjects.hostOf(this.chosen)?.name;
  }

  // Where the task's session would work, as the app's own list says it: "in storefront", or
  // "outside a project".
  whereLabel() {
    const name = this.projectName();
    return name ? `in ${name}` : 'outside a project';
  }

  stage(): Stage {
    return this.stages.get(this.chosen) ?? 'checking';
  }

  // Whether claude has said what it has in the project, though its MCP servers may still be
  // connecting.
  answered() {
    return this.stage() === 'connecting' || this.stage() === 'checked';
  }

  // What the project brings itself, as far as claude has said.
  own() {
    return this.items().filter((item) => item.own);
  }

  // What every project where this one runs has, as far as claude has said.
  everywhere() {
    return this.items().filter((item) => !item.own);
  }

  // What to draw rows for, of what the project brings itself (own) or of what every project
  // has: the same, but while claude is asked about the project picked, what the one picked
  // before had, to be drawn unseen, so that it keeps its room, and what's under it moves only
  // once, as the answer comes.
  drawn(own: boolean) {
    const items = this.stage() === 'checking' ? this.shownBefore : this.items();
    return items.filter((item) => item.own === own);
  }

  description() {
    return this.text;
  }

  // The skills the description names, as the app finds them.
  references() {
    return SkillReferences.in(this.text, this.skills.known());
  }

  // Whether the description names the skill named name.
  names(name: string) {
    return this.references().some((reference) => reference.name.toLowerCase() === name.toLowerCase());
  }

  // The skill that was last asked to be shown in the description, if any.
  reveal() {
    return this.asked;
  }

  // Picks the project with the ID projectId, or null for No project, and asks claude what it
  // has there, the first time.
  readonly choose = (projectId: number | null) => {
    if (this.stage() !== 'checking') this.shownBefore = this.items();
    this.chosen = projectId;
    if (!this.stages.has(projectId)) this.check();
    this.changed();
  };

  // Asks claude again what it has in the project picked.
  readonly check = () => {
    const projectId = this.chosen;
    const offline = DemoProjects.hostOf(projectId)?.offline ?? false;
    const known = this.stages.has(projectId);
    if (offline && !known) {
      this.reach(projectId, 'offline');
      return;
    }
    // Asked again, claude already knows its names, and only connects to its servers anew.
    this.reach(projectId, known && !offline ? 'connecting' : 'checking');
    window.setTimeout(() => {
      this.reach(projectId, offline ? 'offline' : 'connecting');
      if (!offline) window.setTimeout(() => this.reach(projectId, 'checked'), DemoTask.CONNECT_MS);
    }, DemoTask.ANSWER_MS);
  };

  readonly write = (description: string) => {
    this.text = description;
    this.changed();
  };

  // Puts the cursor on the skill named name where the description names it.
  readonly showSkill = (name: string) => {
    this.asked = new SkillReveal(name);
    this.changed();
  };

  // Names the skill named name in the description, where the cursor is, or puts the cursor on
  // it where it's named already.
  readonly pickSkill = (name: string) => {
    const field = this.descriptionElement?.querySelector<HTMLElement>('[role="textbox"]');
    if (this.names(name)) this.showSkill(name);
    else if (field) SkillNaming.put(field, this.text, name, this.skills.known());
  };

  // Takes the element the description's field is in.
  readonly descriptionRef = (element: HTMLElement | null) => {
    this.descriptionElement = element;
  };

  private items(): AvailableItem[] {
    const stage = this.stage();
    if (stage === 'checking' || stage === 'offline') return [];
    const items = DemoProjects.itemsOf(this.chosen);
    if (stage === 'checked') return items;
    return items.map((item) => (item.kind === 'server' ? { ...item, state: 'connecting', help: undefined } : item));
  }

  private skillList(): TaskSkillList {
    const stage = this.stage();
    if (stage === 'checking') return 'loading';
    if (stage === 'offline') return 'unreadable';
    return DemoProjects.itemsOf(this.chosen)
      .filter((item) => item.kind === 'skill')
      .map((item) => DemoTask.command(item));
  }

  // A skill as the app's own editor and menu take it.
  private static command(skill: AvailableItem): SlashCommand {
    return { name: skill.name, description: skill.description, argumentHint: '', aliases: [], kind: skill.name.includes(':') ? 'plugin' : 'skill' };
  }

  private reach(projectId: number | null, stage: Stage) {
    this.stages.set(projectId, stage);
    this.changed();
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
