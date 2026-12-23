import type { DemoTask } from './interfaces/DemoTask';
import { SampleTasks } from './sampleTasks';

// What a line typed into option D's quick add says, as Todoist's Quick Add reads one: the
// task's name, with a project after #, such as #pantry or #pan, and a priority after !,
// such as !high, or as p1 to p4, taken out of it.
export class QuickAddText {
  // The words that set a priority, in lower case.
  private static readonly PRIORITIES: Record<string, DemoTask['priority']> = {
    '!urgent': 'urgent',
    '!high': 'high',
    '!medium': 'medium',
    '!low': 'low',
    p1: 'urgent',
    p2: 'high',
    p3: 'medium',
    p4: 'low',
  };

  // The task a line (text) makes: its name, and the project and priority it names, if any.
  // A # that names no project stays in the name.
  static read(text: string): { name: string; projectId?: number; priority?: DemoTask['priority'] } {
    const words = text.split(/\s+/).filter(Boolean);
    const project = words.map(QuickAddText.projectOf).find((each) => each !== undefined);
    const priority = words.map((word) => QuickAddText.PRIORITIES[word.toLowerCase()]).find((each) => each !== undefined);
    const name = words.filter((word) => QuickAddText.projectOf(word) === undefined && !QuickAddText.PRIORITIES[word.toLowerCase()]).join(' ');
    return { name, ...(project !== undefined && { projectId: project }), ...(priority !== undefined && { priority }) };
  }

  // The number of the project a word names after #, such as #pan for pantry, or undefined.
  private static projectOf(word: string) {
    if (!word.startsWith('#') || word.length < 2) return undefined;
    const start = word.slice(1).toLowerCase();
    return SampleTasks.PROJECTS.find((project) => project.name.toLowerCase().startsWith(start))?.id;
  }
}
