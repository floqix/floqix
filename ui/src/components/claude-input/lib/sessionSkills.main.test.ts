// Tests for how a chat's claude gets the skills installed in its session
// (sessionSkills.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ClaudeCommand } from '../claudeCommand.main.ts';
import { SessionSkills } from './sessionSkills.main.ts';

// What the tests read of a line claude prints.
type Message = {
  type?: string;
  subtype?: string;
  commands?: { name?: string }[];
  response?: { subtype?: string; request_id?: string; response?: Reply };
};

// What the tests read of claude's answer to a control request: the commands it loaded,
// skills among them, for initialize; the skills it loaded, for reload_skills; and the
// settings it applies, for get_settings.
type Reply = {
  commands?: { name?: string }[];
  skills?: { name?: string }[];
  effective?: { permissions?: { additionalDirectories?: string[] } };
};

// A folder for one test, deleted after it, with a space in its name, as the app's data
// folder can have one.
function tempFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'session skills '));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

// Makes a skill's folder at folder, whose SKILL.md names it name, with a file beside it.
function makeSkill(folder: string, name = path.basename(folder)) {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'SKILL.md'), `---\nname: ${name}\ndescription: A skill for the tests.\n---\n\nSay hi.\n`);
  fs.writeFileSync(path.join(folder, 'notes.md'), 'Notes.\n');
  return folder;
}

// Where the links in a chat folder are.
function linksFolder(chat: string) {
  return path.join(chat, '.claude', 'skills');
}

// The links in a chat folder, by name, each with the folder it leads to.
function linksOf(chat: string) {
  const links = linksFolder(chat);
  if (!fs.existsSync(links)) return {};
  return Object.fromEntries(
    fs
      .readdirSync(links)
      .sort()
      .map((name) => [name, path.resolve(links, fs.readlinkSync(path.join(links, name)))]),
  );
}

// Whether a skill's folder still has its files.
function isWhole(folder: string) {
  return fs.existsSync(path.join(folder, 'SKILL.md')) && fs.existsSync(path.join(folder, 'notes.md'));
}

const byName = (a: string, b: string) => a.localeCompare(b);

// Two skills, pdf and docx, in folders far apart, and a chat folder with neither linked.
function twoApart(t: TestContext) {
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'library', 'pdf'));
  const docx = makeSkill(path.join(root, 'elsewhere', 'docx'));
  const chat = path.join(root, 'chat-skills', '1');
  return { pdf, docx, chat };
}

// Two skills, pdf and docx, both linked into a chat folder.
function twoLinked(t: TestContext) {
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'library', 'pdf'));
  const docx = makeSkill(path.join(root, 'library', 'docx'));
  const chat = path.join(root, 'chat-skills', '1');
  SessionSkills.sync(chat, [pdf, docx]);
  return { pdf, docx, chat };
}

// A skill, pdf, and a chat folder it isn't linked into yet.
function oneSkill(t: TestContext) {
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'library', 'pdf'));
  const chat = path.join(root, 'chat-skills', '1');
  return { pdf, chat };
}

// A skill, pdf, linked into a chat folder.
function oneLinked(t: TestContext) {
  const { pdf, chat } = oneSkill(t);
  SessionSkills.sync(chat, [pdf]);
  return { pdf, chat };
}

// A skill, pdf, that was linked into a chat folder that has since been deleted.
function deletedChat(t: TestContext) {
  const { pdf, chat } = oneLinked(t);
  SessionSkills.remove(chat);
  return { pdf, chat };
}

// What a chat may be saved with that isn't a skill's folder: one without a SKILL.md, one
// that's gone, a relative path, and no path, in a list; and two chat folders, one for that
// list, and one for what's no list at all.
function noSkills(t: TestContext) {
  const root = tempFolder(t);
  const plain = path.join(root, 'plain');
  fs.mkdirSync(plain);
  const folders = [plain, path.join(root, 'gone'), path.join('relative', 'pdf'), 7, null];
  return { folders, chats: [path.join(root, 'chat-skills', '1'), path.join(root, 'chat-skills', '2')] };
}

// Two skills' folders, A to Z, and the settings that give claude them to read.
function skillFolders() {
  const folders = [path.resolve('library', 'docx'), path.resolve('library', 'pdf')];
  return { folders, settings: { permissions: { additionalDirectories: folders } } };
}

test("linking a chat's skills says its links changed", (t) => {
  // Given
  const { pdf, docx, chat } = twoApart(t);

  // When
  const changed = SessionSkills.sync(chat, [pdf, docx]);

  // Then
  assert.equal(changed, true);
});

