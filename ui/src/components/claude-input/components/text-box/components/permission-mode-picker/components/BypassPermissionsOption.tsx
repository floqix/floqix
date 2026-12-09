import type { ComponentProps } from 'react';
import { Check, ShieldAlert } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

// Bypass Permissions: every permission check is skipped, so Claude acts without
// asking at all (claude --permission-mode bypassPermissions).
//
// It's marked as a risk in the warning red (warning): the row's icon and name, and its
// description at 80% (warning-muted). Its icon is lucide's shield with an exclamation
// mark at Myna's 1.5 stroke, since Myna has none.
function BypassPermissionsIcon(props: ComponentProps<typeof ShieldAlert>) {
  return <ShieldAlert strokeWidth={1.5} {...props} />;
}

// What the picker's button shows while Bypass Permissions is the mode in use. The
// value is the name claude's --permission-mode flag takes. It's a risk (warning): on
// the button the shield keeps the warning red, so the risk never reads as one more grey
// label, while the name beside it stays grey.
export const BYPASS_PERMISSIONS_MODE = {
  value: 'bypassPermissions',
  label: 'Bypass Permissions',
  icon: BypassPermissionsIcon,
  warning: true,
} as const;

// Bypass Permissions' row in the permission mode menu. The rows share one look,
// written out in each option's file; PermissionModePicker.tsx describes it.
export function BypassPermissionsOption() {
  return (
    <DropdownMenu.RadioItem
      value={BYPASS_PERMISSIONS_MODE.value}
      textValue={BYPASS_PERMISSIONS_MODE.label}
      className="flex min-w-0 cursor-default items-start gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover"
    >
      <BypassPermissionsIcon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-small text-warning">{BYPASS_PERMISSIONS_MODE.label}</span>
        <span className="text-caption-snug text-warning-muted">Bypass all permission checks</span>
      </span>
      <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
        <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
      </DropdownMenu.ItemIndicator>
    </DropdownMenu.RadioItem>
  );
}
