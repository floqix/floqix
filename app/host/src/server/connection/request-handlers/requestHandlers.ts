// Carries out the requests of one connection (see Requests), each with a handler of its own, in
// a folder with its input and output. It answers each with what the request asked for, or
// throws a Refusal, saying why, for Connection to send.
import type { BusEventStore } from '../../../busEventStore.ts';
import type { HostServerUpdate } from '../../../host-server-update/hostServerUpdate.ts';
import type { HostHealth } from '../../../hostHealth.ts';
import type { Listener } from '../../../interfaces/Listener.ts';
import type { Pairing } from '../../../pairing.ts';
import type { Processes } from '../../../processes/processes.ts';
import type { HostKind } from '../../../protocol.ts';
import { Refusal } from '../../../refusal.ts';
import { AttachRequestHandler } from './attach/attachRequestHandler.ts';
import { BusEventsRequestHandler } from './bus-events/busEventsRequestHandler.ts';
import { CheckFolderRequestHandler } from './check-folder/checkFolderRequestHandler.ts';
import { DetachRequestHandler } from './detach/detachRequestHandler.ts';
import { EndRequestHandler } from './end/endRequestHandler.ts';
import { ForgetRequestHandler } from './forget/forgetRequestHandler.ts';
import { Handshake } from './handshake.ts';
import { HealthRequestHandler } from './health/healthRequestHandler.ts';
import { HelloRequestHandler } from './hello/helloRequestHandler.ts';
import { InstallRequestHandler } from './install/installRequestHandler.ts';
import { KillRequestHandler } from './kill/killRequestHandler.ts';
import { ListRequestHandler } from './list/listRequestHandler.ts';
import { MakeWorktreeRequestHandler } from './make-worktree/makeWorktreeRequestHandler.ts';
import { OpenLinkRequestHandler } from './open-link/openLinkRequestHandler.ts';
import { PairRequestHandler } from './pair/pairRequestHandler.ts';
import { PreviewPageRequestHandler } from './preview-page/previewPageRequestHandler.ts';
import { ProjectSkillsRequestHandler } from './project-skills/projectSkillsRequestHandler.ts';
import { ReadTextFileRequestHandler } from './read-text-file/readTextFileRequestHandler.ts';
import { RemoveWorktreeRequestHandler } from './remove-worktree/removeWorktreeRequestHandler.ts';
import type { RequestHandler } from './requestHandler.ts';
import { RequestInput } from './requestInput.ts';
import type { RequestOutput } from './requestOutput.ts';
import { RequestParams } from './requestParams.ts';
import { StartRequestHandler } from './start/startRequestHandler.ts';
import { UpdateRequestHandler } from './update/updateRequestHandler.ts';
import { VisitRequestHandler } from './visit/visitRequestHandler.ts';
import { WriteRequestHandler } from './write/writeRequestHandler.ts';

export class RequestHandlers {
  private readonly handshake: Handshake;
  private readonly local: boolean;
  private readonly handlers: RequestHandler[];

  // For the connection listener, which gets the events of the processes it follows, with
  // the pairing codes to prove (pairing), where there are any, on a server that
  // runs on kind, at version, and checks its host's health (health), updates itself (update)
  // and stores the events that its event bus receives (busEvents), if it does.
  constructor(
    processes: Processes,
    listener: Listener,
    log: (message: string) => void,
    pairing: Pairing | undefined,
    kind: HostKind,
    version: string,
    health?: HostHealth,
    update?: HostServerUpdate,
    busEvents?: BusEventStore,
  ) {
    this.handshake = new Handshake(kind, version, update !== undefined);
    this.local = kind === 'local-machine';
    this.handlers = [
      new HelloRequestHandler(this.handshake),
      new StartRequestHandler(processes, listener),
      new InstallRequestHandler(processes, listener),
      new AttachRequestHandler(processes, listener),
      new DetachRequestHandler(processes, listener),
      new WriteRequestHandler(processes),
      new EndRequestHandler(processes),
      new KillRequestHandler(processes),
      new OpenLinkRequestHandler(processes),
      new VisitRequestHandler(processes),
      new PreviewPageRequestHandler(),
      new CheckFolderRequestHandler(),
      new ReadTextFileRequestHandler(),
      new MakeWorktreeRequestHandler(),
      new RemoveWorktreeRequestHandler(),
      new ProjectSkillsRequestHandler(),
      new HealthRequestHandler(health, listener),
      new BusEventsRequestHandler(busEvents),
      new UpdateRequestHandler(update),
      new ListRequestHandler(processes),
      new ForgetRequestHandler(processes),
      new PairRequestHandler(pairing, log),
    ];
  }

  // Has the handler that the request matches carry it out: method, with the params that came
  // with it (params).
  handle(method: string, params: Record<string, unknown>): RequestOutput {
    const given = new RequestInput(method, new RequestParams(params, this.local));
    for (const handler of this.handlers) {
      if (!handler.isMatch(given)) continue;
      if (handler.needsHello) this.handshake.require();
      return handler.handle(given);
    }
    this.handshake.require();
    throw new Refusal(`The host server has no method called ${method}.`);
  }
}
