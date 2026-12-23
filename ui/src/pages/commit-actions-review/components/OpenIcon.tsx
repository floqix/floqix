import { Github } from '@mynaui/icons-react';
import { ActionIcon } from './ActionIcon';

// An open commit's Open on GitHub, as GitHub's mark, which opens the commit's page (url)
// in your browser. unavailable says why it can't yet (see ActionIcon).
interface OpenIconProps {
  url: string;
  unavailable?: string;
}

export function OpenIcon({ url, unavailable }: OpenIconProps) {
  function handleClick() {
    window.open(url);
  }

  return (
    <ActionIcon label="Open on GitHub" unavailable={unavailable} onClick={handleClick}>
      <Github size={14} aria-hidden="true" />
    </ActionIcon>
  );
}
