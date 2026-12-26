import type { ComponentProps } from 'react';
import { ShieldCheck } from '@mynaui/icons-react';
import { Check } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

// Auto: a model classifier approves or denies each action that would otherwise ask
// (claude --permission-mode auto).
//
// Its icon is Myna's shield with a check, cropped to the 21.6px square its strokes
// fill and with the stroke thinned by the same 0.9.
function AutoIcon(props: ComponentProps<typeof ShieldCheck>) {
  return <ShieldCheck viewBox="1.2 1.2 21.6 21.6" stroke={1.35} {...props} />;
}

// What the picker's button shows while Auto is the mode in use. The value is the
// name claude's --permission-mode flag takes.
export const AUTO_MODE = { value: 'auto', label: 'Auto', icon: AutoIcon } as const;

// Auto's row in the permission mode menu. The rows share one look, written out in
// each option's file; PermissionModePicker.tsx describes it.
export function AutoOption() {
  return (
    <DropdownMenu.RadioItem
      value={AUTO_MODE.value}
      textValue={AUTO_MODE.label}
      className="flex min-w-0 cursor-default items-start gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover"
    >
      <AutoIcon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-small text-foreground">{AUTO_MODE.label}</span>
        <span className="text-caption-snug text-muted-foreground">
          Use a model classifier to approve/deny permission prompts
        </span>
      </span>
      <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
        <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
      </DropdownMenu.ItemIndicator>
    </DropdownMenu.RadioItem>
  );
}
