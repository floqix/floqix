// The requests that the host server of a mock host answers, each with a handler in a folder of
// its own. It refuses any other, such as one to run a chat's claude.
import type { ProcessEvent } from '../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import type { MockHost } from '../interfaces/MockHost.main.ts';
import type { MockRequest } from '../interfaces/MockRequest.main.ts';
import type { MockClaudeInstaller } from '../mockClaudeInstaller.main.ts';
import { MockFloqixFolders } from '../mockFloqixFolders.main.ts';
import type { MockHostClaude } from '../mock-host-claude/mockHostClaude.main.ts';
import { BusEventsMockRequestHandler } from './bus-events/busEventsMockRequestHandler.main.ts';
import { CheckFolderMockRequestHandler } from './check-folder/checkFolderMockRequestHandler.main.ts';
import { CopyToFloqixFolderMockRequestHandler } from './copy-to-floqix-folder/copyToFloqixFolderMockRequestHandler.main.ts';
import { EndMockRequestHandler } from './end/endMockRequestHandler.main.ts';
import { FloqixFolderMockRequestHandler } from './floqix-folder/floqixFolderMockRequestHandler.main.ts';
import { FloqixFolderCopiesMockRequestHandler } from './floqix-folder-copies/floqixFolderCopiesMockRequestHandler.main.ts';
import { HealthMockRequestHandler } from './health/healthMockRequestHandler.main.ts';
import { HelloMockRequestHandler } from './hello/helloMockRequestHandler.main.ts';
import { InstallMockRequestHandler } from './install/installMockRequestHandler.main.ts';
import { KillMockRequestHandler } from './kill/killMockRequestHandler.main.ts';
import { ListMockRequestHandler } from './list/listMockRequestHandler.main.ts';
import type { MockRequestHandler } from './mockRequestHandler.main.ts';
import { MockRequestInput } from './mockRequestInput.main.ts';
import { MockRequestOutput } from './mockRequestOutput.main.ts';
import { MissingCopiesMockRequestHandler } from './missing-copies/missingCopiesMockRequestHandler.main.ts';
import { NothingToDoMockRequestHandler } from './nothing-to-do/nothingToDoMockRequestHandler.main.ts';
import { PreviewPageMockRequestHandler } from './preview-page/previewPageMockRequestHandler.main.ts';
import { ReadTextFileMockRequestHandler } from './read-text-file/readTextFileMockRequestHandler.main.ts';
import { RemoveFromFloqixFolderMockRequestHandler } from './remove-from-floqix-folder/removeFromFloqixFolderMockRequestHandler.main.ts';
import { StartMockRequestHandler } from './start/startMockRequestHandler.main.ts';
import { UnknownMethodMockRequestHandler } from './unknown-method/unknownMethodMockRequestHandler.main.ts';
import { UpdateMockRequestHandler } from './update/updateMockRequestHandler.main.ts';
import { VisitMockRequestHandler } from './visit/visitMockRequestHandler.main.ts';
import { WriteMockRequestHandler } from './write/writeMockRequestHandler.main.ts';

export class MockRequestHandlers {
  // The claudes running, by the names the app gave them.
  private readonly claudes: Map<string, MockHostClaude>;
  private readonly handlers: MockRequestHandler[];

  // For the host server on host, where claudes and installers run. tell sends the app what
  // one of them did.
  constructor(host: MockHost, claudes: Map<string, MockHostClaude>, installers: Map<string, MockClaudeInstaller>, tell: (event: ProcessEvent) => void) {
    this.claudes = claudes;
    const floqixFolders = (host.floqixFolders ??= new MockFloqixFolders());
    this.handlers = [
      new HelloMockRequestHandler(host),
      new ListMockRequestHandler(),
      new InstallMockRequestHandler(host, installers, tell),
      new StartMockRequestHandler(host, claudes, tell),
      new VisitMockRequestHandler(),
      new WriteMockRequestHandler(),
      new EndMockRequestHandler(),
      new KillMockRequestHandler(installers),
      new UnknownMethodMockRequestHandler(host),
      new PreviewPageMockRequestHandler(host),
      new CheckFolderMockRequestHandler(host),
      new NothingToDoMockRequestHandler(host),
      new MissingCopiesMockRequestHandler(host),
      new FloqixFolderMockRequestHandler(host, floqixFolders),
      new CopyToFloqixFolderMockRequestHandler(host, floqixFolders),
      new FloqixFolderCopiesMockRequestHandler(host, floqixFolders),
      new RemoveFromFloqixFolderMockRequestHandler(host, floqixFolders),
      new HealthMockRequestHandler(host),
      new ReadTextFileMockRequestHandler(host),
      new BusEventsMockRequestHandler(host),
      new UpdateMockRequestHandler(host),
    ];
  }

  handle({ method, params }: MockRequest): MockRequestOutput {
    const given = new MockRequestInput(method, params, this.claudes.get(params.process ?? ''));
    for (const handler of this.handlers) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    return new MockRequestOutput({ error: { message: 'A mock container (--mock-hosts) runs nothing: start the app with --mock-claude to send messages there.' } });
  }
}
