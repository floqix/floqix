import { useState } from 'react';
import { SettingsCardRow } from '@/components/settings-page/components/SettingsCardRow';
import { AdvancedToggle } from '@/pages/session-limit-review/components/AdvancedToggle';
import { LimitSelect } from '@/pages/session-limit-review/components/LimitSelect';

// A project in the card of option C's Projects tab: its name, medium, over its folder
// (path), and under them Advanced (AdvancedToggle), folded unless it's what you came for
// (startOpen). Open, it shows a settings row like the others: Sessions at once, what it
// does, and what it's set to (limit), which applies as you pick it (onLimitChange). A
// hairline comes over a project that follows another (divided).
interface ProjectLimitsProps {
  name: string;
  path: string;
  limit: number | null;
  startOpen: boolean;
  divided?: boolean;
  onLimitChange: (limit: number | null) => void;
}

export function ProjectLimits({ name, path, limit, startOpen, divided = false, onLimitChange }: ProjectLimitsProps) {
  const [open, setOpen] = useState(startOpen);

  function handleToggle() {
    setOpen(!open);
  }

  return (
    <div className={divided ? 'border-t border-border' : ''}>
      <SettingsCardRow label={<span className="font-medium">{name}</span>} detail={path} />
      <div className="flex flex-col px-4 pb-1.5">
        <AdvancedToggle quiet open={open} limit={limit} onToggle={handleToggle} />
      </div>
      {open && (
        <div className="animate-in pb-1 pl-[22px] duration-150 fade-in-0 motion-reduce:animate-none">
          <SettingsCardRow
            label="Sessions at once"
            detail="How many can run at the same time. The rest wait their turn. Sessions that need you or are done don’t count."
            action={<LimitSelect small label={`Sessions at once in ${name}`} limit={limit} onChange={onLimitChange} />}
          />
        </div>
      )}
    </div>
  );
}
