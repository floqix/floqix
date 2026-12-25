import { useId, useState } from 'react';
import { Check, Copy } from '@mynaui/icons-react';
import { RadioGroup } from 'radix-ui';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { CopiedCheck } from '@/components/common/lib/copiedCheck';
import { ContainerCommand, type CommandSystem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/containerCommand';
import { HostKindWords } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/hostKindWords';
import { SshHostCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/sshHostCommand';
import type { AppKeyResult, HostKind } from '@/lib/bridge';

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
// (see ContainerCommand) or on an SSH host itself (see SshHostCommand), by which kind of host
// it is (kind), with its SSH server on port, and authorizes the app's key on it. It's drawn as
// a reply's code block draws code: a white box with a 1px edge and 8px corners, headed by a
// grey band with the systems the command can be for (SystemChips), or the one an SSH host
// runs, Linux, in 12px grey, and Copy. The command, in 12px mono, shows its first two lines, as
// it's there to copy rather than to read, and the chevron at its end, or a click on it, shows
// the rest. What you select in it copies as one line, as Copy does. Under the box, in 12px
// grey, is what it needs there, and how much it downloads.
//
// The command holds the app's own public key (appKey) and the one-time pairing code
// (code), so it shows once the main process has the key, which takes a moment the first
// time; when it couldn't make it, what went wrong shows instead, in 12px red. A copy goes
// to onCopy. A change of system or port makes it another command, which hasn't been copied
// yet.
interface CommandBoxProps {
  kind: HostKind;
  appKey: AppKeyResult | undefined;
  code: string;
  port: number;
  onCopy: () => void;
}

export function CommandBox({ kind, appKey, code, port, onCopy }: CommandBoxProps) {
  const commandId = useId();
  const [system, setSystem] = useState<CommandSystem>('linux');
  const [whole, setWhole] = useState(false);
  // The command as it was copied last.
  const [copied, setCopied] = useState<string | undefined>(undefined);
  const command = appKey?.key === undefined ? undefined : commandFor(appKey.key);

  function commandFor(key: string) {
    return kind === 'ssh-host' ? SshHostCommand.of(key, code, port) : ContainerCommand.of(system, key, code, port);
  }

  function handleToggle() {
    setWhole(!whole);
  }

  // A click on the command shows the rest of it, but for one that ends a selection in it.
  function handleCommandClick() {
    if (window.getSelection()?.isCollapsed ?? true) handleToggle();
  }

  function handleCopy(text: string) {
    setCopied(text);
    onCopy();
  }

  if (appKey?.error !== undefined) return <p className="text-small-relaxed text-destructive">{appKey.error}</p>;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex h-9 items-center justify-between gap-2 border-b border-border bg-block-header pr-1 pl-1.5">
          {kind === 'ssh-host' ? <span className="pl-1.5 text-small text-muted-foreground">Linux</span> : <SystemChips value={system} onChange={setSystem} />}
          <CopyCommandButton command={command} copied={command !== undefined && command === copied} onCopy={handleCopy} />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_24px] items-start gap-1 py-2 pr-1.5 pl-3">
          <code
            id={commandId}
            onClick={handleCommandClick}
            className={`min-h-[38px] cursor-pointer font-mono text-small-relaxed text-foreground select-text [overflow-wrap:anywhere] ${whole ? '' : 'line-clamp-2'}`}
          >
            {command}
          </code>
          <button
            type="button"
            aria-expanded={whole}
            aria-controls={commandId}
            aria-label={whole ? 'Show less of the command' : 'Show the whole command'}
            onClick={handleToggle}
            className="-mt-0.5 grid size-6 cursor-pointer place-items-center rounded-md outline-none transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-interactive-active motion-reduce:transition-none"
          >
            <CollapseChevron open={whole} tone="muted" />
          </button>
        </div>
      </div>
      <p className="text-small text-muted-foreground">
        {kind === 'ssh-host' && 'Run it as the user Claude is to run as.'}
        {kind === 'container' && system === 'linux' && "Installs Docker first if it isn't installed."}
        {kind === 'container' && system === 'desktop' && (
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
        The first time, it downloads {HostKindWords.of(kind).download}.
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
  // Radix hands back the value of the chip picked, which is one of the systems.
  function handleValueChange(next: string) {
    const picked = ContainerCommand.SYSTEMS.find((each) => each.value === next);
    if (picked) onChange(picked.value);
  }

  return (
    <RadioGroup.Root value={value} onValueChange={handleValueChange} orientation="horizontal" aria-label="The host's operating system" className="flex gap-0.5">
      {ContainerCommand.SYSTEMS.map((system) => (
        <RadioGroup.Item key={system.value} value={system.value} className={CHIP}>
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
  command: string | undefined;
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
