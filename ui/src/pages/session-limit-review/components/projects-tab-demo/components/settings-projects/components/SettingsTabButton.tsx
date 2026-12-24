import type { ReactNode } from 'react';

// A tab of option C's Settings page, drawn as the app's are (see SettingsTabs): its icon
// (icon) and name (label), which a click opens (onOpen), tinted 7% while it's the one open
// (open).
interface SettingsTabButtonProps {
  label: string;
  icon: ReactNode;
  open: boolean;
  onOpen: (label: string) => void;
}

export function SettingsTabButton({ label, icon, open, onOpen }: SettingsTabButtonProps) {
  function handleClick() {
    onOpen(label);
  }

  return (
    <button
      type="button"
      aria-current={open ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-label font-medium outline-none',
        open
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}
