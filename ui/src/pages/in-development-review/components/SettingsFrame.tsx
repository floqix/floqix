import type { ReactNode } from 'react';
import { ArrowUpCircle, CodeCircle } from '@mynaui/icons-react';
import { SampleFeatures } from '@/pages/in-development-review/lib/sampleFeatures';

// The tabs on the demos' Settings page.
export type SettingsTab = 'updates' | 'in-development';

// The Settings page as the app draws it (SettingsPage), for the demos: "Settings" in the
// 21px heading, its tabs down its left, Updates and, while inDevelopment is set, In
// development under it, and beside them the open tab (open), drawn by the demo
// (children). A click on a tab reports which through onOpen.
//
// Its look is the Settings page's: it scrolls on its own, with a thin scrollbar, in the
// centre panel's column, 24px in at the sides: the heading 16px in, then 32px under it
// the tabs, 150px wide and 6px in, and 24px from them the open tab.
interface SettingsFrameProps {
  inDevelopment: boolean;
  open: SettingsTab;
  onOpen: (tab: SettingsTab) => void;
  children: ReactNode;
}

export function SettingsFrame({ inDevelopment, open, onOpen, children }: SettingsFrameProps) {
  return (
    <div className="h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="centre-column flex flex-col gap-8 px-6 pt-8 pb-12">
        <header className="px-4">
          <h1 className="text-heading text-foreground">Settings</h1>
        </header>
        <div className="flex items-start gap-6">
          <nav aria-label="Settings" className="flex w-[150px] shrink-0 flex-col gap-0.5 px-1.5">
            <TabButton
              tab="updates"
              label="Updates"
              icon={<ArrowUpCircle size={14} aria-hidden="true" />}
              open={open === 'updates'}
              onOpen={onOpen}
            />
            {inDevelopment && (
              <TabButton
                tab="in-development"
                label={SampleFeatures.TAB}
                icon={<CodeCircle size={14} aria-hidden="true" />}
                open={open === 'in-development'}
                onOpen={onOpen}
              />
            )}
          </nav>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}

// A tab in the list (tab), with its icon and its name (label): a click opens it through
// onOpen. While open (open), screen readers hear it as the current page.
//
// Its look is the Settings page's tab (SettingsTabs), drawn as the sidebar's rows are: a
// 32px row of 14px medium text 10px in, after a 14px icon, grey and darkening as you
// point at it, tinted 4% with a mouse or keyboard focus, and open, the 7% tint and
// near-black text. It fades in as it comes.
interface TabButtonProps {
  tab: SettingsTab;
  label: string;
  icon: ReactNode;
  open: boolean;
  onOpen: (tab: SettingsTab) => void;
}

function TabButton({ tab, label, icon, open, onOpen }: TabButtonProps) {
  function handleClick() {
    onOpen(tab);
  }

  return (
    <button
      type="button"
      aria-current={open ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'flex h-8 animate-in cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-label font-medium whitespace-nowrap outline-none duration-200 fade-in-0',
        open
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      {icon}
      {label}
    </button>
  );
}
