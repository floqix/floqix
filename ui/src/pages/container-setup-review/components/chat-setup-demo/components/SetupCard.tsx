import { CheckCircle } from '@mynaui/icons-react';
import { SetupChapters } from '@/pages/container-setup-review/components/setup-chapters/SetupChapters';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

// Option D's setup: a card at the top of the project's first chat, drawn as Claude's own
// questions are (see QuestionCard), with the three chapters in it (SetupChapters), and a
// line that you can write your first message meanwhile. Once the container is ready, a
// line takes the card's place.
interface SetupCardProps {
  setup: PretendSetup;
}

export function SetupCard({ setup }: SetupCardProps) {
  const state = setup.state();

  if (state.part === 'ready') {
    return (
      <p role="status" className="flex items-center gap-2 text-small-relaxed text-chat-muted">
        <CheckCircle size={14} aria-hidden="true" className="shrink-0 animate-in text-success duration-200 fade-in-0 zoom-in-60 motion-reduce:animate-none" />
        The container is ready. {SetupWords.signedIn()}
      </p>
    );
  }

  return (
    <section aria-label="Setting up the container" className="flex flex-col rounded-2xl border bg-card pb-1.5">
      <div className="flex flex-col gap-0.5 px-5 pt-3.5 pb-2">
        <h4 className="text-title text-foreground">Setting up the container</h4>
        <p className="text-small-relaxed text-muted-foreground">Write your first message meanwhile. It goes as soon as this is done.</p>
      </div>
      <div className="px-2">
        <SetupChapters setup={setup} />
      </div>
    </section>
  );
}
