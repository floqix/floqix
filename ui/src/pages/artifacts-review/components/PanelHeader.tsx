// The top of the side panel in the demos: its title, Artifacts, and under it what Claude
// has made in the chat, counted, such as "3 commits · 1 pull request", or "Nothing yet".
//
// Its look: as a side panel's title is drawn (see SidePanel), 15px semibold with a 12px
// grey line under it, 16px in, and clear of the panel's button at the right.
interface PanelHeaderProps {
  commits: number;
  pullRequests: number;
}

// count things named name, as "1 commit" or "3 commits", or nothing for none.
function counted(count: number, name: string) {
  if (count === 0) return '';
  return `${count} ${name}${count === 1 ? '' : 's'}`;
}

export function PanelHeader({ commits, pullRequests }: PanelHeaderProps) {
  const made = [counted(commits, 'commit'), counted(pullRequests, 'pull request')].filter(Boolean).join(' · ');
  return (
    <header className="flex shrink-0 flex-col pt-2.5 pr-12 pb-3 pl-4">
      <h2 className="text-subtitle text-foreground">Artifacts</h2>
      <p className="text-small text-muted-foreground">{made || 'Nothing yet'}</p>
    </header>
  );
}
