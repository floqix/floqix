import type { ReactNode } from 'react';

// A row of a card in one of Settings' tabs, such as the Updates tab's (see UpdatesTab and
// RecentVersions): its words (label, and detail in grey under it) on the left and its
// button or switch (action) on the right, 16px in at the sides and 10px from top and
// bottom, with the hairline over it when it follows another row (divided).
interface SettingsCardRowProps {
  label: ReactNode;
  detail: ReactNode;
  action?: ReactNode;
  divided?: boolean;
}

export function SettingsCardRow({ label, detail, action, divided = false }: SettingsCardRowProps) {
  return (
    <div className={`flex items-center justify-between gap-4 px-4 py-2.5 ${divided ? 'border-t border-border' : ''}`}>
      <div className="min-w-0 flex-1">
        <div className="text-label text-foreground">{label}</div>
        <div className="mt-0.5 text-control text-pretty text-muted-foreground">{detail}</div>
      </div>
      {action && <div className="flex shrink-0 items-center">{action}</div>}
    </div>
  );
}
