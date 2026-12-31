// The project's folder, the ID of the app that asks, when it gives one, and the copies to write there.
import type { CustomizationCopies } from '../../../../protocol/interfaces/CustomizationCopies.ts';
import type { FolderCopy } from '../../../../protocol/interfaces/FolderCopy.ts';
import { RequestInput } from '../requestInput.ts';
import type { RequestParams } from '../requestParams.ts';

export class CopyToFloqixFolderRequestInput extends RequestInput {
  readonly folder: string;
  readonly app?: string;
  readonly copies: CustomizationCopies;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
    this.app = given.params.textIfAny('app');
    this.copies = {
      skills: given.params.each('skills').map(CopyToFloqixFolderRequestInput.folderCopy),
      plugins: given.params.each('plugins').map(CopyToFloqixFolderRequestInput.folderCopy),
      mcpServers: given.params.each('mcpServers').map((server) => ({ name: server.text('name'), config: server.object('config') })),
    };
  }

  // The copy of a skill or a plugin that params have.
  private static folderCopy(params: RequestParams): FolderCopy {
    const files = params.each('files').map((file) => ({ path: file.text('path'), data: file.text('data'), executable: file.flag('executable') }));
    return { name: params.text('name'), files };
  }
}
