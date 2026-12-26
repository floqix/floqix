// Why a request to the API that claude is to send again has failed, and which retry of it this
// is.
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class ApiRetryMessageInput extends StreamMessageInput {
  // Whether the API answered the request, with error, rather than nothing having come from it.
  readonly answered: boolean;
  readonly error: string | undefined;
  // From 1, which it also is when claude doesn't say.
  readonly attempt: number;

  constructor(given: StreamMessageInput) {
    super(given.message);
    const { error_status: status, error, attempt } = given.message;
    this.answered = typeof status === 'number';
    this.error = typeof error === 'string' ? error : undefined;
    this.attempt = typeof attempt === 'number' ? attempt : 1;
  }
}
