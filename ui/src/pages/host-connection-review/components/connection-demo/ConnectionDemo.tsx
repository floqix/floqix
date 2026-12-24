import type { ComponentType } from 'react';
import type { ConnectionStepsProps } from '@/pages/host-connection-review/lib/interfaces/ConnectionStepsProps';
import { MockConnection } from '@/pages/host-connection-review/lib/mockConnection';
import { AddHostDialog } from './components/AddHostDialog';
import { OutsideControls } from './components/OutsideControls';

// The demo of an option: Add a host with the option's steps in it (Steps), and beside it, or
// over it where there's no room, what happens outside the app, for you to make happen. With
// commandFirst, the command comes before the address.
interface ConnectionDemoProps {
  Steps: ComponentType<ConnectionStepsProps>;
  commandFirst?: boolean;
}

export function ConnectionDemo({ Steps, commandFirst = false }: ConnectionDemoProps) {
  const connection = MockConnection.useMockConnection();

  return (
    <div className="@container">
      <div className="flex flex-col-reverse gap-4 rounded-[12px] bg-sidebar p-4 @[760px]:flex-row @[760px]:items-start">
        <div className="min-w-0 flex-1">
          <AddHostDialog connection={connection} Steps={Steps} />
        </div>
        <div className="@[760px]:w-[240px] @[760px]:shrink-0">
          <OutsideControls connection={connection} commandFirst={commandFirst} />
        </div>
      </div>
    </div>
  );
}
