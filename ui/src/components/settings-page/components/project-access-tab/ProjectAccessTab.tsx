import { SettingsCardRow } from '@/components/settings-page/components/SettingsCardRow';
import { Sessions } from '@/components/sidebar/services/sessions/sessions';
import { AccessRow } from './components/AccessRow';

// Settings' Project access tab: which project's sessions can read what was said in which
// other's, as you've allowed in a chat when Claude asked to (see RequestAccessTool in
// src/lib/app-mcp-server/), the first you allowed first, each with Revoke (AccessRow). Its
// heading says what a session can read without it. While there's none, the card says so, and
// where it comes from.
//
// Its look is the In development tab's: "Project access" in 14px medium, what it's for in 13px
// grey under it, then white rows on a card with 6px corners, each with its words on the left
// and its button on the right, and a hairline between rows (SettingsCardRow).
export function ProjectAccessTab() {
  const sessions = Sessions.useSessions();

  return (
    <section aria-label="Project access" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-label font-medium text-foreground">Project access</h2>
        <p className="text-control text-pretty text-muted-foreground">
          Claude can read what was said in the other sessions of its project. To read another project's, it asks you first, and what you
          allow holds until you revoke it here.
        </p>
      </div>
      <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
        {sessions.projectAccess.length > 0 ? (
          sessions.projectAccess.map((access, index) => (
            <AccessRow key={`${access.readerId} ${access.projectId}`} access={access} divided={index > 0} />
          ))
        ) : (
          <SettingsCardRow
            label="No access between projects"
            detail="When Claude asks to read another project's sessions and you allow it, it shows here."
          />
        )}
      </div>
    </section>
  );
}
