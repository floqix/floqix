import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';

// A skill that a scene has in its folders: its name and what it's for. What it tells Claude can change
// from one time it's written to the next.
export class StagedSkill {
  readonly name: string;
  private readonly description: string;

  constructor(name: string, description: string) {
    this.name = name;
    this.description = description;
  }

  // Writes it with its instructions, in a folder of its own in the one of folders that parent says.
  write(folders: AppFolders, parent: string[], instructions: string) {
    folders.write([...parent, this.name, 'SKILL.md'], `---\nname: ${this.name}\ndescription: ${this.description}\n---\n\n${instructions}\n`);
  }
}
