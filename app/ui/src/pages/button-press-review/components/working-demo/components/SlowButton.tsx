import { useEffect, useState } from 'react';
import { Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { ButtonKind } from '../../../lib/button-kind/buttonKind';
import type { PressLook } from '../../../lib/press-look/pressLook';
import { SlowHost } from '../../../lib/slowHost';
import { PressButton } from '../../PressButton';

// A black button (kind, look) whose action waits for a host (SlowHost), which takes no second click
// meanwhile. With working, such as Saving…, it says so once the wait passes 200ms, after a spinner
// and faded, as Resync all does in the app. Without, it does what the app's button does now: it
// fades at once where fades is set, as Create project does, or shows nothing, as Save does.
// onPress is called as it's clicked, and onAnswer once the host has answered.
interface SlowButtonProps {
  look: PressLook;
  kind: ButtonKind;
  label: string;
  working?: string;
  fades?: boolean;
  onPress?: () => void;
  onAnswer?: () => void;
}

export function SlowButton({ look, kind, label, working, fades = false, onPress, onAnswer }: SlowButtonProps) {
  const [waiting, setWaiting] = useState(false);
  const [slow, setSlow] = useState(false);
  const [host] = useState(() => new SlowHost());
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const saysSo = slow && working !== undefined;
  const onlyFades = waiting && fades && working === undefined;

  useEffect(() => host.forget, [host]);

  function handlePress() {
    if (waiting) return;
    setWaiting(true);
    onPress?.();
    host.ask(
      () => setSlow(true),
      () => {
        setWaiting(false);
        setSlow(false);
        onAnswer?.();
      },
    );
  }

  return (
    <PressButton look={look} kind={kind} busy={saysSo || onlyFades} onPress={handlePress}>
      {saysSo && <Spinner ref={spin} size={14} aria-hidden="true" />}
      {saysSo ? working : label}
    </PressButton>
  );
}
