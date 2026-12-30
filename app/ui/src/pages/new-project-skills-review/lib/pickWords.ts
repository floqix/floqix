import type { DemoCustomization } from './interfaces/DemoCustomization';
import { Library } from './library/library';

// What the demos say, in the same words, of the skills, MCP servers and plugins you pick.
export class PickWords {
  // What picking them for a project does, as its form says under Skills: a new one's (isNew), or
  // that of one with sessions that may be running.
  static about(isNew: boolean) {
    if (isNew) return "What you pick is copied to the project's .floqix folder, and Claude has it in every session here.";
    return "Claude has these in every session here. One that's already running keeps what it started with.";
  }

  // How many of each kind, such as "4 skills · 2 MCP servers · 1 plugin", or '' for none.
  static counts(items: DemoCustomization[]) {
    return Library.groups(items)
      .map((group) => group.kind.count(group.items.length))
      .join(' · ');
  }

  // Their names, all of them while there are no more than shown, and otherwise the first of them
  // and how many more there are: "code-review, component-tests, and 3 more".
  static names(items: DemoCustomization[], shown = items.length) {
    const names = items.map((item) => item.name);
    return PickWords.listed(names.length > shown ? [...names.slice(0, shown - 1), `${names.length - shown + 1} more`] : names);
  }

  // words as a sentence lists them: "a", "a and b", or "a, b, and c".
  static listed(words: string[]) {
    if (words.length < 3) return words.join(' and ');
    return `${words.slice(0, -1).join(', ')}, and ${words[words.length - 1]}`;
  }

  // What the search over all of them says, such as "Search 12 skills, 3 MCP servers, and 2 plugins".
  static search(library: Library) {
    return `Search ${PickWords.listed(Library.groups(library.items).map((group) => group.kind.count(group.items.length)))}`;
  }

  // What going from the picks before to those after does, such as "Adds api-design. Removes
  // code-review and write-docs.", or '' for nothing.
  static changes(library: Library, before: ReadonlySet<string>, after: ReadonlySet<string>) {
    const added = library.items.filter((item) => after.has(item.id) && !before.has(item.id));
    const removed = library.items.filter((item) => before.has(item.id) && !after.has(item.id));
    return [added.length > 0 && `Adds ${PickWords.names(added)}.`, removed.length > 0 && `Removes ${PickWords.names(removed)}.`].filter(Boolean).join(' ');
  }
}