test("a chat's skills are linked into its skills folder, each named for its own folder", (t) => {
  // Given
  const { pdf, docx, chat } = twoApart(t);

  // When
  SessionSkills.sync(chat, [pdf, docx]);

  // Then
  assert.deepEqual(linksOf(chat), { docx, pdf });
});

test("a skill's files are read through its link", (t) => {
  // Given
  const { pdf, docx, chat } = twoApart(t);
  SessionSkills.sync(chat, [pdf, docx]);

  // When
  // A link leads to the skill's files, which stay in its folder.
  const notes = fs.readFileSync(path.join(linksFolder(chat), 'pdf', 'notes.md'), 'utf8');

  // Then
  assert.equal(notes, 'Notes.\n');
});

test('the skills linked into a chat are their folders, A to Z', (t) => {
  // Given
  const { pdf, docx, chat } = twoApart(t);
  SessionSkills.sync(chat, [pdf, docx]);

  // When
  const linked = SessionSkills.linked(chat);

  // Then
  assert.deepEqual(linked, [docx, pdf].sort(byName));
});

test('uninstalling a skill takes its link away', (t) => {
  // Given
  const { pdf, chat } = twoLinked(t);

  // When
  // The links left once docx is uninstalled, and once pdf is too.
  const left = [[pdf], undefined].map((skills) => {
    SessionSkills.sync(chat, skills);
    return linksOf(chat);
  });

  // Then
  assert.deepEqual(left, [{ pdf }, {}]);
});

test('uninstalling a skill says the links changed', (t) => {
  // Given
  const { pdf, chat } = twoLinked(t);

  // When
  // Once docx is uninstalled, and once pdf is too.
  const changed = [[pdf], undefined].map((skills) => SessionSkills.sync(chat, skills));

  // Then
  assert.deepEqual(changed, [true, true]);
});

test('uninstalling a skill leaves its folder as it was', (t) => {
  // Given
  const { pdf, docx, chat } = twoLinked(t);

  // When
  SessionSkills.sync(chat, [pdf]);
  SessionSkills.sync(chat, undefined);

  // Then
  assert.deepEqual([pdf, docx].map(isWhole), [true, true]);
});

test('a chat saved with the same skills as before changes nothing', (t) => {
  // Given
  const { pdf, chat } = oneSkill(t);

  // When
  // Saved with pdf, then with pdf again, then with pdf twice.
  const changed = [[pdf], [pdf], [pdf, pdf]].map((skills) => SessionSkills.sync(chat, skills));

  // Then
  assert.deepEqual(changed, [true, false, false]);
});

test('a chat saved with the same skills as before keeps its links', (t) => {
  // Given
  const { pdf, chat } = oneSkill(t);

  // When
  for (const skills of [[pdf], [pdf], [pdf, pdf]]) SessionSkills.sync(chat, skills);

  // Then
  assert.deepEqual(linksOf(chat), { pdf });
});

test("what isn't a skill's folder isn't linked: one without a SKILL.md, one that's gone, a relative path, or no path", (t) => {
  // Given
  const { folders, chats } = noSkills(t);

  // When
  SessionSkills.sync(chats[0], folders);
  SessionSkills.sync(chats[1], 'not a list');

  // Then
  assert.deepEqual(chats.map(linksOf), [{}, {}]);
});

test("a chat saved with what isn't a skill's folder changes nothing", (t) => {
  // Given
  const { folders, chats } = noSkills(t);

  // When
  const changed = [SessionSkills.sync(chats[0], folders), SessionSkills.sync(chats[1], 'not a list')];

  // Then
  assert.deepEqual(changed, [false, false]);
});

test('two skills whose folders have the same name are both linked', (t) => {
  // Given
  const root = tempFolder(t);
  const one = makeSkill(path.join(root, 'one', 'pdf'));
  const two = makeSkill(path.join(root, 'two', 'pdf'));
  const chat = path.join(root, 'chat-skills', '1');

  // When
  SessionSkills.sync(chat, [one, two]);

  // Then
  assert.deepEqual(linksOf(chat), { pdf: one, 'pdf-2': two });
});

test("a skill whose folder has gone since it was linked isn't given to claude", (t) => {
  // Given
  const { pdf, docx, chat } = twoLinked(t);
  fs.rmSync(docx, { recursive: true });

  // When
  const linked = SessionSkills.linked(chat);

  // Then
  assert.deepEqual(linked, [pdf]);
});

test("deleting a chat's skills folder takes the folder away", (t) => {
  // Given
  const { chat } = oneLinked(t);

  // When
  SessionSkills.remove(chat);

  // Then
  assert.equal(fs.existsSync(chat), false);
});

