import type { DemoHost } from './interfaces/DemoHost';

// The hosts the review's demos start with: one in each state that matters, a kind of each,
// and one that's nearly full.
export class SampleHosts {
  static readonly ALL: DemoHost[] = [
    {
      id: 1,
      name: 'Local machine',
      kind: 'local',
      address: 'Where Floqix runs',
      status: 'connected',
      projects: ['website', 'notes'],
      sessions: [
        { id: 11, name: 'Fix the login redirect', project: 'website', state: 'working', memory: 1.4 },
        { id: 12, name: 'Draft the release notes', project: 'notes', state: 'read', memory: 0.6 },
      ],
      cpu: 34,
      memory: { used: 11.2, total: 32 },
    },
    {
      id: 2,
      name: 'build-box',
      kind: 'container',
      address: '192.168.1.20:2222',
      status: 'connected',
      projects: ['api', 'billing'],
      sessions: [
        { id: 21, name: 'Migrate to Postgres 18', project: 'api', state: 'asking', memory: 3.1 },
        { id: 22, name: 'Add rate limits', project: 'api', state: 'working', memory: 5.2 },
        { id: 23, name: 'Invoice PDF export', project: 'billing', state: 'waiting', memory: 0 },
      ],
      cpu: 88,
      memory: { used: 14.1, total: 16 },
    },
    {
      id: 3,
      name: 'gpu-01',
      kind: 'ssh',
      address: 'dev@gpu-01.internal',
      status: 'connected',
      projects: ['training'],
      sessions: [{ id: 31, name: 'Profile the data loader', project: 'training', state: 'unread', memory: 18 }],
      cpu: 22,
      memory: { used: 41, total: 128 },
    },
    {
      id: 4,
      name: 'staging',
      kind: 'ssh',
      address: 'deploy@10.0.4.12',
      status: 'offline',
      projects: ['infra'],
      sessions: [{ id: 41, name: 'Rotate the certificates', project: 'infra', state: 'read', memory: 0.8 }],
      cpu: 9,
      memory: { used: 2.4, total: 8 },
    },
    {
      id: 5,
      name: 'mini-lab',
      kind: 'container',
      address: '192.168.1.44:2222',
      status: 'signed-out',
      projects: [],
      sessions: [],
      cpu: 3,
      memory: { used: 1.1, total: 8 },
    },
  ];
}
