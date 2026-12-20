import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { BackgroundDemo } from '../lib/backgroundDemo';
import type { DemoRun } from '../lib/interfaces/DemoRun';
import { CommandMark } from './CommandMark';

// How long Claude takes to answer a command that ended, in the demo, in ms.
const ANSWER_MS = 2500;

// What the conversation would show when a command in the background ends while Claude
// waits for you, and claude starts a turn by itself to tell Claude: where you'd see your
// own message, a line in the chat's grey with the command's mark, "Run the test suite ·
// Exited 1 after 13s", so it's clear why Claude is at work again; then Claude's answer
// to it, here once the tests have failed. Today the chat shows only Claude at work.
interface EndNoticeProps {
  run: DemoRun;
}

export function EndNotice({ run }: EndNoticeProps) {
  const tests = run.commands.find((command) => command.id === 'test');
  const end = tests ? BackgroundDemo.endedAt(tests) : undefined;
  if (!tests || end === undefined) return null;
  const answered = tests.state === 'failed' && run.at >= end + ANSWER_MS;

  return (
    <>
      <p className="mt-2 flex min-w-0 items-center gap-1.5 text-caption text-chat-muted">
        <CommandMark state={tests.state} />
        <span className="truncate">
          {tests.description} · {BackgroundDemo.stateText(tests)} after {MapText.duration(tests.ranMs)}
        </span>
      </p>
      {answered && (
        <p className="text-reply text-foreground">
          Two tests in src/routes/recipes.test.tsx fail: the list isn't sorted by date, and the filter is lost on a reload. I'll fix the sort first.
        </p>
      )}
    </>
  );
}
