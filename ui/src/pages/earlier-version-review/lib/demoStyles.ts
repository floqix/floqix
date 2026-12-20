// Class strings that several of the review's demos share, each used whole (see "Writing
// an element's classes" in the coding-style skill).
export class DemoStyles {
  // A button drawn as a link, in 13px, as the update banner's What's new is.
  static readonly LINK =
    'shrink-0 cursor-pointer rounded-sm text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

  // The crash panel's small ghost button, as ErrorBoundary.tsx draws its Reload: 28px
  // tall, 12px near-black text, with a 4% pill behind it that grows to its edges as you
  // point at it or focus it, 7% while pressed.
  static readonly GHOST_SMALL =
    'relative isolate inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-small whitespace-nowrap text-foreground outline-none select-none transition-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:before:inset-0 motion-reduce:before:transition-none!';
}
