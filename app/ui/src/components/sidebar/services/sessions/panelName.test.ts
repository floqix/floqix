// Tests for the names of what a project's page goes back to (panelName.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Host, Tab, Task } from '../../../../lib/bridge.ts';
import { LocalMachine } from '../../../../lib/localMachine.ts';
import { PanelPages } from '../../../../lib/panel-pages/panelPages.ts';
import { SettingsPageTabs } from '../../../../lib/settings-tabs/settingsPageTabs.ts';
import type { SessionsNow } from './interfaces/SessionsNow.ts';
import { PanelName } from './panelName.ts';

const TAB: Tab = { id: 1, title: 'Fix the login page' };
const TASK: Task = { id: 4, name: 'Water the plants', description: '', status: 'none', priority: 'none', createdAt: 0 };
const NAMELESS_TASK: Task = { ...TASK, id: 5, name: '' };
const HOST: Host = { id: 2, name: 'build-box', address: 'build-box.example' };

// The sessions, with one session, two tasks and a host, and what changes has.
function sessionsWith(changes: Partial<SessionsNow>): SessionsNow {
  return {
    tabs: [TAB],
    selectedId: 1,
    projects: [],
    hosts: [HOST],
    tasks: [TASK, NAMELESS_TASK],
    taskDraft: { name: '', description: '' },
    projectAccess: [],
    page: PanelPages.CHAT,
    projectPages: [],
    settingsTab: SettingsPageTabs.UPDATES,
    ...changes,
  };
}

test("a chat goes by its session's name, and a page by its title, or the name of what it's about", () => {
  // Given
  const shown = [
    sessionsWith({}),
    sessionsWith({ page: PanelPages.SKILLS }),
    sessionsWith({ page: PanelPages.TASK, openTaskId: 4 }),
    sessionsWith({ page: PanelPages.TASK, openTaskId: 5 }),
    sessionsWith({ page: PanelPages.HOSTS }),
    sessionsWith({ page: PanelPages.HOSTS, openHostId: 2 }),
    sessionsWith({ page: PanelPages.HOSTS, openHostId: LocalMachine.ID }),
  ];

  // When
  const names = shown.map(PanelName.of);

  // Then
  assert.deepEqual(names, ['Fix the login page', 'Skills', 'Water the plants', 'Task', 'Hosts', 'build-box', 'Local machine']);
});
