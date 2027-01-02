import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { StageBar } from './components/StageBar';

// What a demo plays in, one pixel to each of the app's: a window without its sidebar (children), as
// wide as the page, or as narrow as the app's gets, which leaves the chat 440px. Over it is a bar
// that picks between the two and has the demo fill the page, and what to try (hint). Filling the
// page keeps the demo as it is. Escape leaves that too, once no image is open.
//
// Otherwise all of it is as tall as the page shows at once, up to 860px, and reaches 12px further
// out than the option's text, for room for a chat with a side panel beside it on a page that's
// 900px wide.
interface DemoStageProps {
  name: string;
  hint: string;
  children: ReactNode;
}

export function DemoStage({ name, hint, children }: DemoStageProps) {
  const [narrow, setNarrow] = useState(false);
  const [filling, setFilling] = useState(false);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!filling || event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    setFilling(false);
  }

  return (
    <div
      role="group"
      aria-label={name}
      onKeyDown={handleKeyDown}
      className={`flex flex-col gap-3 ${filling ? 'fixed inset-0 z-50 bg-sidebar p-2' : '-mx-3 h-[clamp(560px,calc(100svh-24px),860px)]'}`}
    >
      <StageBar narrow={narrow} filling={filling} onNarrowChange={setNarrow} onFillingChange={setFilling} />
      <p className="px-3 text-small-relaxed text-pretty text-muted-foreground">{hint}</p>
      <div
        className={`relative min-h-0 max-w-full flex-1 overflow-hidden rounded-[12px] border border-border [container-type:size] ${narrow ? 'w-[442px]' : 'w-full'}`}
      >
        {/* "user" turns the movement off when the system is set to reduce motion, as in a chat. */}
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </div>
    </div>
  );
}
