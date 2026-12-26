import type { ComponentProps } from 'react';
import { Hand } from '@mynaui/icons-react';
import { Check } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

// Manual: Claude Code's default mode, where anything risky needs approval (claude
// --permission-mode manual), which the chat asks you for (see PermissionPrompt).
//
// Its icon is Myna's hand, cropped to the 21.6px square its strokes fill and with the
// stroke thinned by the same 0.9.
function ManualIcon(props: ComponentProps<typeof Hand>) {
  return <Hand viewBox="1.2 1.2 21.6 21.6" stroke={1.35} {...props} />;
}

// What the picker's button shows while Manual is the mode in use. The value is the
// name claude's --permission-mode flag takes.
export const MANUAL_MODE = { value: 'manual', label: 'Manual', icon: ManualIcon } as const;

// Manual's row in the permission mode menu. The rows share one look, written out in
// each option's file; PermissionModePicker.tsx describes it.
export function ManualOption() {
  return (
    <DropdownMenu.RadioItem
      value={MANUAL_MODE.value}
      textValue={MANUAL_MODE.label}
      className="flex min-w-0 cursor-default items-start gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover"
    >
      <ManualIcon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-small text-foreground">{MANUAL_MODE.label}</span>
        <span className="text-caption-snug text-muted-foreground">
          Standard behavior, prompts for dangerous operations
        </span>
      </span>
      <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
        <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
      </DropdownMenu.ItemIndicator>
    </DropdownMenu.RadioItem>
  );
}
