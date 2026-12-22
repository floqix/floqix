import type { PullRequestArtifact } from '@/lib/bridge';
import type { DemoCommit } from './interfaces/DemoCommit';

// What Claude made in the session every demo shows, as the side panel lists it: you asked
// Claude to send people back where they were after signing in, and open a pull request;
// it committed the fix and a test, opened #128, fixed the lint check that failed, and
// then, as the review asked, kept what people type in a form when their session runs out.
// The messages are as Claude writes them, and as git keeps them: the title on the first
// line, a blank line, then the body, its lines wrapped at 72 characters, ending in the
// trailer Claude Code adds.
export class SampleCommits {
  private static readonly BRANCH = 'fix-sign-in-redirect';
  private static readonly TRAILER = 'Co-Authored-By: Claude <noreply@anthropic.com>';
  private static readonly NUMBER = 128;

  // The pull request as the session's text names it. It's put together from its number,
  // as the build's colour check takes a hash and three digits written out for a colour.
  static readonly PULL_REQUEST_NAME = `#${SampleCommits.NUMBER}`;

  // The commits, the newest first, as the panel lists them.
  static readonly COMMITS: DemoCommit[] = [
    {
      sha: '7c41d2b9e05a3f8c6d1b4e7a2f9c0d3e8b5a6f17',
      branch: SampleCommits.BRANCH,
      time: '11:24',
      message: [
        'Keep what someone typed in a form when their session runs out, and put it back after they sign in again',
        '',
        'A session that ran out while someone filled in a form sent them to the',
        'sign-in page as soon as they pressed Save, and what they had typed was',
        'lost: the redirect brought them back to an empty form.',
        '',
        'Now, when a save is turned away because the session ran out:',
        '',
        "- the form's fields are kept in the page's sessionStorage, under the",
        "  form's address, before the sign-in page opens;",
        "- once they're signed in, the redirect brings them back, and the form",
        '  fills itself in from what was kept, then forgets it;',
        "- a file someone picked can't be kept this way, as a browser won't let",
        '  a page pick a file for them, so the form says which to pick again.',
        '',
        'Nothing is kept for a form marked data-sensitive, such as the password',
        'and payment forms, so nothing typed there stays in the browser.',
        '',
        `The review on ${SampleCommits.PULL_REQUEST_NAME} asked for this, as the redirect alone brought people`,
        'back to a form they had to fill in again.',
        '',
        SampleCommits.TRAILER,
      ].join('\n'),
    },
    {
      sha: 'e09c5a8d27f14b6e93c0a5d8f2b7e1c4a9d6f308',
      branch: SampleCommits.BRANCH,
      time: '11:06',
      message: ['Remove an import the redirect no longer uses', '', SampleCommits.TRAILER].join('\n'),
    },
    {
      sha: 'b71e04d6a3c98f2e5b0d7a14c6e9f3b8d2a5c701',
      branch: SampleCommits.BRANCH,
      time: '10:51',
      message: [
        'Test the redirect after signing in',
        '',
        '- An address on this site is followed once someone has signed in.',
        '- An address on another site, or one written as //host, is ignored,',
        '  and the redirect goes to the home page, as it did before.',
        '- With no ?next= at all, it goes to the home page.',
        '',
        SampleCommits.TRAILER,
      ].join('\n'),
    },
    {
      sha: '3f2a9c1e4b7d08a5f6c3e2d1b0a9f8e7d6c5b4a3',
      branch: SampleCommits.BRANCH,
      time: '10:42',
      message: [
        'Send people back where they were after signing in',
        '',
        'Signing in always landed people on the home page: the sign-in page was',
        'opened without the address they came from, so the redirect after it',
        'had nowhere else to send them.',
        '',
        'The sign-in page now takes that address as ?next=, and the redirect',
        "sends people there once they're signed in. It only follows an address",
        "on this site, so a link can't use it to send someone elsewhere.",
        '',
        SampleCommits.TRAILER,
      ].join('\n'),
    },
  ];

  // The pull request Claude opened, as it reported it, at 10:58 today.
  static readonly PULL_REQUEST: PullRequestArtifact & { reportedAt: number } = {
    kind: 'pull_request',
    url: `https://github.com/example/shop/pull/${SampleCommits.NUMBER}`,
    number: SampleCommits.NUMBER,
    title: 'Send people back where they were after signing in',
    branch: SampleCommits.BRANCH,
    base: 'main',
    reportedAt: new Date().setHours(10, 58, 0, 0),
  };
}
