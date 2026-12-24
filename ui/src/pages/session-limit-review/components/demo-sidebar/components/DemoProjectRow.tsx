import type { ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { UnreadCount } from '@/components/sidebar/components/UnreadCount';

// A project's row in a demo's sidebar, open over its sessions (children), drawn as the
// app's own (ProjectItem), with the option's own menu under its ⋯ (menu). It doesn't fold,
// and its + does nothing.
interface DemoProjectRowProps {
  name: string;
  path: string;
  unread: number;
  menu: ReactNode;
  children: ReactNode;
}

export function DemoProjectRow({ name, path, unread, menu, children }: DemoProjectRowProps) {
  function handleNothing() {}

  return (
    <div className="flex flex-col">
      <div className="group/project relative flex h-8 w-full shrink-0 rounded-lg has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
        <button
          type="button"
          aria-expanded
          title={path}
          onClick={handleNothing}
          className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pr-[58px] pl-2.5 text-left text-label font-medium text-muted-foreground outline-none group-hover/project:text-foreground"
        >
          <CollapseChevron open animated />
          <span className={`min-w-0 flex-1 truncate ${unread > 0 ? 'font-semibold text-foreground' : ''}`}>{name}</span>
          {unread > 0 && <UnreadCount count={unread} />}
        </button>
        <span className="absolute inset-y-0 right-1 flex items-center gap-0.5">
          <IconButton label={`New session in ${name}`} tooltip="New session" onClick={handleNothing}>
            <Plus size={14} aria-hidden="true" />
          </IconButton>
          {menu}
        </span>
      </div>
      <div className="ml-3.5 py-1">{children}</div>
    </div>
  );
}
