// The host is the right one: how to reach it, and the user there. It was found when the app
// trusted its host key already.
import { SetupStepOutput } from '../setupStepOutput.main.ts';

export class VerifyStepOutput extends SetupStepOutput {
  constructor(wasTrusted: boolean, reach: string, user: string) {
    super(wasTrusted ? 'found' : 'done', { reach, user });
  }
}
