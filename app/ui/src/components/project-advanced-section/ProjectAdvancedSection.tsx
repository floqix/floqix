import type { Ref } from 'react';
import { AdvancedToggle } from '@/components/common/AdvancedToggle';
import { ConcurrencyLimitWords } from '@/lib/concurrencyLimitWords';
import { LimitRadioGroup } from './components/limit-radio-group/LimitRadioGroup';
import type { LimitDraft } from './lib/limitDraft';

// A project's Advanced settings, the same in New project and on the project's page, so a
// project is made with all it can be changed to: below a line, the row that expands it
// (AdvancedToggle), which says the limit while it's collapsed over one, and while it's expanded
// (open), the limit on the project's concurrent sessions (limit, LimitRadioGroup), in line with
// the word above, past the chevron.
// numberRef is for the limit's number field, which its form may focus. The row's clicks go
// to onToggle, and each change to the limit to onLimitChange; once its form has found a
// number it can't save (wrong), the limit says how to fix it, in red.
interface ProjectAdvancedSectionProps {
  open: boolean;
  limit: LimitDraft;
  wrong: boolean;
  numberRef: Ref<HTMLInputElement>;
  onToggle: () => void;
  onLimitChange: (limit: LimitDraft) => void;
}

export function ProjectAdvancedSection({ open, limit, wrong, numberRef, onToggle, onLimitChange }: ProjectAdvancedSectionProps) {
  const sessions = limit.canSave() ? limit.limit() : undefined;

  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <AdvancedToggle open={open} summary={sessions === undefined ? undefined : `Max ${ConcurrencyLimitWords.sessions(sessions)}`} onToggle={onToggle} />
      {open && (
        <div className="animate-in pb-1 pl-[22px] duration-150 fade-in-0 motion-reduce:animate-none">
          <LimitRadioGroup draft={limit} wrong={wrong} numberRef={numberRef} onChange={onLimitChange} />
        </div>
      )}
    </div>
  );
}
