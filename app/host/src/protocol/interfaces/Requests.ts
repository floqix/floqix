import type { Empty } from './Empty.ts';
import type { FileTexts } from './FileTexts.ts';
import type { BusEventList } from './BusEventList.ts';
import type { ClaudeProgram } from './ClaudeProgram.ts';
import type { CopiesToLoad } from './CopiesToLoad.ts';
import type { CopyVersion } from './CopyVersion.ts';
import type { CustomizationsToLoad } from './CustomizationsToLoad.ts';
import type { FloqixFolderContents } from './FloqixFolderContents.ts';
import type { FolderCopy } from './FolderCopy.ts';
import type { FoundCopies } from './FoundCopies.ts';
import type { HealthReport } from './HealthReport.ts';
import type { MadeWorktree } from './MadeWorktree.ts';
import type { McpServerCopy } from './McpServerCopy.ts';
import type { PageResponse } from './PageResponse.ts';
import type { PreviewPage } from './PreviewPage.ts';
import type { ProcessInfo } from './ProcessInfo.ts';
import type { ProcessState } from './ProcessState.ts';
import type { StartedProcess } from './StartedProcess.ts';
import type { TextFile } from './TextFile.ts';

// Each request, by its method: what it takes (params) and what it answers (result).
export interface Requests {
  // Says which protocol the app speaks (see Protocol.VERSION), and the kind of host it
  // expects (kind): 'container', 'ssh-host' or 'local-machine' (see Protocol.HOST_KINDS),
  // which the server rejects when it runs on the other. It comes before any other request.
  // An app from before that leaves kind out, and a server from before that ignores it. The
  // answer has the server's own version, whether it can update itself (updatesItself, see
  // update), and whether it keeps copies of your skills and plugins for claude to start with
  // (keepsCopies, see missingCopies). One that can't do either leaves that out, as one from before
  // it does. It also says that it starts claude with the copies in a project's .floqix folder
  // (loadsCopies), which an app up to version 1.12.0 asks for.
  hello: {
    params: { protocol: number; kind?: string };
    result: { protocol: number; version?: string; updatesItself?: boolean; keepsCopies?: boolean; loadsCopies?: boolean };
  };
  // Starts claude with args in the folder cwd, or without one, in the home folder of the
  // user the server runs as, as a new process with the given name. The connection gets its
  // events from the first on, as if it had attached. With links, each page that claude
  // opens in a browser comes as an event, for the app to open on the local machine, where
  // you are. With plugin, claude starts with the app's own plugin too, whose folder on the
  // local machine it can't reach: the text of each of the plugin's files, by its path in that
  // folder. With customizations, it starts with your skills, plugins and MCP servers that they
  // name, but for a skill or a plugin that the host has no copy of (see missingCopies), and a skill
  // or an MCP server that claude has there anyway by that name (see OwnCustomizations). A server
  // from before either ignores it, so Protocol.VERSION didn't change for them. On the local
  // machine, the app also gives the claude to run (claude), its program and the environment it runs
  // in, as the app finds them. A server anywhere else rejects that. An app up to version 1.12.0
  // gives copies in place of customizations, for claude to start with those in its project's
  // .floqix folder that they name (see FloqixFolder.argsToLoad).
  start: {
    params: {
      process: string;
      args: string[];
      cwd?: string;
      links?: boolean;
      plugin?: FileTexts;
      customizations?: CustomizationsToLoad;
      copies?: CopiesToLoad;
      claude?: ClaudeProgram;
    };
    result: StartedProcess;
  };
  // Installs Claude Code where the server runs, for the user it runs as, with Anthropic's own
  // installer (see RealClaudeInstaller), as a new process with the given name. The connection
  // gets its events as it does claude's: what the installer prints, and its end, with code 0
  // once claude can start. A server from before this has no such method, which its answer
  // says.
  install: { params: { process: string }; result: ProcessState };
  // Sends the connection the process's events after the one whose sequence number is
  // after: those it has had at once, just after the answer, and then each as it comes.
  attach: { params: { process: string; after: number }; result: ProcessState };
  // Stops sending the connection the process's events.
  detach: { params: { process: string }; result: Empty };
  // Writes data to the process's input. input is its sequence number, one more than that
  // of the last written. An input already written is skipped, as the app sends again what
  // it isn't sure arrived. With message, data is a message to Claude, which goes to it through
  // the server's event bus (see MessageReceivedEvent), in its turn all the same. A server from
  // before that ignores message and writes data at once, so Protocol.VERSION didn't change for
  // it.
  write: { params: { process: string; input: number; data: string; message?: boolean }; result: Empty };
  // Ends the process's input, with the sequence number input (see write).
  end: { params: { process: string; input: number }; result: Empty };
  // Sends the process a signal: 'SIGINT', 'SIGTERM' or 'SIGKILL' (see Protocol.SIGNALS),
  // SIGTERM unless another is given.
  kill: { params: { process: string; signal?: string }; result: Empty };
  // Takes a page (url) that the process opens in a browser, for the app to open, as an
  // event of the process. host-server open-link sends it, which claude runs as its browser.
  openLink: { params: { process: string; url: string }; result: Empty };
  // Goes to url for the browser on the local machine, which a page that the process
  // opened redirected there: the page's OAuth callback, on localhost on this side, where
  // the process waits (see BrowserLinks). Answers with the process's response, once it has
  // come.
  visit: { params: { process: string; url: string }; result: PageResponse };
  // A page Claude made for you to look at, by its file, an absolute path on this host, as
  // the file holds it now (see PreviewPages). A server from before it could read one
  // rejects this as a method it doesn't have, which tells the app that it needs updating.
  previewPage: { params: { file: string }; result: PreviewPage };
  // What's at folder, an absolute path, which New project asks of a project's folder on an
  // SSH host before it adds the project, as claude can't start in one that isn't there (see
  // ProjectFolder). A server from before it could say rejects this as a method it doesn't
  // have, so Protocol.VERSION didn't change for it, and the app then takes the folder as
  // typed, as it did before. What it found is folder, file or nothing.
  checkFolder: { params: { folder: string }; result: { found: string } };
  // What a file that Claude asks to write holds now, as text, for the app to show you what
  // Claude would change in it before you answer (see TextFiles): file, as Claude's tool call
  // names it, by its absolute path or by one from folder, an absolute path, where Claude works,
  // or from the home folder when it was given none. A server from before that rejects it as a
  // method it doesn't have, so Protocol.VERSION didn't change for it, and the app then shows
  // Claude's version of the file with nothing to compare it with, and says why.
  readTextFile: { params: { file: string; folder?: string }; result: TextFile };
  // Makes the git worktree for a fork of the session that works in folder, an absolute path,
  // or none when folder isn't in a git repository (see Worktrees.make). Answers once git is
  // done.
  makeWorktree: { params: { folder: string }; result: MadeWorktree };
  // Removes the worktree of the fork that worked in folder, an absolute path, as its session
  // is deleted (see Worktrees.remove). Answers once git is done.
  removeWorktree: { params: { folder: string }; result: Empty };
  // Which of copies, versions of skills and plugins of yours, the host has no copy of (see
  // CopiesFolder), or not as it was written, for the app to send them before it starts a claude with
  // them. A server from before that says nothing of it in hello, so Protocol.VERSION didn't change
  // for it, and the app then starts claude without your skills, plugins and MCP servers, and says that
  // the host needs updating.
  missingCopies: { params: { copies: CopyVersion[] }; result: { missing: CopyVersion[] } };
  // Writes a copy of a skill or a plugin on the host, which a claude can start with from then on.
  // Answers once it's written. A server that has missingCopies has this too.
  writeCopy: { params: FolderCopy; result: Empty };
  // Takes what an app up to version 1.12.0 copied to the .floqix folder of the project in folder, an
  // absolute path, out of it, for the app whose ID is app, with the folder itself once it has nothing
  // else (see FloqixFolder.clear), and answers once it has. It leaves the folder alone while a claude
  // runs that was started with copies there, until the app asks again. A server that has
  // missingCopies has this too.
  clearFloqixFolder: { params: { folder: string; app: string }; result: Empty };
  // The four from here to floqixFolderCopies are for an app of version 1.11.0 or 1.12.0, which keeps
  // copies of your skills, plugins and MCP servers in each project's folder: a host can be updated
  // before the app is.
  //
  // Makes the .floqix folder of the project in folder, an absolute path, unless it's there
  // already, and answers with what it has copies of (see FloqixFolder), going by those that the app
  // that asks has there, whose ID is app, here and in the three below (see CopyRecords). An app of
  // version 1.11.0 gives none, and is answered with all that Floqix has written there.
  floqixFolder: { params: { folder: string; app?: string }; result: FloqixFolderContents };
  // Writes copies of skills, plugins and MCP servers in the .floqix folder of the project in
  // folder, an absolute path, each in place of the one there by its name. Answers once they're
  // written.
  copyToFloqixFolder: { params: { folder: string; app?: string; skills: FolderCopy[]; plugins: FolderCopy[]; mcpServers: McpServerCopy[] }; result: Empty };
  // Deletes the copies in that folder whose IDs are in ids, as they've been turned off in the
  // project, but for one that another app has there too, and for a plugin that a claude which still
  // runs was started with (see FloqixFolder.remove), which the app asks for again later.
  removeFromFloqixFolder: { params: { folder: string; app: string; ids: string[] }; result: Empty };
  // How each copy in that folder whose ID is in ids is now, for the app to tell which are the same
  // as yours, or that the project's own folder isn't there (see FloqixFolder.copies). It only
  // reads, so a project without the .floqix folder has no copies.
  floqixFolderCopies: { params: { folder: string; app?: string; ids: string[] }; result: FoundCopies };
  // How the host is, as its health checks last found (see HostHealth), without a report while
  // they haven't found anything yet. The checks run over and over from the first time the
  // connection asks until it closes. With now, they run before this is answered, as something
  // there has just gone wrong, or been put right. On the local machine, the app also gives the
  // claude to check (claude), as it does with start. A server from before that rejects it as a
  // method it doesn't have, so Protocol.VERSION didn't change for it, and the app then knows
  // only whether it's connected.
  health: { params: { now?: boolean; claude?: ClaudeProgram }; result: { report?: HealthReport } };
  // The newest events that the server's event bus has received, up to limit of them (see
  // BusEventStore), without a list when the app has it already: when seen is its revision. A
  // server from before that rejects it as a method it doesn't have, so Protocol.VERSION didn't
  // change for it, and the app then lists none of that host's events.
  busEvents: { params: { limit: number; seen?: string }; result: { list?: BusEventList } };
  // Updates the server to the latest version, in place of the one that runs (see
  // HostServerUpdater). Once that's installed, it answers with which version it is, and then
  // restarts, which ends every process. When it can't install it, it says why, and goes on as it
  // was. A server from before that rejects it as a method it doesn't have, so Protocol.VERSION
  // didn't change for it, and the app then shows the command to update it with.
  update: { params: Empty; result: { version: string } };
  // Every process the server has a record of, running or ended, the oldest first.
  list: { params: Empty; result: { processes: ProcessInfo[] } };
  // Deletes the record of a process that has ended.
  forget: { params: { process: string }; result: Empty };
  // Proves that this host knows the one-time pairing code the app's command gave it for
  // the app's key (key, as the command has it), for the app's nonce, with a proof tied to
  // the SSH server's host key (see PairingCodes), and spends the code. It answers with the
  // user claude runs as too, which on an SSH host is whoever ran the command. A server from
  // before that leaves it out.
  pair: { params: { key: string; nonce: string }; result: { proof: string; user: string } };
}
