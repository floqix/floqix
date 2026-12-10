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

test("a chat's skills are linked into its skills folder, each named for its own folder", (t) => {
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'library', 'pdf'));
  const docx = makeSkill(path.join(root, 'elsewhere', 'docx'));
  const chat = path.join(root, 'chat-skills', '1');

  assert.equal(SessionSkills.sync(chat, [pdf, docx]), true);
  assert.deepEqual(linksOf(chat), { docx, pdf });
  // A link leads to the skill's files, which stay in its folder.
  assert.equal(fs.readFileSync(path.join(linksFolder(chat), 'pdf', 'notes.md'), 'utf8'), 'Notes.\n');
  assert.deepEqual(SessionSkills.linked(chat), [docx, pdf].sort(byName));
});

test('uninstalling a skill takes its link away, and leaves its folder as it was', (t) => {
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'library', 'pdf'));
  const docx = makeSkill(path.join(root, 'library', 'docx'));
  const chat = path.join(root, 'chat-skills', '1');
  SessionSkills.sync(chat, [pdf, docx]);

  assert.equal(SessionSkills.sync(chat, [pdf]), true);
  assert.deepEqual(linksOf(chat), { pdf });
  assert.equal(SessionSkills.sync(chat, undefined), true);
  assert.deepEqual(linksOf(chat), {});
  assert.ok(isWhole(pdf) && isWhole(docx));
});

test('a chat saved with the same skills as before changes nothing', (t) => {
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'library', 'pdf'));
  const chat = path.join(root, 'chat-skills', '1');

  assert.equal(SessionSkills.sync(chat, [pdf]), true);
  assert.equal(SessionSkills.sync(chat, [pdf]), false);
  assert.equal(SessionSkills.sync(chat, [pdf, pdf]), false);
  assert.deepEqual(linksOf(chat), { pdf });
});

test("what isn't a skill's folder isn't linked: one without a SKILL.md, one that's gone, a relative path, or no path", (t) => {
  const root = tempFolder(t);
  const plain = path.join(root, 'plain');
  fs.mkdirSync(plain);
  const chat = path.join(root, 'chat-skills', '1');

  assert.equal(SessionSkills.sync(chat, [plain, path.join(root, 'gone'), path.join('relative', 'pdf'), 7, null]), false);
  assert.deepEqual(linksOf(chat), {});
  assert.equal(SessionSkills.sync(path.join(root, 'chat-skills', '2'), 'not a list'), false);
  assert.deepEqual(linksOf(path.join(root, 'chat-skills', '2')), {});
});

test('two skills whose folders have the same name are both linked', (t) => {
  const root = tempFolder(t);
  const one = makeSkill(path.join(root, 'one', 'pdf'));
  const two = makeSkill(path.join(root, 'two', 'pdf'));
  const chat = path.join(root, 'chat-skills', '1');

  SessionSkills.sync(chat, [one, two]);
  assert.deepEqual(linksOf(chat), { pdf: one, 'pdf-2': two });
});

test("a skill whose folder has gone since it was linked isn't given to claude", (t) => {
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'library', 'pdf'));
  const docx = makeSkill(path.join(root, 'library', 'docx'));
  const chat = path.join(root, 'chat-skills', '1');
  SessionSkills.sync(chat, [pdf, docx]);

  fs.rmSync(docx, { recursive: true });
  assert.deepEqual(SessionSkills.linked(chat), [pdf]);
});

test("deleting a chat's skills folder leaves the skills it linked as they were", (t) => {
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'library', 'pdf'));
  const chat = path.join(root, 'chat-skills', '1');
  SessionSkills.sync(chat, [pdf]);

  SessionSkills.remove(chat);
  assert.equal(fs.existsSync(chat), false);
  assert.ok(isWhole(pdf));
  // A chat folder made again is linked again, as nothing is taken as linked already.
  assert.equal(SessionSkills.sync(chat, [pdf]), true);
  assert.deepEqual(linksOf(chat), { pdf });
});

test("claude is given the skills' folders to read as it starts, and again as they change while it runs", () => {
  const folders = [path.resolve('library', 'docx'), path.resolve('library', 'pdf')];
  const settings = { permissions: { additionalDirectories: folders } };

  assert.deepEqual(SessionSkills.settingsArgs([]), []);
  const [flag, json] = SessionSkills.settingsArgs(folders);
  assert.equal(flag, '--settings');
  assert.deepEqual(JSON.parse(json), settings);
  assert.deepEqual(SessionSkills.requests(folders), [{ subtype: 'apply_flag_settings', settings }, { subtype: 'reload_skills' }]);
});

// Starts claude as the app starts a chat's (see launchClaude in ClaudeInput.main.ts), with
// args, in cwd, for a test to ask it what doesn't go to the model: next(matches, ms) waits
// up to ms for a line it prints that matches, ask(request) sends it a control request and
// resolves with its answer, and stop() ends it and resolves once it has exited. Resolves
// with undefined where claude isn't installed.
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
  const missing = await new Promise<boolean>((resolve) => {
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code === 'ENOENT'));
    child.on('spawn', () => resolve(false));
  });
  if (missing) return undefined;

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

// The names of the commands claude says it has loaded, skills among them.
function names(commands: { name?: string }[] | undefined) {
  return (commands ?? []).map((command) => command.name);
}

test("claude loads the skills linked into a chat's folder, as it starts and as they change while it runs", { timeout: 90_000 }, async (t) => {
  // Deleted once claude has exited, as Windows won't delete a folder claude still watches.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'session skills '));
  let claude: Awaited<ReturnType<typeof startClaude>>;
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
  if (!claude) {
    t.skip('claude is not installed');
    return;
  }

  const started = await claude.ask({ subtype: 'initialize' });
  assert.equal(started?.subtype, 'success');
  assert.ok(names(started?.response?.commands).includes(first), 'claude loaded the skill linked as it started');
  assert.ok(!names(started?.response?.commands).includes(second));
  // What Claude may read, which your own settings may add to.
  const readable = async () => (await claude?.ask({ subtype: 'get_settings' }))?.response?.effective?.permissions?.additionalDirectories ?? [];
  assert.ok((await readable()).includes(one), "claude may read the skill's folder");

  // What claude answers to the requests that have it take the links as they are now: the
  // last is reload_skills, whose answer lists the skills it has loaded.
  const update = async () => {
    const answers = [];
    for (const request of SessionSkills.requests(SessionSkills.linked(chat))) answers.push(await claude?.ask(request));
    return answers;
  };

  // Installed while claude runs.
  assert.equal(SessionSkills.sync(chat, [one, two]), true);
  const added = await update();
  assert.deepEqual(
    added.map((answer) => answer?.subtype),
    ['success', 'success'],
  );
  assert.ok(names(added.at(-1)?.response?.skills).includes(second), 'claude loaded the skill linked while it ran');
  const both = await readable();
  assert.ok(both.includes(one) && both.includes(two), "claude may read the new skill's folder too");

  // Uninstalled while claude runs.
  assert.equal(SessionSkills.sync(chat, [two]), true);
  const dropped = await update();
  assert.ok(!names(dropped.at(-1)?.response?.skills).includes(first), 'claude dropped the skill unlinked while it ran');
  assert.ok(names(dropped.at(-1)?.response?.skills).includes(second));
  assert.ok(isWhole(one));
});
