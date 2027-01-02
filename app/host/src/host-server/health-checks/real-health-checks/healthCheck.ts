// One of the health checks (see RealHealthChecks): it tries something that a session needs, and
// says what it found.
import type { HealthCheckResult } from '../../../protocol/interfaces/HealthCheckResult.ts';

export abstract class HealthCheck {
  // Tries what it checks, and resolves with what it found: a result for each thing it got to. It
  // never rejects: whatever goes wrong is a problem that it found.
  abstract run(): Promise<HealthCheckResult[]>;

  // What error says went wrong, in words, which for a program that couldn't start name it.
  static whyOf(error: unknown) {
    if (!(error instanceof Error)) return String(error);
    // Node's own errors have these beside the message, and any other has none of them.
    const { code, path, syscall }: NodeJS.ErrnoException = error;
    return syscall?.startsWith('spawn') ? `couldn't start ${path}: ${code}` : error.message;
  }

  // The same as briefly as can be, for words of ours to go before it: Node's code for it, such
  // as EACCES, where it has one.
  static codeOf(error: unknown) {
    const { code }: Partial<NodeJS.ErrnoException> = error instanceof Error ? error : {};
    return code ?? HealthCheck.whyOf(error);
  }
}
