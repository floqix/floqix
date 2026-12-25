import type { ReactNode } from 'react';
import { KeyHints } from './KeyHints';

// The panel a menu above the text box is drawn in, as wide as the box and 6px above it,
// in the look of the menus under the text box (see PickerMenu): white, with 10px corners,
// a faint edge and a soft shadow. Its rows (children) scroll past 300px, and a line at
// its foot says what the keys do.
interface MenuPanelProps {
  children: ReactNode;
}

export function MenuPanel({ children }: MenuPanelProps) {
  return (
    <div className="absolute right-3 bottom-[calc(100%-6px)] left-3 z-10 flex flex-col rounded-lg border border-border-overlay bg-popover p-1 shadow-popover">
      <ul role="listbox" aria-label="Commands and skills" className="flex max-h-[300px] flex-col gap-px overflow-y-auto overscroll-contain [scrollbar-width:thin]">
        {children}
      </ul>
      <KeyHints />
    </div>
  );
}
