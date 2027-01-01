import { useEffect, useState } from 'react';
import { Check, Copy } from '@mynaui/icons-react';
import { RadioGroup } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { CopiedCheck } from '@/components/common/lib/copiedCheck';
import type { CommandSystem } from '@/lib/command-system/commandSystem';
import { CommandSystems } from '@/lib/command-system/commandSystems';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import { DemoContainerCommand } from '../lib/demoContainerCommand';

// A system, as a chip, drawn as CommandBox draws it. Kept whole for Tailwind to find.
const CHIP =
  'h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// The command that sets a demo's container up on its remote host, drawn as the app's is (see
// CommandBox), with an option of Docker's for each folder you've chosen. While one of them isn't
// done, it waits, as a command without that folder would set the container up without it. Copy only
// says that it copied, as the command is made up (see DemoContainerCommand). Under it, what it needs
// there. While it shows, the demo's terminal can run it.
interface CommandBlockProps {
  container: DemoContainer;
}

export function CommandBlock({ container }: CommandBlockProps) {
  const [system, setSystem] = useState<CommandSystem>(CommandSystems.LINUX);
  const isReady = container.folders.areFinished();
  const mounts = container.folders.mounts();

  useEffect(() => {
    container.showCommand(true);
    return () => container.showCommand(false);
  }, [container]);

  function handleSystemChange(text: string) {
    setSystem(CommandSystems.of(text));
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex h-9 items-center justify-between gap-2 border-b border-border bg-block-header pr-1 pl-1.5">
          <RadioGroup.Root value={system.text} onValueChange={handleSystemChange} orientation="horizontal" aria-label="The host's operating system" className="flex gap-0.5">
            {CommandSystems.ALL.map((each) => (
              <RadioGroup.Item key={each.text} value={each.text} className={CHIP}>
                {each.label}
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
          <CopyButton disabled={!isReady} />
        </div>
        <div className="px-3 py-2">
          {isReady ? (
            <code className="block min-h-[38px] font-mono text-small-relaxed text-foreground select-text [overflow-wrap:anywhere]">{DemoContainerCommand.of(system, mounts)}</code>
          ) : (
            <p className="min-h-[38px] text-small-relaxed text-muted-foreground">The command shows here once you&apos;ve finished adding the folder.</p>
          )}
        </div>
      </div>
      <p className="text-small text-pretty text-muted-foreground">
        {system === CommandSystems.LINUX ? "Installs Docker first if it isn't installed. " : 'Needs Docker Desktop running there. '}
        The first time, it downloads about 130 MB.
        {mounts.all().length > 0 && system === CommandSystems.LINUX && " If a folder isn't there, it says so and changes nothing."}
      </p>
    </div>
  );
}

// Copy, which says Copied for a moment.
interface CopyButtonProps {
  disabled: boolean;
}

function CopyButton({ disabled }: CopyButtonProps) {
  const check = CopiedCheck.useCopiedCheck();
  const copied = check.shown();

  function handleClick() {
    check.show();
  }

  return (
    <button type="button" disabled={disabled} onClick={handleClick} className={DIALOG_BUTTONS_SMALL.primary}>
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span className="grid">
        <span className={`col-start-1 row-start-1 ${copied ? 'invisible' : ''}`}>Copy</span>
        <span className={`col-start-1 row-start-1 ${copied ? '' : 'invisible'}`}>Copied</span>
      </span>
    </button>
  );
}
