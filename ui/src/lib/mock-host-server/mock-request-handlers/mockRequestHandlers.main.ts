// The requests that the host server of a mock host answers, each with a handler in a folder of
// its own. It refuses any other, such as one to run a claude that isn't asked about its
// sign-in.
import type { ProcessEvent } from '../../../../../host/src/protocol.ts';
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import type { MockRequest } from '../interfaces/MockRequest.main.ts';
import { MockClaudeAuth } from '../mockClaudeAuth.main.ts';
import type { MockClaudeInstaller } from '../mockClaudeInstaller.main.ts';
import { MockSyncedSkills } from '../mockSyncedSkills.main.ts';
import { CheckFolderMockRequestHandler } from './check-folder/checkFolderMockRequestHandler.main.ts';
import { HelloMockRequestHandler } from './hello/helloMockRequestHandler.main.ts';
import { InstallMockRequestHandler } from './install/installMockRequestHandler.main.ts';
import { KillMockRequestHandler } from './kill/killMockRequestHandler.main.ts';
import { ListMockRequestHandler } from './list/listMockRequestHandler.main.ts';
import type { MockRequestHandler } from './mockRequestHandler.main.ts';
import { MockRequestInput } from './mockRequestInput.main.ts';
import { MockRequestOutput } from './mockRequestOutput.main.ts';
import { NothingToDoMockRequestHandler } from './nothing-to-do/nothingToDoMockRequestHandler.main.ts';
import { PreviewPageMockRequestHandler } from './preview-page/previewPageMockRequestHandler.main.ts';
import { RemoveSyncedSkillMockRequestHandler } from './remove-synced-skill/removeSyncedSkillMockRequestHandler.main.ts';
import { StartMockRequestHandler } from './start/startMockRequestHandler.main.ts';
import { SyncSkillMockRequestHandler } from './sync-skill/syncSkillMockRequestHandler.main.ts';
import { SyncedSkillsMockRequestHandler } from './synced-skills/syncedSkillsMockRequestHandler.main.ts';
import { UnknownMethodMockRequestHandler } from './unknown-method/unknownMethodMockRequestHandler.main.ts';
import { VisitMockRequestHandler } from './visit/visitMockRequestHandler.main.ts';
import { WriteMockRequestHandler } from './write/writeMockRequestHandler.main.ts';

export class MockRequestHandlers {
  // The claudes running, by the names the app gave them.
  private readonly claudes: Map<string, MockClaudeAuth>;
  private readonly handlers: MockRequestHandler[];

  // For the host server on host, where claudes and installers run. tell sends the app what
  // one of them did.
  constructor(host: MockHost, claudes: Map<string, MockClaudeAuth>, installers: Map<string, MockClaudeInstaller>, tell: (event: ProcessEvent) => void) {
    this.claudes = claudes;
    host.skills ??= new MockSyncedSkills();
    this.handlers = [
      new HelloMockRequestHandler(host),
      new ListMockRequestHandler(),
      new InstallMockRequestHandler(host, installers, tell),
      new StartMockRequestHandler(host, claudes, tell),
      new VisitMockRequestHandler(),
      new WriteMockRequestHandler(),
      new KillMockRequestHandler(installers),
      new UnknownMethodMockRequestHandler(host),
      new PreviewPageMockRequestHandler(host),
      new CheckFolderMockRequestHandler(host),
      new NothingToDoMockRequestHandler(host),
      new SyncedSkillsMockRequestHandler(host, host.skills),
      new SyncSkillMockRequestHandler(host, host.skills),
      new RemoveSyncedSkillMockRequestHandler(host, host.skills),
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
