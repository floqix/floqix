import type { ComponentType } from 'react';
import { MessageX, Trash, Unlink, type MynaIconsProps } from '@mynaui/icons-react';

// The icons that could mark a deleted session, for the buttons under each demo to switch
// between, the recommended one first.
export class DeletedIcons {
  static readonly ALL: { name: string; Icon: ComponentType<MynaIconsProps> }[] = [
    { name: 'Chat with an x', Icon: MessageX },
    { name: 'Trash', Icon: Trash },
    { name: 'Broken link', Icon: Unlink },
  ];
}
