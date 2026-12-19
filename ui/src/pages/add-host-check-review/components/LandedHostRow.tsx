import { useLayoutEffect, useRef, type Ref } from 'react';
import { Servers } from '@mynaui/icons-react';
import { HostMenu } from '@/components/sidebar/components/projects-section/components/host-row/components/HostMenu';
import { ReducedMotion } from '../lib/reducedMotion';

// The ease of what arrives, as the app's popups and marks come in.
const ARRIVE = 'cubic-bezier(0.23,1,0.32,1)';

// A host's row in the sidebar's Projects once it's added and the app has reached it,
// while it has no projects, which the app has no row for yet: the host (name), and at the
// row's end New project, which a click or Enter opens, on the host (onNewProject). Its ⋯
// removes the host (onRemove). It looks as the row of a host the app can't reach does
// (HostRow), with a server where that row has its warning: a 36px row of 14px grey text,
// the 14px icon 8px before the name, and the 12px New project at its end.
//
// It comes as the host is added: it makes room for itself, growing from nothing to its
// 36px over 200ms, then, once it's seen, takes focus and lights up in the blue a session's
// row lights up in once it's renamed (SidebarTab), fading back over a second. While
// hidden, it has its place but isn't seen, while the host travels to it (FlightDemo).
// Under reduced motion it neither grows nor lights up, as a renamed row doesn't, but
// still takes focus. ref is the row, for the host to travel to.
interface LandedHostRowProps {
  ref?: Ref<HTMLDivElement>;
  name: string;
  hidden?: boolean;
  onNewProject: () => void;
  onRemove: () => void;
}

export function LandedHostRow({ ref, name, hidden = false, onNewProject, onRemove }: LandedHostRowProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (ReducedMotion.now()) return undefined;
    const growing = boxRef.current?.animate([{ height: '0px' }, { height: '36px' }], { duration: 200, easing: ARRIVE });
    return () => growing?.cancel();
  }, []);

  // As SidebarTab.css lights up a renamed row: at full strength for the first 13%, then
  // fading out, easing in and out. It starts before the row is first seen, so the row
  // never shows unlit first.
  useLayoutEffect(() => {
    if (hidden) return undefined;
    buttonRef.current?.focus({ preventScroll: true });
    if (ReducedMotion.now()) return undefined;
    const glow = glowRef.current?.animate(
      [
        { opacity: 1, easing: 'ease-in-out' },
        { opacity: 1, offset: 0.13, easing: 'ease-in-out' },
        { opacity: 0 },
      ],
      { duration: 1150, fill: 'both' },
    );
    return () => glow?.cancel();
  }, [hidden]);

  function handleNewProject() {
    onNewProject();
  }

  function handleRemove() {
    onRemove();
  }

  return (
    <div ref={boxRef} className="overflow-hidden">
      <div
        ref={ref}
        data-host-row=""
        className={[
          'group/host relative flex h-9 w-full shrink-0 rounded-lg has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
          hidden ? 'invisible' : '',
        ].join(' ')}
      >
        <span ref={glowRef} aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] bg-renamed-glow opacity-0" />
        <button
          ref={buttonRef}
          type="button"
          onClick={handleNewProject}
          aria-label={`New project on ${name}`}
          className="relative flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pr-[34px] pl-2.5 text-left text-label text-muted-foreground outline-none group-hover/host:text-foreground"
        >
          <Servers size={14} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 truncate">{name}</span>
          <span className="ml-auto shrink-0 text-small">New project</span>
        </button>
        <span className="absolute inset-y-0 right-1 flex items-center">
          <HostMenu name={name} onRemove={handleRemove} />
        </span>
      </div>
    </div>
  );
}
