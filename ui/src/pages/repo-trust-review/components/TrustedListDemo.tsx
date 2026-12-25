import { PermissionPrompt } from '@/components/claude-input/components/text-box/components/permission-prompt/PermissionPrompt';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanelSection } from '@/components/common/SidePanel';
import { TrustDemo } from '../lib/trustDemo';
import { TrustRequests } from '../lib/trustRequests';
import { SessionLog } from './SessionLog';

// Option D: a section of the container's panel on the Hosts page that lists its projects'
// repositories, each with Trust, or Stop trusting once it's trusted. The chat's card stays
// as it is today, with Allow once alone. Whichever option you pick for trusting a
// repository, this is where you'd take it back.
export function TrustedListDemo() {
  const demo = TrustDemo.useTrustDemo();
  const name = TrustDemo.REPOSITORY;

  function handleToggle() {
    demo.setTrusted(!demo.trusted);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border bg-card px-4 py-3.5">
        <SidePanelSection title="Trusted repositories">
          <ul className="flex flex-col gap-1">
            <li className="flex min-w-0 items-center gap-2">
              <span title={`/workspace/${name}`} className="min-w-0 truncate text-control text-foreground">
                {name}
              </span>
              <span className="shrink-0 text-small text-muted-foreground">{demo.trusted ? 'Trusted' : 'Not trusted'}</span>
              <span className="ml-auto shrink-0">
                <button type="button" onClick={handleToggle} className={PageButtons.SECONDARY_SM}>
                  {demo.trusted ? 'Stop trusting' : 'Trust'}
                </button>
              </span>
            </li>
          </ul>
          <p className="text-small text-muted-foreground">A trusted repository's .claude settings, hooks and git config can run commands in sessions here, without asking.</p>
        </SidePanelSection>
      </div>
      {demo.asking && <PermissionPrompt request={TrustRequests.TODAY} more={0} onAnswer={demo.answer} />}
      <SessionLog log={demo.log} trusted={demo.trusted} asking={demo.asking} onStartSession={demo.startSession} />
    </div>
  );
}
