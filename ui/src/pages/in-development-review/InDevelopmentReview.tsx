import type { Review } from '@/lib/interfaces/Review';
import { DeveloperSwitchDemo } from './components/DeveloperSwitchDemo';
import { HiddenTabDemo } from './components/hidden-tab-demo/HiddenTabDemo';
import { SourceOnlyDemo } from './components/source-only-demo/SourceOnlyDemo';

// How Settings keeps features still being built to the people building Floqix, off for
// everyone else.
export const review: Review = {
  title: 'Features in development, kept to developers',
  intro:
    "Some features will be merged before they're finished, as GitLab merges its work in progress, for the people building Floqix rather than for everyone to try. Settings gets a tab for them in the look you picked, A from the first review: a card with a switch for each, every one off until you turn it on, and a line saying they're in early development and may not fully work yet, with no report link. The options are about who gets that tab. It's called In development here, as these are features still being built rather than experiments for people to try; Work in progress, GitLab's word, or Developer, the name of Zed's page, would do as well. The three features are only examples, from what the README lists as not built yet: turn on Board, and a Board row comes into the sidebar. Nothing here is saved, and no switch changes the app.",
  research: [
    {
      name: 'Zed',
      what: "Settings has a Developer page with Feature Flags, each with On, Off and Reset, shown only in a development build or to Zed's staff: \"non-staff users in release builds can't flip flags\". In those builds every flag is on unless switched off.",
      url: 'https://github.com/zed-industries/zed/blob/main/crates/feature_flags/src/feature_flags.rs',
    },
    {
      name: 'Element',
      what: "Its Labs tab lists features in development, a switch each, only in its development and nightly builds or with developer mode on, never in a release. The list opens: \"These features are not finalised; they may be unstable, may change, or may be dropped altogether.\"",
      url: 'https://github.com/element-hq/element-web/blob/develop/apps/web/src/components/views/settings/tabs/user/LabsUserSettingsTab.tsx',
    },
    {
      name: 'GitHub Desktop',
      what: 'No switches: its features in development are on in a development build, and in any other copy started with GITHUB_DESKTOP_PREVIEW_FEATURES=1.',
      url: 'https://github.com/desktop/desktop/blob/development/app/src/lib/feature-flag.ts',
    },
    {
      name: 'VS Code',
      what: "A setting still being built can be left out of Stable and shown only in Insiders, or be on by default only there. Its Experimental badge says the setting \"controls a new feature that is actively being developed and may be unstable\".",
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/platform/configuration/common/configurationRegistry.ts',
    },
    {
      name: 'GitLab',
      what: "Its \"wip\" (work in progress) flags let a feature built over several changes be merged while it stays \"hidden from anyone\" until it's fully implemented. They can't be on by default, and last at most four months.",
      url: 'https://docs.gitlab.com/development/feature_flags/',
    },
    {
      name: 'Chrome',
      what: 'A feature still being built is off in the code, and a developer turns it on by starting Chrome with --enable-features. Listing it on chrome://flags, under "Warning: Experimental features ahead!", is a separate step.',
      url: 'https://github.com/chromium/chromium/blob/main/docs/configuration.md#features',
    },
    {
      name: 'IntelliJ',
      what: 'Internal mode, for the people building the IDE and its plugins, comes on with a line in a properties file and adds an Internal Actions menu.',
      url: 'https://plugins.jetbrains.com/docs/intellij/enabling-internal.html',
    },
    {
      name: 'Windows',
      what: 'Developer Mode is a switch in Settings for "building, deploying, and testing apps". People who use the computer for everyday things have "no need" for it, and it asks before turning on.',
      url: 'https://learn.microsoft.com/en-us/windows/advanced-settings/developer-mode',
    },
    {
      name: 'Android',
      what: 'Developer options show only once you tap the build number seven times. Their page has a switch at its top that turns them all on or off.',
      url: 'https://developer.android.com/studio/debug/dev-options',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Only in a copy run from source',
      summary:
        "The tab shows only in a copy run from source, a developer's: npm run dev, npm start and npm run canary. An installed copy never shows it, and every feature in it stays off there, unless it's started with --in-development, to try a feature in an installer before it's released. It's the other side of the early development banner, which only an installed copy shows.",
      Demo: SourceOnlyDemo,
      pros: [
        "People who install Floqix can't reach unfinished features at all: there's no switch for them to find.",
        'Nothing to set up to start developing: your copy has the tab, and each feature stays off until you turn it on.',
        'The app already tells the two kinds of copy apart, for the early development banner and for looking for updates, so it adds no new kind of check.',
      ],
      cons: [
        'A tester with an installed copy needs the flag, typed in a terminal or added to a shortcut.',
        'What you turn on in one copy, such as your canary, stays in that copy, as each keeps its own settings.',
      ],
      basis:
        "Zed's Feature Flags and Element's Labs list, which only development builds show, and GitHub Desktop's environment variable, which turns its features in development on in any copy",
    },
    {
      letter: 'B',
      name: 'A developer switch in every copy',
      summary:
        'Every copy has a Features in development switch in the Updates tab, under Early development, off at first. Turning it on brings the In development tab in under Updates. Turning it off takes the tab away and turns every feature in it off, keeping which ones you had on for when it comes back.',
      Demo: DeveloperSwitchDemo,
      pros: [
        'Works the same in every copy, installed or not, without a terminal.',
        'One switch puts everything unfinished away at once.',
      ],
      cons: [
        'Everyone sees the switch, so curious people will turn it on: the opposite of keeping these features to developers.',
        'A row in the Updates tab that only a few people need.',
      ],
      basis: "Windows' Developer Mode, and Element's developer mode, which shows its Labs list in any build",
    },
    {
      letter: 'C',
      name: 'Hidden until you click the version seven times',
      summary:
        'No copy has the tab until you click the version in the Updates tab seven times, which counts down from the third click. Then the tab comes in under Updates, with Hide this tab at its foot, which turns every feature in it off and takes it away again.',
      Demo: HiddenTabDemo,
      pros: [
        "Works in every copy, and nobody comes across it by chance.",
        'Nothing new on screen for anyone who never clicks.',
      ],
      cons: [
        'A secret is easy to forget, and unlike anything else in the app.',
        'Anyone who reads about it can still turn on what isn\'t finished.',
      ],
      basis: "Android's Developer options, which show only after seven taps on the build number",
    },
  ],
  recommendation:
    "A. It's what Zed, Element and GitHub Desktop do: what isn't finished stays out of every release, and a development build has it, with a way in for a tester's installed copy, as GitHub Desktop's environment variable and Chrome's --enable-features give. Floqix already tells a copy run from source from an installed one, for the early development banner. B puts a switch in front of everyone, and C hides one that anyone can still learn about. One more choice for A: Zed and GitHub Desktop turn every feature in development on in a development build, where this keeps each off until you turn it on.",
  wide: true,
};
