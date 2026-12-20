// A connection to one of the app's pages over Chromium's DevTools protocol
// (https://chromedevtools.github.io/devtools-protocol/), on the WebSocket that Node has
// had built in since version 22, so the tests need no packages. It's how Claude checks
// the app too (see "Checking the app" in ui/.claude/skills/run-floqix/SKILL.md).
export class DevTools {
  // How long a call may go unanswered before it fails, so a page that has stopped
  // answering fails the test with the call's name rather than hang it.
  private static readonly TIMEOUT = 30_000;

  private readonly socket: WebSocket;
  private nextId = 1;
  // The calls sent and not answered yet, by id.
  private readonly calls = new Map<number, { resolve: (result: unknown) => void; reject: (error: Error) => void }>();
  // What listens for each of the protocol's events, by the event's name, such as
  // Page.fileChooserOpened (see on).
  private readonly listeners = new Map<string, Set<(params: unknown) => void>>();

  private constructor(socket: WebSocket) {
    this.socket = socket;
    socket.addEventListener('message', (event) => this.receive(event.data));
    socket.addEventListener('close', () => {
      for (const call of this.calls.values()) call.reject(new Error('The connection to the page closed.'));
      this.calls.clear();
    });
  }

  // Connects to the page whose webSocketDebuggerUrl is url.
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
  send(method: string, params: object = {}) {
    const id = this.nextId++;
    this.socket.send(JSON.stringify({ id, method, params }));
    return new Promise<unknown>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.calls.delete(id);
        reject(new Error(`The page didn't answer ${method} within ${DevTools.TIMEOUT / 1000} seconds.`));
      }, DevTools.TIMEOUT);
      // The open connection keeps the tests running while a call waits, so the timer
      // needn't, and doesn't keep them from ending after one that's never answered.
      timer.unref();
      const settle = () => clearTimeout(timer);
      this.calls.set(id, {
        resolve: (result) => (settle(), resolve(result)),
        reject: (error) => (settle(), reject(error)),
      });
    });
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

  // Calls listener with the params of each of the protocol's events named method, such
  // as Page.fileChooserOpened, from now until the function it returns is called. An
  // event comes only once its domain is enabled, such as with Page.enable.
  on(method: string, listener: (params: unknown) => void) {
    const listeners = this.listeners.get(method) ?? new Set();
    listeners.add(listener);
    this.listeners.set(method, listeners);
    return () => listeners.delete(listener);
  }

  close() {
    this.socket.close();
  }

  private receive(data: unknown) {
    if (typeof data !== 'string') return;
    // As the protocol says a message is: the answer to a call, with the call's id, or an
    // event, with its method and params instead.
    const message = JSON.parse(data) as { id?: number; result?: unknown; error?: { message: string }; method?: string; params?: unknown };
    if (message.id === undefined) {
      for (const listener of this.listeners.get(message.method ?? '') ?? []) listener(message.params);
      return;
    }
    const call = this.calls.get(message.id);
    if (!call) return;
    this.calls.delete(message.id);
    if (message.error) call.reject(new Error(message.error.message));
    else call.resolve(message.result);
  }
}
