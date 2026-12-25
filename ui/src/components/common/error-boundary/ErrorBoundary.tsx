import { Component, type ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { ErrorBoundaryState } from './lib/ErrorBoundaryState';

// A small ghost button: 28px tall, 10px in at the sides, 12px text in near-black, with
// the pill it shows behind it as you point at it or focus it, a 4% near-black fill that
// grows from 4px in to the button's edges over 150ms, 7% while pressed.
const GHOST_SMALL =
  'relative isolate inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-small whitespace-nowrap text-foreground outline-none select-none transition-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// The error a crash threw, as its type and message, such as "TypeError: Cannot read
// properties of undefined", in muted grey and monospace, under what says the app
// crashed, so you can tell what went wrong. In a part's place (place="panel", see
// CrashPanel) it's cut to four lines; across the window (place="page", see CrashPage) it
// sits 8px under the line above it.
interface CrashErrorTextProps {
  error: unknown;
  place: 'panel' | 'page';
}

function CrashErrorText({ error, place }: CrashErrorTextProps) {
  if (error === undefined) return null;
  return (
    <p className={`max-w-full font-mono text-small break-words text-muted-foreground ${place === 'panel' ? 'line-clamp-4' : 'mt-2'}`}>
      {String(error)}
    </p>
  );
}

// What takes the place of a part of the app that crashed: a short message in muted grey,
// centred, with the error under it (see CrashErrorText), over Try again, which draws the
// part again (onTryAgain), and Reload, which reloads the page. The app comes through a reload
// as it was (see src/services/session-store/sessionStore.ts). It fills its place, or in
// the sidebar's (inSidebar) it's the sidebar's default width, 240px, and doesn't shrink.
interface CrashPanelProps {
  onTryAgain: () => void;
  error?: unknown;
  inSidebar?: boolean;
}

export function CrashPanel({ onTryAgain, error, inSidebar = false }: CrashPanelProps) {
  return (
    <div
      role="alert"
      className={`flex h-full min-h-0 flex-col items-center justify-center gap-3 px-6 text-center ${inSidebar ? 'w-60 shrink-0' : ''}`}
    >
      <p className="text-label text-muted-foreground">The app hit an unexpected error.</p>
      <CrashErrorText error={error} place="panel" />
      <div className="flex items-center gap-2">
        <button type="button" onClick={onTryAgain} className={DIALOG_BUTTONS_SMALL.secondary}>
          Try again
        </button>
        <button type="button" onClick={() => window.location.reload()} className={GHOST_SMALL}>
          Reload
        </button>
      </div>
    </div>
  );
}

// What takes the place of the whole page when it crashed outside the parts that have a
// CrashPanel of their own, such as in the title bar: across the window in the background
// colour, a heading saying so, centred, over a line in muted grey saying to restart the
// app, and the error under that (see CrashErrorText). On Windows, where the page draws the
// window's title bar, the window still moves by its top 36px, where the title bar was.
interface CrashPageProps {
  error: unknown;
}

export function CrashPage({ error }: CrashPageProps) {
  return (
    <div role="alert" className="relative flex h-screen items-center justify-center bg-background px-6 text-center text-foreground">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-9 [-webkit-app-region:drag]" />
      <div className="max-w-xl">
        <h1 className="text-state-heading">The app hit an unexpected error.</h1>
        <p className="mt-2 text-label text-muted-foreground">Restart the app if this keeps happening.</p>
        <CrashErrorText error={error} place="page" />
      </div>
    </div>
  );
}

// Keeps an error while drawing its children to them, so the rest of the app goes on:
// in their place it draws fallback(tryAgain, error), such as a CrashPanel, where
// tryAgain draws them again and error is what was thrown. Under npm run dev, the next hot
// reload draws them again too, as React Fast Refresh retries a part that crashed, so a
// fix shows as soon as it's saved. React reports the error itself, on the console.
interface ErrorBoundaryProps {
  fallback: (tryAgain: () => void, error: unknown) => ReactNode;
  children: ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false, error: undefined };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { failed: true, error };
  }

  tryAgain = () => this.setState({ failed: false, error: undefined });

  render() {
    return this.state.failed ? this.props.fallback(this.tryAgain, this.state.error) : this.props.children;
  }
}
