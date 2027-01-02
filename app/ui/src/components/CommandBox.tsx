import { useState } from 'react';
import { Check, Copy } from '@mynaui/icons-react';
import { RadioGroup } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { CopiedCheck } from '@/components/common/lib/copiedCheck';
import type { CommandSystem } from '@/lib/command-system/commandSystem';
import { CommandSystems } from '@/lib/command-system/commandSystems';
import { HostKinds } from '@/lib/host-kind/hostKinds';
import type { AppKeyResult } from '@/lib/bridge';

// Where to get Docker Desktop, for a Mac or a PC that doesn't have it.
const DOCKER_DESKTOP = 'https://www.docker.com/products/docker-desktop/';

// A system, as a chip like those of the questions Claude asks (see QuestionCard): 24px
// tall, 12px medium text, grey and darkening as you point at it, until it's the one
// picked, which is white, with a 1px shadow under it and near-black text. Changes ease
// over 150ms. Keyboard focus shows the app's grey outline 2px out. Kept whole for Tailwind
// to find.
const CHIP =
  'h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// The command to run on a remote host, which starts the app's host server there, in a container
// or on an SSH host itself, by which kind of host it is (kind, 'container' or 'ssh-host', see
// HostKind), with its SSH server on port, and authorizes the app's key on it, and mounts the
// host's folder in a container, if there's one (mount, see ContainerCommand). It's drawn as a
// reply's code block draws code: a white box with a 1px edge and 8px corners, headed by a grey
// band with the systems the command can be for (SystemChips), or the one an SSH host runs,
// Linux, in 12px grey, and Copy. The command, in 12px mono, shows whole, never folded, as the
// user asked, so you can see all you're about to run. What you select in it copies as one
// line, as Copy does. Under the box, in 12px grey, is what it needs there, how much it
// downloads, and with a folder, what that does to a container that's there already.
//
// The command holds the app's own public key (appKey) and the one-time pairing code
// (code), so it shows once the main process has the key, which takes a moment the first
// time; when it couldn't make it, what went wrong shows instead, in 12px red. A copy goes
// to onCopy. A change of system or port makes it another command, which hasn't been copied
// yet.
interface CommandBoxProps {
  kind: string;
  appKey?: AppKeyResult;
  code: string;
  port: number;
  mount?: string;
  onCopy: () => void;
}

export function CommandBox({ kind, appKey, code, port, mount, onCopy }: CommandBoxProps) {
  const hostKind = HostKinds.of(kind);
  const [system, setSystem] = useState<CommandSystem>(CommandSystems.LINUX);
  // The command as it was copied last.
  const [copied, setCopied] = useState<string>();
  const command = appKey?.key === undefined ? undefined : hostKind.command(appKey.key, code, port, system, mount);

  function handleCopy(text: string) {
    setCopied(text);
    onCopy();
  }

  if (appKey?.error !== undefined) return <p className="text-small-relaxed text-destructive">{appKey.error}</p>;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex h-9 items-center justify-between gap-2 border-b border-border bg-block-header pr-1 pl-1.5">
          {hostKind.systems.length === 1 ? (
            <span className="pl-1.5 text-small text-muted-foreground">{system.label}</span>
          ) : (
            <SystemChips value={system} onChange={setSystem} />
          )}
          <CopyCommandButton command={command} copied={command !== undefined && command === copied} onCopy={handleCopy} />
        </div>
        <div className="px-3 py-2">
          <code className="block min-h-[38px] font-mono text-small-relaxed text-foreground select-text [overflow-wrap:anywhere]">{command}</code>
        </div>
      </div>
      <p className="text-small text-muted-foreground">
        {hostKind === HostKinds.SSH_HOST && 'Run it as the user Claude is to run as.'}
        {hostKind === HostKinds.CONTAINER && system === CommandSystems.LINUX && "Installs Docker first if it isn't installed."}
        {hostKind === HostKinds.CONTAINER && system === CommandSystems.DESKTOP && (
          <>
            Needs{' '}
            <a
              href={DOCKER_DESKTOP}
              className="rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Docker Desktop
            </a>{' '}
            running there.
          </>
        )}{' '}
        The first time, it downloads {hostKind.download}.
        {mount && " If the container is already there without the folder, it's recreated, which stops the sessions running there."}
        {mount === '' && ' The container is recreated without the folder, which stops the sessions running there.'}
      </p>
    </div>
  );
}

// Which system the command is for (value), at the head of its box: Linux, or macOS or
// Windows, which take one command between them. One is picked from the start, so the
// command shows without asking first. The one you pick goes to onChange. The arrow keys
// move between them, as in any group of radio buttons.
interface SystemChipsProps {
  value: CommandSystem;
  onChange: (system: CommandSystem) => void;
}

function SystemChips({ value, onChange }: SystemChipsProps) {
  // Radix hands back the value of the chip picked, which is one of the systems' text.
  function handleValueChange(next: string) {
    onChange(CommandSystems.of(next));
  }

  return (
    <RadioGroup.Root value={value.text} onValueChange={handleValueChange} orientation="horizontal" aria-label="The host's operating system" className="flex gap-0.5">
      {CommandSystems.ALL.map((system) => (
        <RadioGroup.Item key={system.text} value={system.text} className={CHIP}>
          {system.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}

// Copies the command (command), through the native clipboard, as CopyButton does:
// near-black until you've copied it, as it's the next thing to do, and grey after
// (copied), when it's the app that waits. A copy that worked goes to onCopy, and the
// button says Copied, after a check, for a moment. While there's no command yet, it's
// disabled.
interface CopyCommandButtonProps {
  command?: string;
  copied: boolean;
  onCopy: (command: string) => void;
}

function CopyCommandButton({ command, copied, onCopy }: CopyCommandButtonProps) {
  const check = CopiedCheck.useCopiedCheck();
  const justCopied = check.shown();

  function handleClick() {
    if (command === undefined) return;
    window.clipboard.writeText(command).then(
      () => {
        check.show();
        onCopy(command);
      },
      () => {},
    );
  }

  return (
    <button type="button" disabled={command === undefined} onClick={handleClick} className={copied ? DIALOG_BUTTONS_SMALL.secondary : DIALOG_BUTTONS_SMALL.primary}>
      {justCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {/* Both words keep their room, so the button doesn't change width as they swap. */}
      <span className="grid">
        <span className={`col-start-1 row-start-1 ${justCopied ? 'invisible' : ''}`}>Copy</span>
        <span className={`col-start-1 row-start-1 ${justCopied ? '' : 'invisible'}`}>Copied</span>
      </span>
    </button>
  );
}
