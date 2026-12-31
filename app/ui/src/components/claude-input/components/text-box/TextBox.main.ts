// Runs in the main process (see the top of main.ts): what the text box beside it
// (TextBox.tsx) asks for that the page can't do itself: saving an image pasted into it to
// disk, through window.files (see preload.ts), transcribing what you dictate, through
// window.speech, and, through window.claude, the slash commands its menu lists and the
// models its pickers offer.
import path from 'node:path';
import { app } from 'electron';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { Attachments } from '../../lib/attachments/attachments.main.ts';
import { ModelSettings } from '../../lib/model-settings/modelSettings.main.ts';
import { ModelPicks } from '../../lib/modelPicks.main.ts';
import { ClaudeStart } from '../../lib/tab-claude-manager/claude-start/claudeStart.main.ts';
import { TabClaudeManager } from '../../lib/tab-claude-manager/tabClaudeManager.main.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { MockSpeechRecognizer } from './lib/speech-recognizer/mockSpeechRecognizer.main.ts';
import { RealSpeechRecognizer } from './lib/speech-recognizer/real-speech-recognizer/realSpeechRecognizer.main.ts';
import type { SpeechRecognizer } from './lib/speech-recognizer/speechRecognizer.main.ts';

// What transcribes what you dictate, or a mock of it, in a copy of the app started with
// --mock-speech=<words>.
const speechRecognizer: SpeechRecognizer = app.commandLine.hasSwitch('mock-speech')
  ? new MockSpeechRecognizer(app.commandLine.getSwitchValue('mock-speech'))
  : new RealSpeechRecognizer();

// Saves an image pasted into the text box, from its type and its bytes (see
// Attachments.savePastedImage), and resolves with { path, name }, where it was saved and
// its file's name, or { error }.
Bridge.handle('files:save-pasted', async (_event, type, bytes) => {
  try {
    const saved = await Attachments.savePastedImage(type, bytes);
    return { path: saved, name: path.basename(saved) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
});

// The speech model, which the page downloads once you ask for it, and is told of as it comes
// (see SpeechModel).
Bridge.handle('speech:model-status', () => speechRecognizer.modelStatus());
Bridge.handle('speech:download-model', () => speechRecognizer.downloadModel());
Bridge.handle('speech:cancel-download', () => speechRecognizer.cancelDownload());

// What you say, transcribed (see SpeechRecognizer).
Bridge.handle('speech:prepare', () => speechRecognizer.prepare());
Bridge.handle('speech:transcribe', async (_event, samples) => speechRecognizer.transcribe(samples));

// The slash commands the chat of the tab with the ID tabId has, for its menu (see
// TabClaudeManager.commandsOf), working in folder, on the host with the ID hostId, or the local
// machine when it's left out. On a host the app doesn't know, no claude could say.
Bridge.handle('claude:slash-commands', async (_event, tabId, folder, hostId) => {
  const host = hostId === undefined ? undefined : HostClients.of(hostId);
  if (hostId !== undefined && !host) return {};
  return TabClaudeManager.commandsOf(tabId, { cwd: folder, host });
});

// The model and effort level Claude Code's settings give, and the models claude offers, where
// a chat's claude works: in folder, on the host with the ID hostId, or the local machine when
// it's left out. With model, one picked for the chat, they're those claude works with then. The
// page asks as you open a chat that has no claude yet, to show them before its next message,
// and as you pick a model (see ClaudeModels): once it has one, that says what it works with
// (see TabClaude). A host the app doesn't know offers none, nor does a name that can't be a
// model's, as claude is started with it.
Bridge.handle('claude:settings', async (_event, folder, hostId, model) => {
  const host = hostId === undefined ? undefined : HostClients.of(hostId);
  if ((hostId !== undefined && !host) || ModelPicks.problemWith({ model })) return {};
  return ModelSettings.options(ClaudeStart.startForModels(folder, host, model));
});
