import { ClockCircle, Infinity as Always } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';

// The rows of the chevron's menu, as PermissionPrompt has them: allowing the call for the
// rest of the session (request.sessionAllow), then what claude offers to allow from now
// on (request.alwaysAllow), each on one line, cut short with an ellipsis if it's too
// wide. Choosing one answers with it (onAnswer). With icons, each has the one the
// in-card list gives it (see ChoiceList), a clock or an infinity sign, as the options
// propose; without, they're as they are today.
interface AllowMenuItemsProps {
  request: PermissionRequest;
  icons?: boolean;
  onAnswer: (decision: PermissionDecision) => void;
}

export function AllowMenuItems({ request, icons = true, onAnswer }: AllowMenuItemsProps) {
  return (
    <>
      {request.sessionAllow && (
        <DropdownMenu.Item onSelect={() => onAnswer('allow-session')} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
          {icons && <ClockCircle size={15} aria-hidden="true" />}
          <span className="min-w-0 truncate">{request.sessionAllow}</span>
        </DropdownMenu.Item>
      )}
      {request.alwaysAllow && (
        <DropdownMenu.Item onSelect={() => onAnswer('allow-always')} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
          {icons && <Always size={15} aria-hidden="true" />}
          <span className="min-w-0 truncate">{request.alwaysAllow}</span>
        </DropdownMenu.Item>
      )}
    </>
  );
}
