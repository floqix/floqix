// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a report that Claude makes of an artifact, as it wrote it in a call of
// ReportArtifactTool, checked and read as the artifact.
import path from 'node:path';
import type { CommitArtifact, PreviewArtifact, PullRequestArtifact } from '../../bridge.ts';
import type { ToolInput } from '../../interfaces/ToolInput.ts';
import type { ArtifactCheck } from './ArtifactCheck.main.ts';

export class ArtifactReport {
  // What a report that can't be shown is missing, or has wrong, for Claude to fix.
  private static readonly NOT_AN_OBJECT = 'Report what you made as an object, with its kind.';
  private static readonly NO_KIND = "kind must be 'commit', 'pull_request' or 'preview'.";
  private static readonly NO_SHA =
    'A commit needs its sha: its hash, as git printed it, in full or abbreviated to 7 characters or more, such as 3f2a9c1.';
  private static readonly NO_URL =
    'A pull request needs its url, as gh printed it, such as https://github.com/owner/repo/pull/42.';
  private static readonly NO_FILE =
    "A preview needs its file: the page's HTML file, ending in .html or .htm, as an absolute path, such as /home/me/project/.artifacts/pricing-page-three-layouts.html.";
  private static readonly NOT_A_FOLDER = "folder must be the repository's folder as an absolute path, such as /home/me/project.";

  // The end of a page's file's name: .html or .htm, in any case.
  private static readonly PAGE = /\.html?$/i;

  // A commit's hash, in full (40 characters, or 64 in a repository that uses SHA-256) or
  // abbreviated to 7 or more, as git prints it.
  private static readonly SHA = /^[0-9a-f]{7,64}$/;

  // The number in a pull request's URL: after pull/ on GitHub, merge_requests/ on
  // GitLab, pull-requests/ on Bitbucket and pullrequest/ on Azure DevOps.
  private static readonly NUMBER = /\/(?:pull|merge_requests|pull-requests|pullrequest)\/(\d+)(?:\/|$)/i;

  // The longest a title, a branch's name or a path to a folder or a file may be, in
  // characters. A longer title is truncated with an ellipsis; a branch's name is never as
  // long, as git takes at most 255 bytes, nor is a path, as no system takes one so long.
  private static readonly TITLE_MAX = 300;
  private static readonly NAME_MAX = 255;
  private static readonly PATH_MAX = 4096;

  // The control characters claude may leave in what Claude wrote, which never belong in
  // a line of text.
  private static readonly CONTROL = /[\u0000-\u001f\u007f-\u009f]/g;

  // The artifact Claude reported (input), checked and tidied: a hash in lower case, a
  // title on one line, a pull request's number read from its URL, and a preview's file as
  // an absolute path to a page. Or what's wrong with it, in words for Claude (see
  // ArtifactCheck). Fields that don't go with its kind are left out.
  static read(input: unknown): ArtifactCheck {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) return { problem: ArtifactReport.NOT_AN_OBJECT };
    // The tool's arguments, as Claude wrote them: each field is checked below before use.
    const fields = input as ToolInput;
    const title = ArtifactReport.line(fields.title, ArtifactReport.TITLE_MAX);
    const branch = ArtifactReport.line(fields.branch, ArtifactReport.NAME_MAX);
    const folder = ArtifactReport.absolutePath(fields.folder);
    if (fields.folder !== undefined && folder === undefined) return { problem: ArtifactReport.NOT_A_FOLDER };

    if (fields.kind === 'commit') {
      const sha = typeof fields.sha === 'string' ? fields.sha.trim().toLowerCase() : '';
      if (!ArtifactReport.SHA.test(sha)) return { problem: ArtifactReport.NO_SHA };
      const commit: CommitArtifact = { kind: 'commit', sha, ...(title && { title }), ...(branch && { branch }), ...(folder && { folder }) };
      return { artifact: commit };
    }
    if (fields.kind === 'pull_request') {
      const url = ArtifactReport.webUrl(fields.url);
      if (!url) return { problem: ArtifactReport.NO_URL };
      const number = ArtifactReport.numberOf(url);
      const base = ArtifactReport.line(fields.base, ArtifactReport.NAME_MAX);
      const pullRequest: PullRequestArtifact = {
        kind: 'pull_request',
        url: url.href,
        ...(number !== undefined && { number }),
        ...(title && { title }),
        ...(branch && { branch }),
        ...(base && { base }),
        ...(typeof fields.draft === 'boolean' && { draft: fields.draft }),
        ...(folder && { folder }),
      };
      return { artifact: pullRequest };
    }
    if (fields.kind === 'preview') {
      const file = ArtifactReport.pageOf(fields.file);
      if (!file) return { problem: ArtifactReport.NO_FILE };
      const preview: PreviewArtifact = { kind: 'preview', file, ...(title && { title }) };
      return { artifact: preview };
    }
    return { problem: ArtifactReport.NO_KIND };
  }

  // value's first line, without control characters or the spaces around it, truncated to
  // max characters with an ellipsis, counting an emoji as one; or undefined when it isn't
  // text, or nothing's left.
  private static line(value: unknown, max: number) {
    if (typeof value !== 'string') return undefined;
    const first = (value.split(/\r?\n/, 1)[0] ?? '').replace(ArtifactReport.CONTROL, '').trim();
    if (!first) return undefined;
    const characters = Array.from(first);
    return characters.length > max ? `${characters.slice(0, max - 1).join('').trimEnd()}…` : first;
  }

  // value as an absolute path to a page, an HTML file, by the end of its name (see PAGE),
  // or undefined when it isn't one (see absolutePath).
  private static pageOf(value: unknown) {
    const file = ArtifactReport.absolutePath(value);
    return file && ArtifactReport.PAGE.test(file) ? file : undefined;
  }

  // value as an absolute path, without the spaces around it, or undefined when it isn't
  // one. A path is taken as Linux, macOS and Windows write one, whatever the system the app
  // runs on, as claude may work on a host that runs another.
  private static absolutePath(value: unknown) {
    if (typeof value !== 'string') return undefined;
    const file = value.trim();
    // replace, unlike test, starts afresh each time with CONTROL, which is global.
    if (!file || file.length > ArtifactReport.PATH_MAX || file.replace(ArtifactReport.CONTROL, '') !== file) return undefined;
    return path.posix.isAbsolute(file) || path.win32.isAbsolute(file) ? file : undefined;
  }

  // value as a web page's URL, http or https, or undefined when it isn't one.
  private static webUrl(value: unknown) {
    if (typeof value !== 'string') return undefined;
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' || url.protocol === 'http:' ? url : undefined;
    } catch {
      return undefined;
    }
  }

  // A pull request's number, read from its URL (url; see NUMBER), or undefined when the
  // URL has none.
  private static numberOf(url: URL) {
    const digits = ArtifactReport.NUMBER.exec(url.pathname)?.[1];
    const number = digits === undefined ? NaN : Number(digits);
    return Number.isSafeInteger(number) && number > 0 ? number : undefined;
  }
}
