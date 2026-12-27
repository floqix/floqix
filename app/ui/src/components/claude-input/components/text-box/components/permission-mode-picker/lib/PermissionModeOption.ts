import type { AriaAttributes, ComponentType } from 'react';
import type { PermissionMode } from '../../../../../../../lib/bridge.ts';

// A permission mode as the button shows it: the name claude's --permission-mode flag
// takes (value), its name for people (label), its icon, and whether it's a risk
// (warning), which the button shows by drawing the icon in the warning red rather than
// the grey of the rest.
export interface PermissionModeOption {
  value: PermissionMode;
  label: string;
  icon: ComponentType<{ size?: number; className?: string; 'aria-hidden'?: AriaAttributes['aria-hidden'] }>;
  warning?: boolean;
}
