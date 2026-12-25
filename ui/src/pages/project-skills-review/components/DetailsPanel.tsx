import type { ReactNode } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';

// The details beside a demo's list, drawn as the app's SidePanel is, without its
// resizing: a title, a grey line under it (subtitle), the buttons (actions), its ✕
// (onClose), and what it says (children).
interface DetailsPanelProps {
  title: string;
  subtitle: ReactNode;
  actions: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

export function DetailsPanel({ title, subtitle, actions, onClose, children }: DetailsPanelProps) {
  function handleClose() {
    onClose();
  }

  return (
    <aside aria-label={title} className="flex flex-col gap-5 p-4">
      <header className="flex flex-col gap-3">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h5 className="truncate text-subtitle text-foreground">{title}</h5>
            <div className="flex min-w-0 items-center gap-1.5 text-small text-muted-foreground">{subtitle}</div>
          </div>
          <IconButton label="Close panel" onClick={handleClose}>
            <X size={14} aria-hidden="true" />
          </IconButton>
        </div>
        <div className="flex flex-wrap items-center gap-1">{actions}</div>
      </header>
      {children}
    </aside>
  );
}
