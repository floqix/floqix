// A request the app sends a mock host server (see MockHostServer), with what the requests
// it answers take, as Requests in host/src/interfaces/ has them.
import type { SkillFile } from '../../../../../host/src/interfaces/SkillFile.ts';

export interface MockRequest {
  id: string;
  method: string;
  params: { process?: string; args?: string[]; links?: boolean; data?: string; url?: string; file?: string; folder?: string; name?: string; files?: SkillFile[] };
}
