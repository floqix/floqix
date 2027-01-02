import { SiteAnswer } from '../siteAnswer.ts';
import type { SiteRequest } from '../siteRequest.ts';
import { DownloadMirror } from './download-mirror/downloadMirror.ts';

// downloads.claude.ai, which Anthropic's installer downloads Claude Code from: the real files,
// but that each release channel's version is the one the tests were last changed for (VERSION),
// so a new version can't fail the tests of a pull request that has nothing to do with it. The
// daily run on main has hosts get the version that's really the latest, or the stable one (see
// NEWEST_CLAUDE_CODE in .github/workflows/e2e.yml), and so finds out what a new one breaks.
export class ClaudeCodeSite extends DownloadMirror {
  private static readonly VERSION = '2.1.358';
  // Where the installer, and claude itself, ask for a channel's version.
  private static readonly CHANNEL = /^\/claude-code-releases\/(latest|stable)$/;

  constructor() {
    super('downloads.claude.ai');
  }

  override async answer(request: SiteRequest) {
    const real = process.env.NEWEST_CLAUDE_CODE === 'true' || !ClaudeCodeSite.CHANNEL.test(request.url.pathname);
    return real ? super.answer(request) : SiteAnswer.text(200, { 'content-type': 'text/plain' }, ClaudeCodeSite.VERSION);
  }
}
