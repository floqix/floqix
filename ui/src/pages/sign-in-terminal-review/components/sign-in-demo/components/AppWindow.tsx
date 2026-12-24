import type { ReactNode } from 'react';

// A demo's window, a small copy of the app's: the window's grey, with the sidebar (sidebar)
// at its left, 240px wide, where there's room for it, and the centre panel beside it, with
// the chat that's open (children), or nothing. Over it comes what's open there (layers), the
// last on top. What's under an open layer takes no clicks and no keyboard, as in the app.
interface AppWindowProps {
  sidebar: ReactNode;
  layers: ReactNode[];
  children?: ReactNode;
}

export function AppWindow({ sidebar, layers, children }: AppWindowProps) {
  const open = layers.filter(Boolean);

  return (
    <div className="relative h-[800px] overflow-hidden rounded-[12px] border border-border bg-sidebar @min-[720px]:h-[700px]">
      <div inert={open.length > 0} className="flex h-full">
        <div inert className="hidden w-60 shrink-0 overflow-hidden pt-1 @min-[720px]:block">
          {sidebar}
        </div>
        <div className="m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background @min-[720px]:ml-0">{children}</div>
      </div>
      {open.map((layer, index) => (
        <div key={index} inert={index < open.length - 1} className="isolate">
          {layer}
        </div>
      ))}
    </div>
  );
}
