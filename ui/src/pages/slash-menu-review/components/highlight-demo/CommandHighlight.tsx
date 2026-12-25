import { DemoCommands } from '../../lib/demoCommands';

// Drawn behind the text box's text (text), in the same place: a grey fill with 4px
// corners behind the command that starts the message, when it's one claude has, and
// after it, while nothing follows but a space, what it takes after its name, in grey.
// The text itself stays the text box's, so it's still plain text, as it's sent.
interface CommandHighlightProps {
  text: string;
}

export function CommandHighlight({ text }: CommandHighlightProps) {
  const found = /^\/([^\s/]+)/.exec(text);
  const command = found ? DemoCommands.ALL.find((each) => each.name === found[1]) : undefined;
  if (!found || !command) return null;
  const rest = text.slice(found[0].length);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 px-4 pt-3 pb-2 text-prompt whitespace-pre-wrap wrap-break-word text-transparent">
      <span className="-mx-[3px] rounded-[4px] bg-key-hint px-[3px]">{found[0]}</span>
      {rest}
      {command.argumentHint && rest === ' ' && <span className="text-passive">{command.argumentHint}</span>}
    </div>
  );
}