test("deleting a chat's skills folder leaves the skills it linked as they were", (t) => {
  // Given
  const { pdf, chat } = oneLinked(t);

  // When
  SessionSkills.remove(chat);

  // Then
  assert.ok(isWhole(pdf));
});

test('a chat folder made again says its links changed', (t) => {
  // Given
  const { pdf, chat } = deletedChat(t);

  // When
  // A chat folder made again is linked again, as nothing is taken as linked already.
  const changed = SessionSkills.sync(chat, [pdf]);

  // Then
  assert.equal(changed, true);
});

test('a chat folder made again has its skills linked again', (t) => {
  // Given
  const { pdf, chat } = deletedChat(t);

  // When
  // A chat folder made again is linked again, as nothing is taken as linked already.
  SessionSkills.sync(chat, [pdf]);

  // Then
  assert.deepEqual(linksOf(chat), { pdf });
});

test('claude is given no folders to read for a chat with no skills', () => {
  // Given
  const folders: string[] = [];

  // When
  const args = SessionSkills.settingsArgs(folders);

  // Then
  assert.deepEqual(args, []);
});

test("claude is given the skills' folders to read as it starts", () => {
  // Given
  const { folders, settings } = skillFolders();

  // When
  const [flag, json] = SessionSkills.settingsArgs(folders);

  // Then
  assert.deepEqual([flag, JSON.parse(json)], ['--settings', settings]);
});

test("claude is given the skills' folders to read again as they change while it runs", () => {
  // Given
  const { folders, settings } = skillFolders();

  // When
  const requests = SessionSkills.requests(folders);

  // Then
  assert.deepEqual(requests, [{ subtype: 'apply_flag_settings', settings }, { subtype: 'reload_skills' }]);
});

// Whether claude is installed: whether it starts, as it does here only to say its version.
function claudeIsInstalled() {
  const child = ClaudeCommand.spawn(['--version']);
  return new Promise<boolean>((resolve) => {
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code !== 'ENOENT'));
    child.on('close', () => resolve(true));
  });
}

