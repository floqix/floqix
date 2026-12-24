import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { CopyCommandButton } from '@/pages/container-setup-review/components/CopyCommandButton';
import { DemoCommand, type CommandSystem } from '@/pages/container-setup-review/lib/demoCommand';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { SystemTabs } from './components/SystemTabs';

// The command that starts the container on another computer, publishing it on the port
// given, drawn as Add a container draws its snippet: a white box with a 1px edge and 8px
// corners, headed by a grey band with the systems it can be for (SystemTabs) and Copy,
// unless the popup has a button for that at its foot (copiedBelow). The command, in 12px
// mono, shows its first two lines, as it's there to copy rather than to read, and a click
// on it shows the rest. Under it, in 12px grey, what that system needs first.
//
// The demo's command can't be selected, as it isn't one to run (see DemoCommand).
interface CommandBoxProps {
  setup: PretendSetup;
  copiedBelow?: boolean;
}

export function CommandBox({ setup, copiedBelow = false }: CommandBoxProps) {
  const [system, setSystem] = useState<CommandSystem>('linux');
  const [whole, setWhole] = useState(false);
  const note = DemoCommand.SYSTEMS.find((each) => each.value === system)?.note;

  function handleToggle() {
    setWhole(!whole);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex h-9 items-center justify-between gap-2 border-b border-border bg-block-header pr-1 pl-1.5">
          <SystemTabs value={system} onChange={setSystem} />
          {!copiedBelow && <CopyCommandButton setup={setup} />}
        </div>
        <button
          type="button"
          aria-expanded={whole}
          aria-label={whole ? 'Show less of the command' : 'Show the whole command'}
          onClick={handleToggle}
          className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_14px] items-start gap-2 px-3 py-2 text-left outline-none focus-visible:bg-interactive-hover"
        >
          <code className={`font-mono text-small-relaxed text-foreground select-none [overflow-wrap:anywhere] ${whole ? '' : 'line-clamp-2'}`}>{DemoCommand.of(system, setup.state().port)}</code>
          <span className="mt-[3px]">
            <CollapseChevron open={whole} tone="muted" />
          </span>
        </button>
      </div>
      <p className="text-small text-muted-foreground">{note}</p>
    </div>
  );
}
