import type { DemoTask } from './demoTask';
import type { AvailableItem } from './interfaces/AvailableItem';

// What the demos say of what Claude has in a project, in words, so that they all say the
// same thing the same way: how many of each kind the project adds, which of them need a look,
// and what each is and how it's doing.
export class AvailableWords {
  // The kinds, in the order the Skills page's tabs have them, each with its heading, and
  // what one and several are called.
  private static readonly KINDS: { kind: AvailableItem['kind']; title: string; one: string; many: string }[] = [
    { kind: 'skill', title: 'Skills', one: 'skill', many: 'skills' },
    { kind: 'server', title: 'MCP servers', one: 'MCP server', many: 'MCP servers' },
    { kind: 'plugin', title: 'Plugins', one: 'plugin', many: 'plugins' },
  ];

  // items by kind, each kind with its heading, leaving out the kinds there are none of.
  static byKind(items: AvailableItem[]) {
    return AvailableWords.KINDS.map(({ kind, title }) => ({ kind, title, items: items.filter((item) => item.kind === kind) })).filter(
      (group) => group.items.length > 0,
    );
  }

  // How many of each kind are in items, such as "8 skills, 3 MCP servers, 1 plugin", with
  // between between them, leaving out the kinds there are none of.
  static counts(items: AvailableItem[], between = ', ') {
    return AvailableWords.KINDS.flatMap(({ kind, one, many }) => {
      const count = items.filter((item) => item.kind === kind).length;
      return count === 0 ? [] : [`${count} ${count === 1 ? one : many}`];
    }).join(between);
  }

  // What the project task is for adds to what every project has, in a line, calling the
  // project subject: "it" beside its name.
  static summary(task: DemoTask, subject = 'it') {
    const stage = task.stage();
    if (stage === 'offline') return `Can't check what ${subject} adds while ${task.hostName()} is offline.`;
    if (task.projectName() === undefined) return stage === 'checking' ? 'Checking what every project has…' : 'Only what every project has';
    if (stage === 'checking') return `Checking what ${subject} adds…`;
    if (task.own().length === 0) return 'Adds nothing of its own';
    return `Adds ${AvailableWords.counts(task.own(), ' · ')}`;
  }

  // The summary for screen readers, which hear it as you pick a project, with what needs a
  // look.
  static announcement(task: DemoTask) {
    const attention = AvailableWords.attention(task.own());
    return attention ? `${AvailableWords.summary(task)}, ${attention.words}` : AvailableWords.summary(task);
  }

  // The line that folds away what every project has (items) where task's project runs.
  static everyProject(task: DemoTask, items: AvailableItem[]) {
    const host = task.hostName();
    return `In every project${host ? ` on ${host}` : ''}: ${AvailableWords.counts(items)}`;
  }

  // The worst state among items that you have to do something about, with how many are in
  // it, such as "1 needs sign-in", or undefined when all is well.
  static attention(items: AvailableItem[]) {
    const failed = items.filter((item) => item.state === 'failed').length;
    if (failed > 0) return { state: 'failed' as const, words: `${failed} failed` };
    const waiting = items.filter((item) => item.state === 'needs-sign-in').length;
    if (waiting > 0) return { state: 'needs-sign-in' as const, words: `${waiting} ${waiting === 1 ? 'needs' : 'need'} sign-in` };
    return undefined;
  }

  // What the end of an item's row says: its state, in the Skills page's words, or else its
  // detail.
  static status(item: AvailableItem) {
    if (item.state === 'connecting') return 'Connecting…';
    if (item.state === 'needs-sign-in') return 'Needs sign-in';
    if (item.state === 'failed') return 'Failed';
    return item.detail ?? '';
  }

  // An item's name as it's shown, a skill's as you name it in a message.
  static name(item: AvailableItem) {
    return item.kind === 'skill' ? `/${item.name}` : item.name;
  }

  // What an item is, after its name on its card.
  static kind(item: AvailableItem) {
    if (item.kind === 'plugin') return `Plugin with ${item.detail}`;
    if (item.kind === 'server') return item.state ? 'MCP server' : `MCP server with ${item.detail}`;
    if (item.name.includes(':')) return "Plugin's skill";
    return item.own ? 'Project skill' : 'Personal skill';
  }
}
