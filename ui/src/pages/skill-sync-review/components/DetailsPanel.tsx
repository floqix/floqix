import type { ReactNode } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';

// The details beside a demo's list, drawn as the app's SidePanel is, without its resizing:
// a title, a grey line under it (subtitle), its ✕ (onClose), and what it says (children).
interface DetailsPanelProps {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: ReactNode;
}

export function DetailsPanel({ title, subtitle, onClose, children }: DetailsPanelProps) {
  function handleClose() {
    onClose();
  }

  return (
    <aside aria-label={title} className="flex flex-col gap-6 p-4">
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h5 className="truncate text-subtitle text-foreground">{title}</h5>
          <p className="truncate text-small text-muted-foreground">{subtitle}</p>
        </div>
        <IconButton label="Close panel" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </header>
      {children}
    </aside>
  );
}
