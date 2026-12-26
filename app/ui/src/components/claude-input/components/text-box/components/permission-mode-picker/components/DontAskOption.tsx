import type { ComponentProps } from 'react';
import { Hand } from '@mynaui/icons-react';
import { Check } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

// Don't Ask: anything that would ask for permission is denied, unless a rule already
// allows it (claude --permission-mode dontAsk).
//
// Its icon is Myna's hand, cropped to the 21.6px square its strokes fill and with the
// stroke thinned by the same 0.9.
function DontAskIcon(props: ComponentProps<typeof Hand>) {
  return <Hand viewBox="1.2 1.2 21.6 21.6" stroke={1.35} {...props} />;
}

// What the picker's button shows while Don't Ask is the mode in use. The value is the
// name claude's --permission-mode flag takes.
export const DONT_ASK_MODE = { value: 'dontAsk', label: "Don't Ask", icon: DontAskIcon } as const;

// Don't Ask's row in the permission mode menu. The rows share one look, written out
// in each option's file; PermissionModePicker.tsx describes it.
export function DontAskOption() {
  return (
    <DropdownMenu.RadioItem
      value={DONT_ASK_MODE.value}
      textValue={DONT_ASK_MODE.label}
      className="flex min-w-0 cursor-default items-start gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover"
    >
      <DontAskIcon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-small text-foreground">{DONT_ASK_MODE.label}</span>
        <span className="text-caption-snug text-muted-foreground">
          Don't prompt for permissions, deny if not pre-approved
        </span>
      </span>
      <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
        <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
      </DropdownMenu.ItemIndicator>
    </DropdownMenu.RadioItem>
  );
}
