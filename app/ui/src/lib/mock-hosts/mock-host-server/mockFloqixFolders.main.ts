// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the .floqix folders of the projects on a mock host (see MockHostServer), which keeps
// in memory what the host server would keep in files (see FloqixFolder in
// app/host/src/floqix-folder/): the copies the app has sent each project, by the project's
// folder. Nobody works in a mock host's projects, so none of its copies is ever changed there.
import { FloqixFolder } from '../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { CustomizationCopies } from '../../../../../host/src/protocol/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../host/src/protocol/interfaces/FloqixFolderContents.ts';
import type { FoundCopies } from '../../../../../host/src/protocol/interfaces/FoundCopies.ts';
import type { FoundCopy } from '../../../../../host/src/protocol/interfaces/FoundCopy.ts';

export class MockFloqixFolders {
  // The copies in each project's .floqix folder, by the project's folder, and there by their IDs.
  private readonly copies = new Map<string, Map<string, FoundCopy>>();

  // What the .floqix folder of the project in folder has copies of.
  contentsOf(folder: string): FloqixFolderContents {
    const ids = [...(this.copies.get(folder)?.keys() ?? [])].sort();
    const names = (kind: string) => ids.filter((id) => id.startsWith(`${kind}/`)).map((id) => id.slice(kind.length + 1));
    return { skills: names('skills'), plugins: names('plugins'), mcpServers: names('mcpServers') };
  }

  // How each copy in that folder whose ID is in ids is now.
  copiesIn(folder: string, ids: string[]): FoundCopies {
    const kept = [...(this.copies.get(folder)?.values() ?? [])];
    return { copies: kept.filter(({ id }) => ids.includes(id)) };
  }

  // Writes copies in that folder, each in place of the one there by its name.
  write(folder: string, copies: CustomizationCopies) {
    const kept = this.copies.get(folder) ?? new Map<string, FoundCopy>();
    const writtenAt = new Date().toISOString();
    for (const [id, hash] of FloqixFolder.hashesOf(copies)) kept.set(id, { id, hash, writtenAt, edited: false });
    this.copies.set(folder, kept);
  }

  // Deletes the copies in that folder whose IDs are in ids.
  remove(folder: string, ids: string[]) {
    for (const id of ids) this.copies.get(folder)?.delete(id);
  }
}
