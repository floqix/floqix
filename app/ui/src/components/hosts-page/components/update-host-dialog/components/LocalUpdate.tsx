import { useEffect } from 'react';
import { LocalSetupSteps } from '@/components/local-setup-steps/LocalSetupSteps';
import type { LocalSetupState } from '@/lib/bridge';
import { HostStatuses } from '@/services/hostStatuses';

// The update of the container on the local machine (id, its host's), once Update has started
// it (setup): the steps of getting it running again, from the latest image, with Try again on
// one that failed (onRetry). Once it's running, the app connects to it again now.
interface LocalUpdateProps {
  id: number;
  setup: LocalSetupState;
  onRetry: () => void;
}

export function LocalUpdate({ id, setup, onRetry }: LocalUpdateProps) {
  const statuses = HostStatuses.useHostStatuses();

  useEffect(() => {
    if (setup.step === 'connected') statuses.retry(id);
  }, [setup.step, statuses, id]);

  return <LocalSetupSteps setup={setup} onRetry={onRetry} />;
}
