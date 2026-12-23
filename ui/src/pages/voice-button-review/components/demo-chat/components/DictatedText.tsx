import { useLayoutEffect } from 'react';
import type { DemoTextBox } from '../../../lib/demoTextBox';

// How the text sits in the box, the same for the textarea and the words drawn over it, so
// each word is in the same place in both.
const LAYOUT = 'px-4 py-2 text-prompt [scrollbar-gutter:stable] [scrollbar-width:thin]';

// The text of a demo's text box (box), drawn as the app's is (see TextBox). While words you
// said may still change, they're in the chat's grey, and the rest in near-black. A textarea
// draws all its text in one colour, so the words are then drawn over it, and its own text is
// clear, with its cursor left to see. The cursor stays after the words as they come in.
//
// Where the words don't show as you speak, the text can't be typed in until they're there.
interface DictatedTextProps {
  box: DemoTextBox;
}

export function DictatedText({ box }: DictatedTextProps) {
  const text = box.text();
  const unsettled = box.unsettled();
  const cursor = box.cursor();
  const phase = box.dictation.phase();
  let placeholder = 'Ask Claude to build, fix or explain something';
  if (phase === 'listening') placeholder = 'Listening…';
  else if (phase === 'finishing') placeholder = 'Writing down what you said…';

  useLayoutEffect(() => {
    if (cursor !== undefined) box.textareaRef.current?.setSelectionRange(cursor, cursor);
  }, [box, cursor, text]);

  return (
    <div className="relative mx-3 mt-3">
      {unsettled && (
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden wrap-break-word whitespace-pre-wrap text-foreground ${LAYOUT}`}>
          {text.slice(0, unsettled.from)}
          <span className="text-chat-muted">{text.slice(unsettled.from, unsettled.to)}</span>
          {text.slice(unsettled.to)}
        </div>
      )}
      <textarea
        ref={box.textareaRef}
        aria-label="Prompt"
        value={text}
        readOnly={phase !== 'off' && !box.live}
        onChange={(event) => box.write(event.target.value)}
        placeholder={placeholder}
        className={[
          'block max-h-[calc(10lh+16px)] w-full resize-none bg-transparent caret-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] placeholder:text-muted-foreground',
          unsettled ? 'text-transparent' : 'text-foreground',
          LAYOUT,
        ].join(' ')}
      />
    </div>
  );
}
