import onboardingPage from '../mockups/onboarding.html?raw';
import pricingPage from '../mockups/pricing.html?raw';
import settingsPage from '../mockups/settings.html?raw';
import type { DemoSession } from './interfaces/DemoSession';

// The sessions every demo's sidebar lists, as several sessions might be going at once in
// a project of yours: three have each made a preview, a mockup of a page in a file of its
// own (see mockups/), and one only made commits. The same for every option, so the
// options differ only in where a preview opens.
export class DemoSessions {
  static readonly ALL: DemoSession[] = [
    {
      id: 1,
      title: 'Pricing page redesign',
      message: 'Show me a few layouts for the pricing page before we build one.',
      askedAt: DemoSessions.minutesAgo(9),
      reply:
        "I made three layouts in one mockup: cards side by side, a comparison table, and a single plan with the others in a line under it. The switches at the top go between them, and between monthly and yearly prices.\n\nIt's in the side panel as a preview. I haven't touched the site's code yet: tell me which one you like.",
      preview: { title: 'Pricing page, three layouts', file: 'mockups/pricing.html', html: pricingPage, reportedAt: DemoSessions.minutesAgo(7) },
      commits: [],
    },
    {
      id: 2,
      title: 'New user onboarding',
      message: 'Can you mock up the onboarding checklist we talked about?',
      askedAt: DemoSessions.minutesAgo(26),
      reply:
        "Here's the checklist as a card on the home page, with the first two steps done. A click on a step ticks it, so you can see the progress bar move.\n\nOpen the preview from the side panel. I also committed the copy for each step, so the wording is ready whichever design we pick.",
      preview: { title: 'Onboarding checklist', file: 'mockups/onboarding.html', html: onboardingPage, reportedAt: DemoSessions.minutesAgo(21) },
      commits: [{ kind: 'commit', sha: 'e1d7c0a', title: 'Add the onboarding steps’ copy', branch: 'onboarding', reportedAt: DemoSessions.minutesAgo(20) }],
    },
    {
      id: 3,
      title: 'Dark mode',
      message: 'What would the Appearance settings look like in dark mode?',
      askedAt: DemoSessions.minutesAgo(48),
      reply:
        'I drew the Appearance settings in a dark theme, keeping the sections we have today. The switches work, so you can see their colours on and off.\n\nThe preview is in the side panel.',
      preview: { title: 'Appearance settings, dark', file: 'mockups/settings.html', html: settingsPage, reportedAt: DemoSessions.minutesAgo(45) },
      commits: [],
    },
    {
      id: 4,
      title: 'Fix the flaky login test',
      message: 'The login test fails every few runs. Can you find out why and fix it?',
      askedAt: DemoSessions.minutesAgo(70),
      reply:
        'It waited a fixed second for the sign-in to finish, which a slow run overshoots. It now waits for the welcome message instead. I ran it 50 times in a row and it passed every time.',
      commits: [
        { kind: 'commit', sha: 'b52f9e3', title: 'Wait for the welcome message in the login test', branch: 'fix-login-test', reportedAt: DemoSessions.minutesAgo(62) },
        { kind: 'commit', sha: '0c4a8d6', title: 'Log what the login test waits on', branch: 'fix-login-test', reportedAt: DemoSessions.minutesAgo(58) },
      ],
    },
  ];

  // The session with the ID id, or the first when there's none.
  static byId(id: number) {
    return DemoSessions.ALL.find((session) => session.id === id) ?? DemoSessions.ALL[0];
  }

  // A Date.now() time, minutes before the page opened.
  private static minutesAgo(minutes: number) {
    return Date.now() - minutes * 60_000;
  }
}