// Starts claude as the app starts a chat's (see launchClaude in ClaudeInput.main.ts), with
// args, in cwd, for a test to ask it what doesn't go to the model: next(matches, ms) waits
// up to ms for a line it prints that matches, ask(request) sends it a control request and
// resolves with its answer, and stop() ends it and resolves once it has exited. Rejects
// where claude can't start.
async function startClaude(args: string[], cwd: string) {
  const child = ClaudeCommand.spawn(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', ...args], { cwd });
  const exited = new Promise((resolve) => child.on('close', resolve));
  const messages: Message[] = [];
  let partial = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk: string) => {
    const lines = (partial + chunk).split('\n');
    partial = lines.pop() ?? '';
    for (const line of lines) {
      try {
        // A line of JSON from claude, which the tests only read.
        messages.push(JSON.parse(line) as Message);
      } catch {
        // Not JSON.
      }
    }
  });
  child.stdin.on('error', () => {});
  await new Promise<void>((resolve, reject) => {
    child.on('error', reject);
    child.on('spawn', () => resolve());
  });

  async function next(matches: (message: Message) => boolean, ms = 30_000) {
    const until = Date.now() + ms;
    while (Date.now() < until && child.exitCode === null) {
      const index = messages.findIndex(matches);
      if (index >= 0) return messages.splice(index, 1)[0];
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return messages.find(matches);
  }

  async function ask(request: Record<string, unknown>) {
    const id = crypto.randomUUID();
    child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: id, request })}\n`);
    return (await next((message) => message.type === 'control_response' && message.response?.request_id === id))?.response;
  }

  async function stop() {
    child.kill();
    await exited;
  }

  return { next, ask, stop };
}

// A claude started by startClaude.
type Claude = Awaited<ReturnType<typeof startClaude>>;

// The names of the commands claude says it has loaded, skills among them.
function names(commands: { name?: string }[] | undefined) {
  return (commands ?? []).map((command) => command.name);
}

// A chat whose claude has started as the app starts a chat's, with the skill one, named
// first, linked into its chat folder, and the skill two, named second, not linked yet.
async function chatClaude(t: TestContext) {
  // Deleted once claude has exited, as Windows won't delete a folder claude still watches.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'session skills '));
  let claude: Claude | undefined;
  t.after(async () => {
    await claude?.stop();
    fs.rmSync(root, { recursive: true, force: true });
  });
  // Named so as to be no skill of yours.
  const first = `app-test-skill-${crypto.randomBytes(4).toString('hex')}`;
  const second = `app-test-skill-${crypto.randomBytes(4).toString('hex')}`;
  const one = makeSkill(path.join(root, 'library', 'one'), first);
  const two = makeSkill(path.join(root, 'library', 'two'), second);
  const chat = path.join(root, 'chat-skills', '1');
  const attachments = path.join(root, 'attachments');
  const work = path.join(root, 'work');
  fs.mkdirSync(attachments);
  fs.mkdirSync(work);
  SessionSkills.sync(chat, [one]);

  const args = ['--add-dir', attachments, SessionSkills.prepare(chat), ...SessionSkills.settingsArgs(SessionSkills.linked(chat))];
  claude = await startClaude(args, work);
  return { claude, chat, one, two, first, second };
}

// A chat as chatClaude makes one, once its claude has answered initialize, and so has
// loaded the skills linked as it started.
async function readyChatClaude(t: TestContext) {
  const chat = await chatClaude(t);
  await chat.claude.ask({ subtype: 'initialize' });
  return chat;
}

// What Claude may read, which your own settings may add to.
async function readableBy(claude: Claude) {
  return (await claude.ask({ subtype: 'get_settings' }))?.response?.effective?.permissions?.additionalDirectories ?? [];
}

// What claude answers to the requests that have it take the links in chat as they are
// now: the last is reload_skills, whose answer lists the skills it has loaded.
async function update(claude: Claude, chat: string) {
  const answers = [];
  for (const request of SessionSkills.requests(SessionSkills.linked(chat))) answers.push(await claude.ask(request));
  return answers;
}

test("claude loads the skills linked into a chat's folder as it starts", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const { claude, first, second } = await chatClaude(t);

  // When
  const started = await claude.ask({ subtype: 'initialize' });

  // Then
  const loaded = names(started?.response?.commands);
  const expected = { subtype: 'success', first: true, second: false };
  assert.deepEqual({ subtype: started?.subtype, first: loaded.includes(first), second: loaded.includes(second) }, expected);
});

test("claude may read the folders of the skills linked into a chat's folder as it starts", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const { claude, one } = await readyChatClaude(t);

  // When
  const readable = await readableBy(claude);

  // Then
  assert.ok(readable.includes(one));
});

test("installing a skill while claude runs changes the chat's links", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const { chat, one, two } = await readyChatClaude(t);

  // When
  // Installed while claude runs.
  const changed = SessionSkills.sync(chat, [one, two]);

  // Then
  assert.equal(changed, true);
});

test('claude loads a skill linked while it runs', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const { claude, chat, one, two, second } = await readyChatClaude(t);
  // Installed while claude runs.
  SessionSkills.sync(chat, [one, two]);

  // When
  const added = await update(claude, chat);

  // Then
  const expected = { subtypes: ['success', 'success'], second: true };
  assert.deepEqual({ subtypes: added.map((answer) => answer?.subtype), second: names(added.at(-1)?.response?.skills).includes(second) }, expected);
});

test('claude may read the folder of a skill linked while it runs', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const { claude, chat, one, two } = await readyChatClaude(t);
  // Installed while claude runs.
  SessionSkills.sync(chat, [one, two]);

  // When
  await update(claude, chat);
  const readable = await readableBy(claude);

  // Then
  assert.deepEqual(
    [one, two].map((folder) => readable.includes(folder)),
    [true, true],
  );
});

test("uninstalling a skill while claude runs changes the chat's links", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const { claude, chat, one, two } = await readyChatClaude(t);
  // Installed while claude runs.
  SessionSkills.sync(chat, [one, two]);
  await update(claude, chat);

  // When
  // Uninstalled while claude runs.
  const changed = SessionSkills.sync(chat, [two]);

  // Then
  assert.equal(changed, true);
});

test('claude drops a skill unlinked while it runs', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const { claude, chat, one, two, first, second } = await readyChatClaude(t);
  // Installed while claude runs.
  SessionSkills.sync(chat, [one, two]);
  await update(claude, chat);

  // When
  // Uninstalled while claude runs.
  SessionSkills.sync(chat, [two]);
  const dropped = await update(claude, chat);

  // Then
  const loaded = names(dropped.at(-1)?.response?.skills);
  const expected = { first: false, second: true };
  assert.deepEqual({ first: loaded.includes(first), second: loaded.includes(second) }, expected);
});

test('uninstalling a skill while claude runs leaves its folder as it was', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const { claude, chat, one, two } = await readyChatClaude(t);
  // Installed while claude runs.
  SessionSkills.sync(chat, [one, two]);
  await update(claude, chat);

  // When
  // Uninstalled while claude runs.
  SessionSkills.sync(chat, [two]);
  await update(claude, chat);

  // Then
  assert.ok(isWhole(one));
});
