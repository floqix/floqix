import type { SlashCommand, TaskCustomizations } from '@/lib/bridge';
import { CustomizationsState } from './customizationsState';

// What Claude would have in a session on a task, once it's read (see CustomizationsState):
// the skills its description can name, and what its project gives Claude (project).
export class ReadCustomizations extends CustomizationsState {
  readonly project: TaskCustomizations['project'];
  private readonly named: SlashCommand[];

  constructor(read: TaskCustomizations) {
    super();
    this.named = read.skills;
    this.project = read.project;
  }

  skills() {
    return this.named;
  }

  skillsKey() {
    return this.named.map((skill) => skill.name).join(' ');
  }
}
