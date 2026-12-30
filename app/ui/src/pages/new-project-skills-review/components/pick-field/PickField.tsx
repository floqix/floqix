import { useId, useRef, useState, type ChangeEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { Popover } from 'radix-ui';
import type { DemoApp } from '../../lib/demo-app/demoApp';
import type { DemoCustomization } from '../../lib/interfaces/DemoCustomization';
import { PickWords } from '../../lib/pickWords';
import type { ProjectDraft } from '../../lib/projectDraft';
import { PickList } from './components/PickList';
import { PickToken } from './components/PickToken';
import { PickOptions } from './lib/pickOptions';

// A field that holds what you pick for the project as tokens, in the order you picked them, with a
// text box after them to look for more: a click, an arrow key or typing opens the list of what there
// is under it (PickList), which stays open as you pick, so you can pick several, without what you
// typed to find the last one. Up and Down move along the list, Enter picks or takes off, Backspace in
// an empty box takes the last token off, and Escape closes the list, before it closes anything else.
// inputId is the box's ID, for the field's label, and noteId that of the line under it.
interface PickFieldProps {
  demo: DemoApp;
  draft: ProjectDraft;
  inputId: string;
  noteId: string;
}

export function PickField({ demo, draft, inputId, noteId }: PickFieldProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>();
  // The demo's box, which the list stays inside, as the app's stay inside its window.
  const [bounds, setBounds] = useState<Element>();
  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const library = demo.library();
  const picked = library.inOrderOf(draft.picks());
  const found = library.matching(query);
  const pickable = found.filter((item) => !item.gone);
  const active = pickable.find((item) => item.id === activeId) ?? pickable[0];

  function openList() {
    setBounds(fieldRef.current?.closest('[data-demo]') ?? undefined);
    setOpen(true);
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setQuery('');
  }

  // Once it has found what you wanted, what you typed goes, for you to look for the next.
  function toggle(item: DemoCustomization) {
    draft.pick([item.id], !draft.picks().has(item.id));
    setActiveId(query ? undefined : item.id);
    setQuery('');
    inputRef.current?.focus();
  }

  function move(delta: number) {
    if (!active) return;
    const next = pickable[(pickable.indexOf(active) + delta + pickable.length) % pickable.length];
    setActiveId(next.id);
    document.getElementById(PickOptions.idOf(listId, next))?.scrollIntoView({ block: 'nearest' });
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setActiveId(undefined);
    openList();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (open) move(event.key === 'ArrowDown' ? 1 : -1);
      else openList();
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (active) toggle(active);
    } else if (event.key === 'Backspace' && !query && picked.length > 0) {
      draft.pick([picked[picked.length - 1].id], false);
    }
  }

  // A click on the field, past its tokens, is one on its text box.
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest('button')) return;
    if (event.target !== inputRef.current) event.preventDefault();
    inputRef.current?.focus();
    openList();
  }

  function handleRemove(item: DemoCustomization) {
    draft.pick([item.id], false);
    inputRef.current?.focus();
  }

  // The list closes on a click or the focus going elsewhere, but not within the field.
  function handleInteractOutside(event: Event) {
    if (event.target instanceof Node && fieldRef.current?.contains(event.target)) event.preventDefault();
  }

  function keepFocus(event: Event) {
    event.preventDefault();
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Anchor asChild>
        <div
          ref={fieldRef}
          onPointerDown={handlePointerDown}
          className="flex min-h-8 cursor-text flex-wrap items-center gap-1 rounded-md border border-transparent bg-field px-1 py-[3px] focus-within:border-border"
        >
          {picked.map((item) => (
            <PickToken key={item.id} item={item} copy={demo.copyOf(item.id)} onRemove={handleRemove} />
          ))}
          <input
            ref={inputRef}
            id={inputId}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={open && active ? PickOptions.idOf(listId, active) : undefined}
            aria-describedby={noteId}
            autoComplete="off"
            spellCheck={false}
            placeholder={picked.length > 0 ? 'Search for more' : PickWords.search(library)}
            value={query}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            className="h-6 min-w-28 flex-1 bg-transparent px-2 text-label text-ellipsis text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          collisionBoundary={bounds}
          collisionPadding={8}
          onOpenAutoFocus={keepFocus}
          onCloseAutoFocus={keepFocus}
          onInteractOutside={handleInteractOutside}
          aria-label="Skills to pick"
          className="z-50 flex max-h-[min(300px,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) flex-col overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-150"
        >
          <PickList id={listId} items={found} picks={draft.picks()} active={active} query={query} onPick={toggle} onPoint={setActiveId} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
