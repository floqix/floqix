import type { ComponentProps } from 'react';
import { Pencil } from '@mynaui/icons-react';
import { Check } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

// Accept Edits: file edits go through without asking (claude --permission-mode
// acceptEdits).
//
// Its icon is Myna's pencil, cropped to the 21.6px square its strokes fill and with
// the stroke thinned by the same 0.9.
function AcceptEditsIcon(props: ComponentProps<typeof Pencil>) {
  return <Pencil viewBox="1.2 1.2 21.6 21.6" stroke={1.35} {...props} />;
}

// What the picker's button shows while Accept Edits is the mode in use. The value is
// the name claude's --permission-mode flag takes.
export const ACCEPT_EDITS_MODE = { value: 'acceptEdits', label: 'Accept Edits', icon: AcceptEditsIcon } as const;

// Accept Edits' row in the permission mode menu. The rows share one look, written out
// in each option's file; PermissionModePicker.tsx describes it.
export function AcceptEditsOption() {
  return (
    <DropdownMenu.RadioItem
      value={ACCEPT_EDITS_MODE.value}
      textValue={ACCEPT_EDITS_MODE.label}
      className="flex min-w-0 cursor-default items-start gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover"
    >
      <AcceptEditsIcon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-small text-foreground">{ACCEPT_EDITS_MODE.label}</span>
        <span className="text-caption-snug text-muted-foreground">Auto-accept file edit operations</span>
      </span>
      <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
        <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
      </DropdownMenu.ItemIndicator>
    </DropdownMenu.RadioItem>
  );
}
