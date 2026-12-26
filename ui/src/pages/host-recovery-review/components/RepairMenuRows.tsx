import type { ReactNode } from 'react';
import { Download, Login, Play, Power, Refresh } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { DemoHost } from '../lib/demoHost';
import { DemoWords } from '../lib/demoWords';
import type { Repair } from '../lib/repairOutcome';

const ICON = { size: 15, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.35 };

// The repairs of the Repair menu, which the host's ⋮ has too: each with what it does, or stops,
// in a note under it, the gentlest first. One that needs the connection is light grey while the
// host is offline.
interface RepairMenuRowsProps {
  host: DemoHost;
  onRepair: (repair: Repair) => void;
}

export function RepairMenuRows({ host, onRepair }: RepairMenuRowsProps) {
  const { runner, startCommand } = host.words;
  const offline = host.isOffline();
  const working = host.sessions().working().length;
  const stopped = host.sessions().stopped().length;
  const byHand = offline && startCommand !== undefined;
  const restartNote = byHand ? 'Shows the command' : working > 0 && !offline ? `Stops Claude in ${DemoWords.sessions(working)}` : 'Keeps everything in it';

  return (
    <>
      <RepairRow icon={<Refresh {...ICON} aria-hidden="true" />} name="Reconnect" note="Stops nothing" onSelect={() => onRepair('reconnect')} />
      <RepairRow icon={<Login {...ICON} aria-hidden="true" />} name="Sign in again" note={offline ? 'Needs the connection' : 'In your browser'} disabled={offline} onSelect={() => onRepair('sign-in')} />
      <RepairRow icon={<Power {...ICON} aria-hidden="true" />} name={`Restart ${runner}`} note={restartNote} onSelect={() => onRepair('restart')} />
      <RepairRow
        icon={<Download {...ICON} aria-hidden="true" />}
        name="Reinstall Claude Code"
        note={offline ? 'Needs the connection' : 'Keeps its sign-in'}
        disabled={offline}
        onSelect={() => onRepair('reinstall')}
      />
      {stopped > 0 && !offline && (
        <>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <RepairRow icon={<Play {...ICON} aria-hidden="true" />} name={`Continue ${DemoWords.sessions(stopped)}`} note="Those that stopped" onSelect={() => onRepair('continue')} />
        </>
      )}
    </>
  );
}

// A repair: its icon, its name and its note.
interface RepairRowProps {
  icon: ReactNode;
  name: string;
  note: string;
  disabled?: boolean;
  onSelect: () => void;
}

function RepairRow({ icon, name, note, disabled = false, onSelect }: RepairRowProps) {
  function handleSelect() {
    onSelect();
  }

  return (
    <DropdownMenu.Item disabled={disabled} onSelect={handleSelect} className={`${MenuStyles.ROW_WITH_NOTE} ${disabled ? MenuStyles.ROW_UNAVAILABLE : MenuStyles.ROW_GREY}`}>
      <span className="flex h-5 items-center">{icon}</span>
      <span className="flex min-w-0 flex-col">
        <span>{name}</span>
        <span className="text-caption">{note}</span>
      </span>
    </DropdownMenu.Item>
  );
}
