import type { ComponentType } from 'react';
import { Check } from '@mynaui/icons-react';
import type { MynaIconsProps } from '@mynaui/icons-react';
import { CopiedCheck } from '@/components/common/copy-button/lib/copiedCheck';
import { ActionIcon } from './ActionIcon';

// An open commit's action that copies something (text), such as its hash, as an icon
// (Icon), named label. Once it has copied, a green check takes the icon's place for 1.4s,
// as on the app's CopyButton. unavailable says why it can't copy yet (see ActionIcon).
interface CopyIconProps {
  label: string;
  text: string;
  unavailable?: string;
  Icon: ComponentType<MynaIconsProps>;
}

export function CopyIcon({ label, text, unavailable, Icon }: CopyIconProps) {
  const check = CopiedCheck.useCopiedCheck();

  function handleClick() {
    window.clipboard.writeText(text).then(
      () => check.show(),
      () => {},
    );
  }

  return (
    <ActionIcon label={check.shown() ? 'Copied' : label} unavailable={unavailable} onClick={handleClick}>
      {check.shown() ? <Check size={14} aria-hidden="true" className="text-success" /> : <Icon size={14} aria-hidden="true" />}
    </ActionIcon>
  );
}
