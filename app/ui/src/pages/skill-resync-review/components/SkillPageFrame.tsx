import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';

// A skill's page in the list's place, as SkillPage has it: a 40px bar with Skills, the way back,
// which Escape takes too (onBack) and which takes the focus as you open the page (focusOnOpen),
// with anything the option puts at its end (action), and what it shows under that (children).
interface SkillPageFrameProps {
  skill: string;
  focusOnOpen: boolean;
  action?: ReactNode;
  onBack: () => void;
  children: ReactNode;
}

export function SkillPageFrame({ skill, focusOnOpen, action, onBack, children }: SkillPageFrameProps) {
  const backRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusOnOpen) backRef.current?.focus({ preventScroll: true });
  }, [focusOnOpen]);

  function handleBack() {
    onBack();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    <div tabIndex={-1} aria-label={skill} onKeyDown={handleKeyDown} className="flex h-full min-h-0 flex-col outline-none">
      <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 pr-4 pl-2">
        <button ref={backRef} type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Skills
        </button>
        {action}
      </div>
      {children}
    </div>
  );
}
