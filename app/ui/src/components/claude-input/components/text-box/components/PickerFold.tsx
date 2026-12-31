import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { DropdownMenu } from 'radix-ui';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import { PickerStyles } from '../lib/pickerStyles';

// The foot of a picker's menu (see PickerMenu), past a hairline: a grey row that says what's
// folded away under it (label), with what's picked there at its end when it has that (value),
// and an arrow. Picking the row unfolds what it stands for in place (children), or folds it
// again, as onToggle has it, and keeps the menu open, as it picks nothing.
//
// In a window too low for the whole menu, which then scrolls, with no scrollbar to say so, the
// row stays in sight at the menu's foot, and the rows above it scroll under it. Unfolding it
// scrolls the menu to what it unfolds.
interface PickerFoldProps {
  label: string;
  value?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function PickerFold({ label, value, open, onToggle, children }: PickerFoldProps) {
  const unfoldedRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (open) unfoldedRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  function handleSelect(event: Event) {
    event.preventDefault();
    onToggle();
  }

  return (
    <>
      {/* Out to the menu's edges, over its padding, so that no row shows beside it or under it
          while the menu scrolls. Sticky and opaque only then, as Chromium would otherwise draw
          its text with ClearType on Windows, unlike the rest of a menu that fits. */}
      <div className="-bottom-1 -mx-1 -mb-1 flex flex-col gap-px px-1 pb-1 [@container_scroll-state(scrollable:y)]:sticky [@container_scroll-state(scrollable:y)]:bg-popover">
        <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
        <DropdownMenu.Item onSelect={handleSelect} aria-expanded={open} className={PickerStyles.FOLD_ROW}>
          <span className="min-w-0 flex-1">{label}</span>
          {value !== undefined && <span className="shrink-0">{value}</span>}
          <CollapseChevron open={open} animated />
        </DropdownMenu.Item>
      </div>
      {open && (
        // Drawn over the row above it, whose bottom edge reaches 4px into it.
        <div ref={unfoldedRef} className="relative">
          {children}
        </div>
      )}
    </>
  );
}
