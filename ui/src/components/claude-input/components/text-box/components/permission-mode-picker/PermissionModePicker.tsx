import { ChevronDown } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import type { PermissionMode } from '@/lib/bridge';
import { ACCEPT_EDITS_MODE, AcceptEditsOption } from './components/AcceptEditsOption';
import { AUTO_MODE, AutoOption } from './components/AutoOption';
import { BYPASS_PERMISSIONS_MODE, BypassPermissionsOption } from './components/BypassPermissionsOption';
import { DONT_ASK_MODE, DontAskOption } from './components/DontAskOption';
import { MANUAL_MODE, ManualOption } from './components/ManualOption';
import type { PermissionModeOption } from './lib/PermissionModeOption';

// The permission modes Claude can work in, each as the button shows it. Each
// option's file has its own; ClaudeInput.main.ts refuses any mode it doesn't also list.
const PERMISSION_MODES: PermissionModeOption[] = [AUTO_MODE, MANUAL_MODE, ACCEPT_EDITS_MODE, DONT_ASK_MODE, BYPASS_PERMISSIONS_MODE];

// The mode last picked, in any chat, remembered between runs.
const SAVED_MODE_KEY = 'permission-mode';

// The mode a new chat starts in: the one last picked, even in an earlier run. Before
// the first pick, or if the saved mode isn't one of ours, it's Claude Code's own
// default mode, Manual.
export function startingPermissionMode(): PermissionMode {
  const saved = localStorage.getItem(SAVED_MODE_KEY);
  return PERMISSION_MODES.find((option) => option.value === saved)?.value ?? MANUAL_MODE.value;
}

// The permission mode picker beside the send button: which mode Claude works in for
// the next message. Picking a mode hands it to onChange, and the text box keeps it;
// the pick is also saved, for the next chat to start in (see startingPermissionMode).
// Each mode's row in the menu is a component of its own in components/, which also
// says how this button shows that mode.
//
// The button is 28px tall with the mode's 14px icon, its name in grey 13px text and a
// 13px chevron. Hovering, or keyboard focus, shows a 4% fill that starts 4px inside the
// button and grows to its edge over 150ms; the fill goes at once when the pointer
// leaves. Pressing, or the open menu, deepens it to 7%, and hover or the open menu
// darkens the name. The chevron turns over while the menu is open. There is no
// focus ring. In a narrow row, it has less room at its sides, as the pickers beside it do
// (see PickerButton), and in one that's out of room, no chevron, and then no name, as the
// mode's icon stands for it (see RowFit) and its tooltip says it.
//
// The menu opens 6px above the button, lined up with its right edge: a white panel
// 320px wide with 10px corners, a faint edge and a soft shadow. It fades in from 98%
// size over 150ms and out over 100ms. When the window is too short for every row, it
// scrolls without a scrollbar, instead of showing Windows' classic one.
//
// The rows share one look, written out in each option's file, so a change to it goes
// in all five: the mode's 16px icon, its name in 12px text and what it does in grey
// 11px text, with a check on the mode in use. The row under the pointer or keyboard,
// and the mode in use, get a 4% tint. Bypass Permissions tints its row red as a risk.
interface PermissionModePickerProps {
  mode: PermissionMode;
  onChange: (mode: PermissionMode) => void;
}

export function PermissionModePicker({ mode, onChange }: PermissionModePickerProps) {
  const current: PermissionModeOption = PERMISSION_MODES.find((option) => option.value === mode) ?? MANUAL_MODE;
  const CurrentIcon = current.icon;

  // Radix hands back the value of the row picked, one of the modes' own.
  function handleValueChange(value: string) {
    const picked = PERMISSION_MODES.find((option) => option.value === value);
    if (!picked) return;
    localStorage.setItem(SAVED_MODE_KEY, picked.value);
    onChange(picked.value);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`Permission mode: ${current.label}`}
          title={`Permission mode for the next message: ${current.label}`}
          className="group relative isolate inline-flex h-7 min-w-0 cursor-pointer items-center gap-1 rounded-lg text-control text-muted-foreground outline-none select-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:text-foreground data-[state=open]:before:inset-0 data-[state=open]:before:bg-interactive-active data-[state=open]:before:opacity-100 motion-reduce:before:inset-0 motion-reduce:before:transition-none! @md:px-2 @max-md:px-1.5"
        >
          <CurrentIcon
            size={14}
            aria-hidden="true"
            className={current.warning ? 'shrink-0 text-warning' : 'shrink-0'}
          />
          <span className="min-w-0 truncate in-data-[without~=mode]:hidden">{current.label}</span>
          <ChevronDown size={13} aria-hidden="true" className="shrink-0 group-data-[state=open]:rotate-180 in-data-[without~=arrows]:hidden" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="top"
          align="end"
          sideOffset={6}
          collisionPadding={16}
          className="z-50 max-h-(--radix-dropdown-menu-content-available-height) w-80 max-w-[calc(100vw-2rem)] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] rounded-lg border border-border-overlay bg-popover p-1 shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <DropdownMenu.RadioGroup value={current.value} onValueChange={handleValueChange} className="flex flex-col gap-px">
            <AutoOption />
            <ManualOption />
            <AcceptEditsOption />
            <DontAskOption />
            <BypassPermissionsOption />
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
