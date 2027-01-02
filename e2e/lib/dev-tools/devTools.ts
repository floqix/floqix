import { IdSource } from './idSource.ts';
import { TimeLimit } from '../timeLimit.ts';

// A connection to one of the app's pages, or in the tests of remote hosts, to the browser's, over
// Chromium's DevTools protocol (https://chromedevtools.github.io/devtools-protocol/), on the
// WebSocket that Node has had built in since version 22, so the tests need no packages. It's how
// Claude checks the app too (see "Checking the app" in app/ui/.claude/skills/run-floqix/SKILL.md).
export class DevTools {
  // How long a call may go unanswered before it fails, so a page that has stopped
  // answering fails the test with the call's name rather than hang it.
  private static readonly TIMEOUT = 30_000;

  private readonly socket: WebSocket;
  private readonly ids = new IdSource();
  // The calls sent and not answered yet, by ID, each a promise and what settles it.
  private readonly calls = new Map<number, PromiseWithResolvers<unknown>>();
  // What waits for the next of each of the protocol's events, by the event's name, such
  // as Page.fileChooserOpened (see next).
  private readonly waiting = new Map<string, ((params: unknown) => void)[]>();

  private constructor(socket: WebSocket) {
    this.socket = socket;
    socket.addEventListener('message', (event) => this.receive(event.data));
    socket.addEventListener('close', () => {
      for (const call of this.calls.values()) call.reject(new Error('The connection to the page closed.'));
      this.calls.clear();
    });
  }

  // The WebSocket URL of the page that Chromium, its DevTools listening at address, such
  // as 127.0.0.1:9222, lists, or undefined while it lists none, as before the app has
  // opened its window.
  static async pageAt(address: string) {
    return DevTools.targetAt(address, 'page');
  }

  // The same of the page in a frame of the app's page, or undefined while there's none that
  // runs in a process of its own, as a sandboxed one does.
  static async frameAt(address: string) {
    return DevTools.targetAt(address, 'iframe');
  }

  // Connects to the page whose webSocketDebuggerUrl is url (see pageAt).
  static async connect(url: string) {
    const socket = new WebSocket(url);
    await new Promise<void>((resolve, reject) => {
      socket.addEventListener('open', () => resolve());
      socket.addEventListener('error', () => reject(new Error(`Couldn't connect to the page at ${url}.`)));
    });
    return new DevTools(socket);
  }

  // Calls one of the protocol's methods, such as Page.captureScreenshot, and resolves
  // with its result.
  async send(method: string, params: object = {}) {
    const id = this.ids.newId();
    const call = Promise.withResolvers<unknown>();
    this.calls.set(id, call);
    this.socket.send(JSON.stringify({ id, method, params }));
    try {
      return await TimeLimit.on(call.promise, DevTools.TIMEOUT, `The page didn't answer ${method} within ${DevTools.TIMEOUT / 1000} seconds.`);
    } finally {
      this.calls.delete(id);
    }
  }

  // Runs expression in the page, waits for it if it's a promise, and resolves with its
  // value.
  async evaluate(expression: string) {
    // As the protocol says Runtime.evaluate answers.
    const { result, exceptionDetails } = (await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })) as { result: { value?: unknown }; exceptionDetails?: { text: string; exception?: { description?: string } } };
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  // Resolves with the params of the next of the protocol's events named method, such as
  // Page.fileChooserOpened. An event comes only once its domain is enabled, such as with
  // Page.enable.
  next(method: string) {
    return new Promise<unknown>((resolve) => {
      this.waiting.set(method, [...(this.waiting.get(method) ?? []), resolve]);
    });
  }

  close() {
    this.socket.close();
  }

  // The WebSocket URL of the first target of the type given that Chromium lists.
  private static async targetAt(address: string, type: string) {
    const response = await fetch(`http://${address}/json/list`);
    // As Chromium says the list is.
    const targets = (await response.json()) as { type: string; webSocketDebuggerUrl: string }[];
    return targets.find((each) => each.type === type)?.webSocketDebuggerUrl;
  }

  private receive(data: unknown) {
    if (typeof data !== 'string') return;
    // As the protocol says a message is: the answer to a call, with the call's id, or an
    // event, with its method and params instead.
    const message = JSON.parse(data) as { id?: number; result?: unknown; error?: { message: string }; method?: string; params?: unknown };
    if (message.id === undefined) {
      this.happened(message.method ?? '', message.params);
      return;
    }
    const call = this.calls.get(message.id);
    if (!call) return;
    this.calls.delete(message.id);
    if (message.error) call.reject(new Error(message.error.message));
    else call.resolve(message.result);
  }

  // Hands the params of an event named method to all that wait for the next one.
  private happened(method: string, params: unknown) {
    const waiting = this.waiting.get(method) ?? [];
    this.waiting.delete(method);
    for (const resolve of waiting) resolve(params);
  }
}
