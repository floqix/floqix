// Tests for the tool Claude asks you with for access to another project's sessions
// (requestAccessTool.main.ts), and what the chat asks you then (accessRequest.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../../services/session-store/mockSavedTabs.main.ts';
import { RequestAccessTool } from './requestAccessTool.main.ts';

// Garden, which the session on T-12 is in, on the local machine, and shop-api in a container on
// build-box, with S-5.
function twoProjects() {
  const saved = new MockSavedTabs();
  saved.addHost({ id: 1, name: 'build-box', address: 'build-box' });
  saved.addProject({ id: 2, name: 'shop-api', hostId: 1 });
  saved.addSession({ id: 5, title: 'Add rate limiting', projectId: 2 });
  return saved;
}

// The tool in the session whose ID is tabId, among the sessions in saved.
function toolIn(saved: MockSavedTabs, tabId = MockSavedTabs.ON_TASK) {
  return new RequestAccessTool(saved.allSessions(), saved.projectAccess(), tabId);
}

test("the chat asks you in the app's words, with Claude's reason marked as Claude's, and a button that doesn't say once", () => {
  // Given
  const tool = toolIn(twoProjects());

  // When
  const { permission } = tool.asks({ project: 'shop-api', reason: 'To see how the limit was chosen.' });

  // Then
  const { question, reason, subject, allowLabel } = permission ?? {};
  const expected = {
    question: 'Do you want to let the sessions in Garden read those in shop-api on build-box?',
    reason: 'Garden is on your local machine. This holds until you revoke it in Settings.',
    subject: "Claude's reason: To see how the limit was chosen.",
    allowLabel: 'Allow',
  };
  assert.deepEqual({ question, reason, subject, allowLabel }, expected);
});

test("a session in a container has you told that what it reads goes there", () => {
  // Given
  const tool = toolIn(twoProjects(), 5);

  // When
  const { permission } = tool.asks({ project: 'No project', reason: 'To see the plan.' });

  // Then
  assert.deepEqual([permission?.question, permission?.reason], [
    'Do you want to let the sessions in shop-api read those in no project?',
    'shop-api is in the container build-box, so what its sessions read goes there. This holds until you revoke it in Settings.',
  ]);
});

test('your Allow lets the sessions in the one project read those in the other', () => {
  // Given
  const saved = twoProjects();
  const { permission } = toolIn(saved).asks({ project: 'shop-api', reason: 'To see how the limit was chosen.' });

  // When
  permission?.allowed();

  // Then
  assert.deepEqual(saved.saved.projectAccess, [{ readerId: 1, projectId: 2 }]);
});

test('it holds for the project you were asked about, whatever takes its name before you answer', () => {
  // Given
  const saved = twoProjects();
  const { permission } = toolIn(saved).asks({ project: 'shop-api', reason: 'To see how the limit was chosen.' });
  saved.saved = { ...saved.saved, projects: saved.saved.projects.map((project) => (project.id === 2 ? { ...project, name: 'shop' } : project)) };
  saved.addProject({ id: 3, name: 'shop-api' });

  // When
  permission?.allowed();

  // Then
  assert.deepEqual(saved.saved.projectAccess, [{ readerId: 1, projectId: 2 }]);
});

test("once you've allowed it, there's nothing to ask, and Claude is told it can read them", () => {
  // Given
  const saved = twoProjects();
  saved.projectAccess().allow(1, 2);
  const input = { project: 'shop-api', reason: 'To see how the limit was chosen.' };
  const tool = toolIn(saved);

  // When
  const answer = { asks: tool.asks(input).permission, ...tool.call(input) };

  // Then
  assert.deepEqual(answer, { asks: undefined, text: 'This session can read those in shop-api | container on build-box. read_session reads one by its ID.' });
});

test("a call that Claude Code made without asking you changes nothing, and says so", () => {
  // Given
  const saved = twoProjects();

  // When
  const answer = toolIn(saved).call({ project: 'shop-api', reason: 'To see how the limit was chosen.' });

  // Then
  assert.deepEqual(
    { isError: answer.isError, told: answer.text.startsWith("The user wasn't asked, so nothing has changed"), access: saved.saved.projectAccess },
    { isError: true, told: true, access: undefined },
  );
});

test("you aren't asked for what can't be given, and Claude is told why", () => {
  // Given
  const tool = toolIn(twoProjects());
  const inputs = [{ reason: 'To see it.' }, { project: 'shop-api' }, { project: 'shop', reason: 'To see it.' }];

  // When
  const answers = inputs.map((input) => ({ asks: tool.asks(input).permission, ...tool.call(input) }));

  // Then
  assert.deepEqual(answers, [
    { asks: undefined, text: 'Give the project whose sessions to read, by its name. list_sessions lists them all.', isError: true },
    { asks: undefined, text: 'Give the reason you need to read them, for the user to decide by.', isError: true },
    {
      asks: undefined,
      text: "No project is called shop. These are the projects, each with its machine:\nNo project | the user's local machine\nGarden | the user's local machine\nshop-api | container on build-box",
      isError: true,
    },
  ]);
});
