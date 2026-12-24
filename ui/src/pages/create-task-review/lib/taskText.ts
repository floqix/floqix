import type { Task } from '@/lib/bridge';

// A task written as one text, as you'd write Claude a message: its first line is the
// task's name and the rest its description, as a commit's message has them. A first line
// too long for a name is cut at a word for it, and the description then keeps the whole
// text, so nothing written is lost.
export class TaskText {
  // The longest name a task takes, in characters, as long as a session's.
  static readonly MAX_NAME = 100;

  static split(text: string): Pick<Task, 'name' | 'description'> {
    const whole = text.trim();
    const [first = '', ...rest] = whole.split('\n');
    const name = first.trim();
    if (name.length <= TaskText.MAX_NAME) return { name, description: rest.join('\n').trim() };
    const start = name.slice(0, TaskText.MAX_NAME - 1);
    const lastSpace = start.lastIndexOf(' ');
    return { name: `${lastSpace > 0 ? start.slice(0, lastSpace) : start}…`, description: whole };
  }
}
