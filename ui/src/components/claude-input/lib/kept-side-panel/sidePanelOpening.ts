// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { Artifact } from '../../../../lib/bridge.ts';
import type { ChatUiState } from '../../../../lib/interfaces/ChatUiState.ts';
import { ChatArtifacts } from '../chatArtifacts.ts';

// Whether a chat's side panel is open, as the chat keeps it: 'open', 'closed' once you've
// closed it, or undefined until it first opens, as every chat's panel starts closed when
// the app opens (see ChatUiState).
type SidePanelState = ChatUiState['sidePanel'] | undefined;

// How a chat's side panel opens and closes (see ChatSidePanel): as you open and close it,
// with its button or Ctrl+Shift+B, and, as the user picked from a design review, by itself
// as a new commit, pull request or preview Claude reports in the chat arrives, until you
// close it. Once you have, it stays as you left it, and what Claude makes after that waits
// in it.
export class SidePanelOpening {
  // Whether the panel (panel) is open.
  static isOpen(panel: SidePanelState) {
    return panel === 'open';
  }

  // The panel (panel) once you open or close it: closed by you once it was open, and open
  // otherwise.
  static toggled(panel: SidePanelState): SidePanelState {
    return panel === 'open' ? 'closed' : 'open';
  }

  // The panel (panel) once Claude reports something (reported) in a chat whose artifacts
  // were artifacts: open, when it's a commit, pull request or preview the chat didn't have
  // and you haven't closed the panel, and as it was otherwise.
  static withReport(panel: SidePanelState, artifacts: Artifact[], reported: Artifact): SidePanelState {
    if (panel === 'closed' || ChatArtifacts.has(artifacts, reported)) return panel;
    return 'open';
  }
}
