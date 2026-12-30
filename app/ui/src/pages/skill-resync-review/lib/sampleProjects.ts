import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { DemoHost } from './interfaces/DemoHost';
import type { DemoProject } from './interfaces/DemoProject';

// The projects in the demos, and where they are: most on the local machine, some in a container
// and some on an SSH host, with names that could be anyone's.
export class SampleProjects {
  private static readonly LOCAL: DemoHost = { name: 'Local machine', kind: '', where: 'on your local machine', Icon: Monitor, local: true };
  private static readonly CONTAINER: DemoHost = { name: 'devbox', kind: 'container', where: 'in the container devbox', Icon: Box, local: false };
  private static readonly SSH_HOST: DemoHost = { name: 'gpu-box', kind: 'SSH host', where: 'on the SSH host gpu-box', Icon: Servers, local: false };

  // The eight that most demos start with, by name.
  static readonly FEW: DemoProject[] = [
    SampleProjects.project('storefront'),
    SampleProjects.project('mobile-app'),
    { name: 'data-pipeline', host: SampleProjects.CONTAINER },
    SampleProjects.project('docs-site'),
    SampleProjects.project('design-system'),
    SampleProjects.project('infra'),
    SampleProjects.project('payments-api'),
    { name: 'ml-training', host: SampleProjects.SSH_HOST },
  ];

  // Those eight, and sixteen more.
  static readonly MANY: DemoProject[] = [
    ...SampleProjects.FEW,
    SampleProjects.project('admin-console'),
    SampleProjects.project('api-gateway'),
    SampleProjects.project('audit-log'),
    SampleProjects.project('auth-service'),
    SampleProjects.project('billing'),
    { name: 'data-quality', host: SampleProjects.CONTAINER },
    SampleProjects.project('email-templates'),
    { name: 'embeddings', host: SampleProjects.SSH_HOST },
    SampleProjects.project('feature-flags'),
    SampleProjects.project('image-resizer'),
    SampleProjects.project('inventory'),
    SampleProjects.project('marketing-site'),
    { name: 'recommendations', host: SampleProjects.CONTAINER },
    SampleProjects.project('search-indexer'),
    SampleProjects.project('shipping-rates'),
    SampleProjects.project('support-bot'),
  ];

  private static project(name: string): DemoProject {
    return { name, host: SampleProjects.LOCAL };
  }
}
