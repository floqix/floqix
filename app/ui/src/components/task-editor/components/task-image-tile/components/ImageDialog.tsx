import type { createRef } from 'react';
import { Dialog } from '@/components/common/dialog/Dialog';

// An image of a task's (src, its URL), whole and as wide as the app's wide dialog, titled
// with its file's name. A tall one scrolls. As it closes, focus goes back to its tile
// (returnFocusTo).
interface ImageDialogProps {
  open: boolean;
  name: string;
  src: string;
  returnFocusTo: ReturnType<typeof createRef<HTMLElement>>;
  onOpenChange: (open: boolean) => void;
}

export function ImageDialog({ open, name, src, returnFocusTo, onOpenChange }: ImageDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={name} wide returnFocusTo={returnFocusTo}>
      <div className="min-h-0 overflow-y-auto px-5 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <img src={src} alt={name} className="mx-auto block max-w-full rounded-md border border-border" />
      </div>
    </Dialog>
  );
}
