import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { DemoHost } from './interfaces/DemoHost';

// Where the demos' projects can be: the local machine, a container and an SSH host, each with what
// New project says of it now.
export class SampleHosts {
  static readonly LOCAL: DemoHost = {
    name: 'Local machine',
    note: 'In Floqix · Claude can use your local machine',
    Icon: Monitor,
    title: 'New project',
    description: 'Its sessions work in its folder, as if Claude Code were started there.',
    folders: 'C:\\code\\',
    folderExample: 'C:\\code\\my-project',
    folderHint: 'A folder that is already there, such as a repository you work in.',
    local: true,
  };

  static readonly DEVBOX: DemoHost = {
    name: 'devbox',
    note: 'Container · Claude sees only the container',
    Icon: Box,
    title: 'New project on devbox',
    description: 'Its sessions run in the container on devbox, in its folder there.',
    folders: '/home/claude/',
    folderExample: '/home/claude/my-project',
    folderHint: 'Its absolute path in the container on devbox.',
  };

  static readonly GPU_BOX: DemoHost = {
    name: 'gpu-box',
    note: 'SSH host · Claude can use the whole host',
    Icon: Servers,
    title: 'New project on gpu-box',
    description: 'Its sessions run on gpu-box, as you, in its folder there.',
    folders: '/home/you/code/',
    folderExample: '/home/you/code/my-project',
    folderHint: 'Its absolute path on gpu-box, such as a repository you work in there.',
  };

  static readonly GPU_BOX_OFFLINE: DemoHost = { ...SampleHosts.GPU_BOX, offline: true };

  static readonly ONLINE: DemoHost[] = [SampleHosts.LOCAL, SampleHosts.DEVBOX, SampleHosts.GPU_BOX];

  static readonly ONE_OFFLINE: DemoHost[] = [SampleHosts.LOCAL, SampleHosts.DEVBOX, SampleHosts.GPU_BOX_OFFLINE];
}
