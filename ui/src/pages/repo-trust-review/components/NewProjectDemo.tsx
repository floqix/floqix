import { useState } from 'react';
import { PermissionPrompt } from '@/components/claude-input/components/text-box/components/permission-prompt/PermissionPrompt';
import { Checkbox } from '@/components/common/Checkbox';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TrustDemo } from '../lib/trustDemo';
import { TrustRequests } from '../lib/trustRequests';
import { SessionLog } from './SessionLog';

// Option C: New project's last step trusts the repository as it adds the project, with a
// checkbox that's checked to start with. Once the project is added, its sessions ask only
// if you unchecked it, with Allow once alone, as today.
export function NewProjectDemo() {
  const demo = TrustDemo.useTrustDemo(false);
  const [added, setAdded] = useState(false);
  const [trust, setTrust] = useState(true);
  const name = TrustDemo.REPOSITORY;

  function handleTrustChange(checked: boolean | 'indeterminate') {
    setTrust(checked === true);
  }

  function handleAdd() {
    setAdded(true);
    if (trust) demo.setTrusted(true);
  }

  if (!added) {
    return (
      <div className="flex flex-col gap-3 rounded-2xl border bg-card px-4 py-3.5">
        <p className="text-label text-foreground">New project in build-box</p>
        <div className="flex flex-col gap-1">
          <p className="text-small font-medium text-muted-foreground">Folder</p>
          <p className="rounded-md border border-border-strong bg-background px-2.5 py-1.5 font-mono text-small-code text-chat-muted">/workspace/{name}</p>
        </div>
        <label className="flex cursor-pointer items-start gap-2">
          <span className="pt-0.5">
            <Checkbox checked={trust} onCheckedChange={handleTrustChange} />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-control text-foreground">Trust this repository</span>
            <span className="text-small text-muted-foreground">Its .claude settings, hooks and git config can run commands in this project's sessions, without asking.</span>
          </span>
        </label>
        <div className="flex justify-end">
          <button type="button" onClick={handleAdd} className={PageButtons.PRIMARY_SM}>
            Add project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {demo.asking && <PermissionPrompt request={TrustRequests.TODAY} more={0} onAnswer={demo.answer} />}
      <SessionLog log={demo.log} trusted={demo.trusted} asking={demo.asking} onStartSession={demo.startSession} />
    </div>
  );
}
