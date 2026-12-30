import type { DemoProject } from './interfaces/DemoProject';
import { SampleLibrary } from './library/sampleLibrary';
import { SampleHosts } from './sampleHosts';

// The projects in the demos, with names that could be anyone's: the new one, half filled in as you
// might have it, the two whose settings you change, and those that a project can start the same as.
export class SampleProjects {
  // What Browse… picks in a demo, which can't open the system's folder picker.
  static readonly BROWSED = 'booking-app';

  static readonly EMPTY: DemoProject = { name: '', folder: '', host: SampleHosts.LOCAL, picks: [] };

  static readonly NEW: DemoProject = {
    name: SampleProjects.BROWSED,
    folder: `${SampleHosts.LOCAL.folders}${SampleProjects.BROWSED}`,
    host: SampleHosts.LOCAL,
    picks: SampleLibrary.ids('code-review', 'component-tests', 'issue-tracker'),
  };

  // The same, by someone with more to pick from, who picks more.
  static readonly NEW_FROM_MANY: DemoProject = {
    ...SampleProjects.NEW,
    picks: SampleLibrary.ids('code-review', 'component-tests', 'pull-requests', 'secret-scan', 'write-docs', 'issue-tracker'),
  };

  static readonly STOREFRONT: DemoProject = {
    name: 'storefront',
    folder: `${SampleHosts.LOCAL.folders}storefront`,
    host: SampleHosts.LOCAL,
    picks: SampleLibrary.ids('accessibility-check', 'code-review', 'component-tests', 'release-notes', 'browser', 'issue-tracker', 'release-tools'),
    ownSkills: ['deploy', 'seed-data'],
  };

  static readonly ML_TRAINING: DemoProject = {
    name: 'ml-training',
    folder: `${SampleHosts.GPU_BOX.folders}ml-training`,
    host: SampleHosts.GPU_BOX_OFFLINE,
    picks: SampleLibrary.ids('code-review', 'data-checks', 'write-docs', 'error-reports'),
  };

  // Those that a project can start the same as, the one you made last first.
  static readonly OTHERS: DemoProject[] = [
    SampleProjects.STOREFRONT,
    {
      name: 'mobile-app',
      folder: `${SampleHosts.LOCAL.folders}mobile-app`,
      host: SampleHosts.LOCAL,
      picks: SampleLibrary.ids('code-review', 'component-tests', 'performance-budget', 'error-reports', 'issue-tracker', 'test-runner'),
    },
    {
      name: 'data-pipeline',
      folder: `${SampleHosts.DEVBOX.folders}data-pipeline`,
      host: SampleHosts.DEVBOX,
      picks: SampleLibrary.ids('code-review', 'data-checks', 'db-migrations', 'infra-plan', 'error-reports'),
    },
    {
      name: 'docs-site',
      folder: `${SampleHosts.LOCAL.folders}docs-site`,
      host: SampleHosts.LOCAL,
      picks: SampleLibrary.ids('accessibility-check', 'brand-voice', 'write-docs', 'browser'),
    },
  ];
}
