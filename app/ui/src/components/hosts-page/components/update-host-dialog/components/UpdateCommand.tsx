import { useState, type ReactNode } from 'react';
import { CommandBox } from '@/components/CommandBox';
import type { Host } from '@/lib/bridge';
import { AppKey } from '@/lib/ssh-client/appKey';
import { HostLine } from '@/lib/hostLine';
import { PairingCode } from '@/lib/pairingCode';

// The command that updates a remote host (host) when you run it there, which is the one that
// added it (CommandBox), with the app's key and a new pairing code, which setup takes as it did
// then, under what to say of it (children).
interface UpdateCommandProps {
  host: Host;
  children: ReactNode;
}

export function UpdateCommand({ host, children }: UpdateCommandProps) {
  const appKey = AppKey.useAppKey();
  const [code] = useState(() => PairingCode.create());
  const target = HostLine.read(host.reach ?? '');
  const port = host.linux?.port ?? target.addresses[0]?.port ?? HostLine.DEFAULT_PORT;

  return (
    <>
      <p className="text-control text-foreground">{children}</p>
      <CommandBox kind={host.linux ? 'ssh-host' : 'container'} appKey={appKey} code={code} port={port} onCopy={noop} />
    </>
  );
}

function noop() {}
