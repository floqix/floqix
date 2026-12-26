import type { ReactNode, Ref } from 'react';
import { ChevronDown, Login, Power, Refresh } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuFocus } from '@/components/common/lib/menuFocus';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { DemoHost } from '../../../../../lib/demo-host/demoHost';
import { DemoWords } from '../../../../../lib/demoWords';

const ICON = { size: 15, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.35 };

// The arrow at the end of the split button, and the menu it opens: every repair there is for a
// host, the gentlest first, each with what it does or stops under it. One that can't be done
// while the app can't connect is light grey. Restart goes to onRestart, as it may have to ask.
interface RepairMenuProps {
  ref: Ref<HTMLButtonElement>;
  host: DemoHost;
  onRestart: () => void;
}

export function RepairMenu({ ref, host, onRestart }: RepairMenuProps) {
  const { name, runner } = host.words;
  const offline = host.isOffline();
  const working = host.sessions().working().length;
  const restartNote = !host.canRestart() ? 'Needs the connection' : working > 0 && !offline ? `Stops Claude in ${DemoWords.sessions(working)}` : 'Keeps everything in it';

  function handleReconnect() {
    host.reconnect();
  }

  function handleSignIn() {
    host.signIn();
  }

  function handleRestart() {
    onRestart();
  }

  // The dialog that a restart may open has taken the focus by the time the menu has gone.
  function handleCloseAutoFocus(event: Event) {
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          ref={ref}
          type="button"
          aria-label={`More repairs for ${name}`}
          className="flex h-6 w-5 shrink-0 cursor-pointer items-center justify-center rounded-r-md text-muted-foreground outline-none hover:bg-interactive-active hover:text-foreground focus-visible:bg-interactive-active data-[state=open]:bg-interactive-active data-[state=open]:text-foreground"
        >
          <ChevronDown size={12} aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={8}
          onCloseAutoFocus={handleCloseAutoFocus}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          <RepairRow icon={<Refresh {...ICON} aria-hidden="true" />} name="Reconnect" note="Stops nothing" onSelect={handleReconnect} />
          <RepairRow icon={<Login {...ICON} aria-hidden="true" />} name="Sign in again" note={offline ? 'Needs the connection' : 'In your browser'} disabled={offline} onSelect={handleSignIn} />
          <RepairRow icon={<Power {...ICON} aria-hidden="true" />} name={`Restart ${runner}`} note={restartNote} disabled={!host.canRestart()} onSelect={handleRestart} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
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
