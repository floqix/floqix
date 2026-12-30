// Which of the skills, MCP servers and plugins that you've added are on in a project, as the
// switches on the project's page have them (see ProjectPage): Floqix keeps a copy of each in the
// project's .floqix folder (see FloqixFolders), and Claude has it in the sessions there.
//
// A project keeps only the IDs of those that are off (customizationsOff in Project; see
// CustomizationIds). So they're all on in a new project, and in one from before it had switches, and
// what you add later is on in every project until you turn it off there. The page and the main
// process both go by this, so Node runs it too.
export class ProjectSwitches {
  private readonly off: Set<string>;

  // The switches of a project with these customizationsOff, or with all of them on.
  constructor(customizationsOff: string[] = []) {
    this.off = new Set(customizationsOff);
  }

  // The switches of what several projects share, given those of each: something is off there only
  // once it's off in all of them.
  static shared([first, ...others]: ProjectSwitches[]) {
    return new ProjectSwitches(first?.customizationsOff().filter((id) => others.every((each) => !each.isOn(id))));
  }

  // Whether what has the ID id is on.
  isOn(id: string) {
    return !this.off.has(id);
  }

  // These switches, with the one of what has the ID id turned on or off.
  turned(id: string, on: boolean) {
    const others = this.customizationsOff().filter((each) => each !== id);
    return new ProjectSwitches(on ? others : [...others, id]);
  }

  // The IDs of what's off, for a project to keep.
  customizationsOff() {
    return [...this.off];
  }

  // Whether the same are off in other.
  isSameAs(other: ProjectSwitches) {
    return this.off.size === other.off.size && this.customizationsOff().every((id) => !other.isOn(id));
  }
}
