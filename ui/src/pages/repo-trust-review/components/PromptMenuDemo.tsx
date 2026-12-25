import { PermissionPrompt } from '@/components/claude-input/components/text-box/components/permission-prompt/PermissionPrompt';
import { TrustDemo } from '../lib/trustDemo';
import { TrustRequests } from '../lib/trustRequests';
import { SessionLog } from './SessionLog';

// Option A: the chat's own permission card, with trusting the repository from now on in
// the menu beside Allow once.
export function PromptMenuDemo() {
  const demo = TrustDemo.useTrustDemo();

  return (
    <div className="flex flex-col gap-3">
      {demo.asking && <PermissionPrompt request={TrustRequests.WITH_TRUST} more={0} onAnswer={demo.answer} />}
      <SessionLog log={demo.log} trusted={demo.trusted} asking={demo.asking} onStartSession={demo.startSession} />
    </div>
  );
}
