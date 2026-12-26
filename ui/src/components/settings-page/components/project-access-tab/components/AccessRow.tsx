import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { SettingsCardRow } from '@/components/settings-page/components/SettingsCardRow';
import { Sessions } from '@/components/sidebar/services/sessions/sessions';
import type { ProjectAccess } from '@/lib/bridge';
import { ProjectAccessWords } from '@/lib/projectAccessWords';

// A row of Settings' Project access tab, drawn as a row of a Settings card (SettingsCardRow):
// which project's sessions can read those in which other (access), over where they run, as what
// they read goes there, in the words you allowed it by (see ProjectAccessWords), and on the
// right the small grey Revoke, which takes it back at once, with the hairline over the row
// when it follows another (divided). Screen readers hear Revoke with what it revokes.
interface AccessRowProps {
  access: ProjectAccess;
  divided: boolean;
}

export function AccessRow({ access, divided }: AccessRowProps) {
  const sessions = Sessions.useSessions();
  const words = new ProjectAccessWords(access, sessions.projects, sessions.hosts);

  function handleRevoke() {
    sessions.revokeAccess(access);
  }

  return (
    <SettingsCardRow
      divided={divided}
      label={<span className="wrap-anywhere">{words.allowed()}</span>}
      detail={<span className="wrap-anywhere">{words.whereItGoes()}</span>}
      action={
        <button type="button" aria-label={`Revoke: ${words.allowed()}`} onClick={handleRevoke} className={DIALOG_BUTTONS_SMALL.secondary}>
          Revoke
        </button>
      }
    />
  );
}
