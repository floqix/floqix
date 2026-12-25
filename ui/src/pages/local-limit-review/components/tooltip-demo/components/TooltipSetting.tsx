import { useId } from 'react';
import { InfoCircle } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';
import { DisabledLimit } from '../../DisabledLimit';
import { SettingName } from '../../SettingName';
import { SettingsCase } from '../../../lib/settingsCase';

// The app's setting greyed out, with a small badge after its name that says where it works. A
// tooltip says why, once you point at the badge or it has keyboard focus, in the look of the
// one on Remove for what comes with Floqix (UnavailableRemoveButton).
interface TooltipSettingProps {
  settings: SettingsCase;
}

export function TooltipSetting({ settings }: TooltipSettingProps) {
  const noteId = useId();

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <SettingName faded />
        <Tooltip.Provider delayDuration={400} disableHoverableContent>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <button
                type="button"
                id={noteId}
                className="inline-flex h-5 cursor-default items-center gap-1 rounded-full border border-border px-2 text-micro font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Containers and hosts only
                <InfoCircle size={12} aria-hidden="true" />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content side="top" sideOffset={4} className="pointer-events-none z-50 max-w-[280px] rounded-md bg-popover px-3 py-1.5 text-small text-foreground shadow-popover">
                {SettingsCase.REASON} {settings.formerLimitNote()}
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      </div>
      <DisabledLimit noteId={noteId} />
    </div>
  );
}
