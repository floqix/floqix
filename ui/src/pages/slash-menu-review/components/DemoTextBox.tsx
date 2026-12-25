import { useLayoutEffect, useRef, useState } from 'react';
import type { ComponentType, FormEvent, KeyboardEvent } from 'react';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';
import { CaretPoint } from '../lib/caretPoint';
import { SlashToken } from '../lib/slashToken';
import type { DemoCommand } from '../lib/interfaces/DemoCommand';
import type { MenuEntry } from '../lib/interfaces/MenuEntry';
import type { MenuProps } from '../lib/interfaces/MenuProps';
import type { SentItem } from '../lib/interfaces/SentItem';

// A demo: what to try in it (hint), then a chat with nothing in it but what you send, and
// the text box under it, drawn as the app's. Typing a slash at the start of the message,
// or after a space, opens the option's menu (Menu) of the commands that match what
// follows it (entriesOf), and every option takes the same keys: Up and Down move, Tab
// puts the command in the box with a space after it, Enter runs a command that starts
// the message and takes nothing after its name, and otherwise puts it in the box as Tab
// does, Escape closes the menu until you type another slash. With no row picked, as
// after a name that matches nothing from its start, Enter sends what you typed.
// Overlay draws behind the text, for option D's highlight, and onPicked says what the
// app did for a command you took, such as installing it, as a note in the chat.
interface DemoTextBoxProps {
  hint: string;
  entriesOf: (query: string) => MenuEntry[];
  Menu: ComponentType<MenuProps>;
  Overlay?: ComponentType<{ text: string }>;
  onPicked?: (command: DemoCommand) => string | undefined;
}

export function DemoTextBox({ hint, entriesOf, Menu, Overlay, onPicked }: DemoTextBoxProps) {
  const [text, setText] = useState('');
  const [cursor, setCursor] = useState(0);
  const [focused, setFocused] = useState(false);
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const [active, setActive] = useState<{ query: string; key: string | undefined }>({ query: '', key: undefined });
  const [sent, setSent] = useState<SentItem[]>([]);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const nextCursor = useRef<number | null>(null);
  const nextId = useRef(1);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || nextCursor.current === null) return;
    box.setSelectionRange(nextCursor.current, nextCursor.current);
    setCursor(nextCursor.current);
    nextCursor.current = null;
  }, [text]);

  const token = focused ? SlashToken.at(text, cursor) : undefined;
  const entries = token && dismissedAt !== token.start ? entriesOf(token.query) : [];
  const commands = entries.filter((entry) => entry.type === 'command');
  const open = commands.length > 0;
  const best = commands.slice().sort((a, b) => a.tier - b.tier)[0];
  const defaultKey = best && (token?.query === '' || best.tier < 2) ? best.key : undefined;
  const activeKey = active.query === token?.query && commands.some((entry) => entry.key === active.key) ? active.key : defaultKey;
  const anchor = open && token ? anchorOf(token.start) : undefined;

  function anchorOf(index: number) {
    const box = boxRef.current;
    const area = areaRef.current;
    if (!box || !area) return undefined;
    const point = CaretPoint.of(box, index);
    const boxRect = box.getBoundingClientRect();
    const areaRect = area.getBoundingClientRect();
    return { left: boxRect.left - areaRect.left + point.left, top: boxRect.top - areaRect.top + point.top };
  }

  function add(type: SentItem['type'], words: string) {
    setSent((items) => [...items, { id: nextId.current++, type, text: words }]);
  }

  function send(words: string) {
    if (!words.trim()) return;
    add('message', words.trim());
    setText('');
    nextCursor.current = 0;
  }

  function pick(command: DemoCommand, runs: boolean) {
    if (!token) return;
    const note = onPicked?.(command);
    if (note) add('note', note);
    const name = `/${command.name}`;
    const rest = text.slice(token.end);
    if (runs && token.first && !command.argumentHint && rest.trim() === '') {
      send(name);
      return;
    }
    setText(`${text.slice(0, token.start)}${name} ${rest.replace(/^ /, '')}`);
    nextCursor.current = token.start + name.length + 1;
    boxRef.current?.focus();
  }

  function move(step: number) {
    const index = commands.findIndex((entry) => entry.key === activeKey);
    const next = index === -1 ? (step > 0 ? 0 : commands.length - 1) : (index + step + commands.length) % commands.length;
    setActive({ query: token?.query ?? '', key: commands[next].key });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const picked = commands.find((entry) => entry.key === activeKey);
    if (open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (open && event.key === 'Tab' && picked?.type === 'command') {
      event.preventDefault();
      pick(picked.command, false);
    } else if (open && event.key === 'Escape') {
      event.preventDefault();
      setDismissedAt(token?.start ?? null);
    } else if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (open && picked?.type === 'command') pick(picked.command, true);
      else send(text);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(text);
  }

  function track() {
    setCursor(boxRef.current?.selectionStart ?? 0);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">{hint}</p>
      <div className="flex h-[480px] flex-col overflow-hidden rounded-[12px] border border-border bg-background">
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-y-auto px-4 pt-4 [scrollbar-width:thin]">
          {sent.length === 0 ? (
            <p className="pb-4 text-center text-control text-muted-foreground">Type / in the box to list the commands and skills.</p>
          ) : (
            sent.map((item) =>
              item.type === 'message' ? (
                <p key={item.id} className="max-w-[78%] self-end rounded-[10px] bg-secondary px-3 py-2.5 text-reply whitespace-pre-wrap text-foreground">
                  {item.text}
                </p>
              ) : (
                <p key={item.id} className="self-center text-small text-passive">
                  {item.text}
                </p>
              ),
            )
          )}
        </div>
        <div ref={areaRef} className="@container/area relative p-3">
          {open && <Menu entries={entries} activeKey={activeKey} anchor={anchor} onPoint={(key) => setActive({ query: token?.query ?? '', key })} onPick={(command) => pick(command, false)} />}
          <form onSubmit={handleSubmit} className="cursor-text rounded-2xl border bg-card" onMouseDown={(event) => event.target === event.currentTarget && event.preventDefault()}>
            <div className="relative">
              {Overlay && <Overlay text={text} />}
              <textarea
                ref={boxRef}
                rows={1}
                value={text}
                placeholder="Ask Claude to do something, or type / for commands"
                aria-label="Message"
                aria-autocomplete="list"
                aria-expanded={open}
                onChange={(event) => {
                  setText(event.target.value);
                  setCursor(event.target.selectionStart);
                  setDismissedAt(null);
                }}
                onSelect={track}
                onKeyDown={handleKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className="relative block max-h-[calc(5lh+20px)] w-full resize-none bg-transparent px-4 pt-3 pb-2 text-prompt text-foreground outline-none field-sizing-content placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center justify-end px-3 pb-3">
              <SendButton disabled={!text.trim()} onStop={() => {}} />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
