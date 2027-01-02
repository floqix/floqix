import { useCallback, useEffect, useRef, type createRef, type ReactNode, type RefCallback } from 'react';
import { ChevronLeft, DangerTriangle } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ColumnArea } from '@/lib/columnArea';
import { KeysPressedOutside } from '@/lib/keysPressedOutside';

// The page that a skill, an MCP server or a plugin on the Skills page opens in the list's place
// (SkillPage, McpServerPage and PluginPage), as the user picked from a design review: where it is
// (place), its name as the page's heading, what it's for (description) and what you can do with it
// (actions), with why that couldn't be done in red (problem), and why Claude doesn't have it in all of
// your projects, for one that it doesn't (warning); and under them, what it is (children).
//
// The way back, over the page, named for the tab of the Skills page it goes back to (back), and
// Escape go back to the list as you left it (onBack). The way back takes the focus as the page
// opens, and what holds the buttons does once the one that had it has gone, as an MCP server's Put
// back does when it's done. scrollerRef gets the element that scrolls the page, for one that scrolls
// to a part of it.
//
// Its look follows a task's page (see TaskEditor): the way back is a quiet button with a chevron
// before it, in a 40px bar across the top, 8px in. Under it, the page scrolls on its own, in the
// panel's column (centre-column), whose whole width it takes, 32px from the bar. The place is in
// 12px medium grey, the name in the pages' 21px semibold heading 6px under it, and the description
// in the chat's reading size in grey, with the buttons 12px under it. The warning is in 13px
// near-black after an orange triangle. What it is comes 16px under a hairline, 24px below them all.
interface CustomizationPageProps {
  back: string;
  place: string;
  name: string;
  description?: string;
  actions?: ReactNode;
  problem?: string;
  warning?: string;
  onBack: () => void;
  scrollerRef?: ReturnType<typeof createRef<HTMLDivElement>>;
  children: ReactNode;
}

export function CustomizationPage({
  back,
  place,
  name,
  description,
  actions,
  problem,
  warning,
  onBack,
  scrollerRef,
  children,
}: CustomizationPageProps) {
  const pageRef = KeysPressedOutside.useKeysPressedOutside<HTMLElement>(true, handleKeyDown);
  const backRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  // Whether the focus is in the actions, or was when what had it there went.
  const inActions = useRef(false);
  // The element that scrolls the page, which also keeps the column in its place (see
  // ColumnArea.ref).
  const keepScroller = useCallback<RefCallback<HTMLDivElement>>(
    (element) => {
      if (scrollerRef) scrollerRef.current = element;
      return ColumnArea.ref(element);
    },
    [scrollerRef],
  );

  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (inActions.current && document.activeElement === document.body) actionsRef.current?.focus({ preventScroll: true });
  });

  function handleBack() {
    onBack();
  }

  function handleActionsFocus() {
    inActions.current = true;
  }

  function handleActionsBlur() {
    inActions.current = false;
  }

  // Escape goes back, wherever you clicked last (see KeysPressedOutside), such as on Cancel in the
  // dialog that Remove opens, unless something on the page took it first, such as its search.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    <section ref={pageRef} tabIndex={-1} onKeyDown={(event) => handleKeyDown(event.nativeEvent)} aria-label={name} className="flex h-full min-h-0 flex-col outline-none">
      <div className="flex h-10 shrink-0 items-center pr-4 pl-2">
        <button ref={backRef} type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          {back}
        </button>
      </div>
      <div
        ref={keepScroller}
        className="relative min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <div className="centre-column @container flex flex-col gap-6 pt-8 pb-12">
          <header className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <p className="truncate text-small font-medium text-muted-foreground">{place}</p>
              <h1 className="text-heading wrap-anywhere text-foreground">{name}</h1>
            </div>
            {description && <p className="text-reply wrap-anywhere text-muted-foreground">{description}</p>}
            {actions && (
              <div
                ref={actionsRef}
                role="group"
                aria-label="What you can do with it"
                tabIndex={-1}
                onFocus={handleActionsFocus}
                onBlur={handleActionsBlur}
                className="flex flex-wrap items-center gap-1 outline-none"
              >
                {actions}
              </div>
            )}
            {problem && (
              <p role="alert" className="text-caption text-destructive">
                {problem}
              </p>
            )}
            {warning && (
              <p className="flex items-start gap-1.5 text-control text-pretty wrap-anywhere text-foreground">
                <span className="flex h-[1lh] items-center">
                  <DangerTriangle size={14} aria-hidden="true" className="shrink-0 text-warning" />
                </span>
                {warning}
              </p>
            )}
          </header>
          <div className="border-t border-divider pt-4">{children}</div>
        </div>
      </div>
    </section>
  );
}
