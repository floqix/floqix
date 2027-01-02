// The project's folder, the ID of the app that asks, when it gives one, and the copies to write there.
import type { CustomizationCopies } from '../../../../protocol/interfaces/CustomizationCopies.ts';
import { RequestInput } from '../requestInput.ts';

export class CopyToFloqixFolderRequestInput extends RequestInput {
  readonly folder: string;
  readonly app?: string;
  readonly copies: CustomizationCopies;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
    this.app = given.params.textIfAny('app');
    this.copies = {
      skills: given.params.each('skills').map((skill) => skill.folderCopy()),
      plugins: given.params.each('plugins').map((plugin) => plugin.folderCopy()),
      mcpServers: given.params.each('mcpServers').map((server) => server.mcpServer()),
    };
  }
}
