import { ToolbarButton } from '@/components/tasks-page/lib/toolbarButton';
import { FieldMenuLook } from './fieldMenuLook';

// A button of the Tasks page's toolbar, such as Group by (see ToolbarButton).
export class ToolbarFieldMenuLook extends FieldMenuLook {
  readonly className = ToolbarButton.LOOK;
}
