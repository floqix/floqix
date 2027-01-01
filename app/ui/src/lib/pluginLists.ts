import { useEffect, useRef } from 'react';
import type { Plugin, PluginChange, PluginCheck } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { IdSource } from '@/lib/idSource';

// What the page knows of the plugins: all installed, as claude last said them, or undefined
// until it has; why claude couldn't say, when it couldn't; and whether it's being asked
// now.
type Lists = { plugins?: Plugin[]; problem?: string; checking: boolean };

// The plugins that the Skills page and a project's page show, those installed in Claude Code,
// which claude says as the page opens, as you come back to the window, as you may have updated
// one in a terminal meanwhile, and after each change (see SkillsPage.main.ts): yours, from a
// marketplace, and those built into Claude Code. It enables, disables and uninstalls one. One
// PluginLists keeps them for the page, made for it by usePluginLists.
export class PluginLists {
  private lists: Lists = { checking: true };
  private readonly changes = new ChangeNotifier();
  // Numbers each check, so that only the latest one's answer is taken (see check).
  private readonly checks = new IdSource();
  private latest = 0;
  // Whether the page is open: an answer that comes once it has closed is passed over.
  private open = false;

  // The lists of the page that calls it, made once for it, read as it opens, which draws
  // the page again each time they change.
  static usePluginLists() {
    const made = useRef<PluginLists>(null);
    made.current ??= new PluginLists();
    const lists = made.current;
    ChangeNotifier.useChanges(lists.changes);
    useEffect(() => lists.read(), [lists]);
    return lists;
  }

  // A name for a plugin that tells it from every other on the page, such as for the one
  // whose page is open: its ID, after the settings that install it, as both your own and
  // your home folder's may install the same one.
  static keyOf(plugin: Plugin) {
    return `${plugin.scope}:${plugin.id}`;
  }

  // The plugins in list that match a search (query: the words looked for in their names,
  // IDs, what they're for and where they come from), in their order.
  static matching(list: Plugin[], query: string) {
    const needle = query.trim().toLowerCase();
    return list.filter((plugin) => `${plugin.name} ${plugin.id} ${plugin.description} ${plugin.place}`.toLowerCase().includes(needle));
  }

  // Your plugins, A to Z, those not built into Claude Code, or undefined until claude has
  // said, or when it couldn't.
  yours() {
    return this.lists.plugins?.filter((plugin) => !plugin.builtIn);
  }

  // The plugins built into Claude Code, A to Z, none until claude has said.
  builtIn() {
    return this.lists.plugins?.filter((plugin) => plugin.builtIn) ?? [];
  }

  // Why claude couldn't say which plugins it has, when it couldn't.
  problem() {
    return this.lists.problem;
  }

  // Whether claude is being asked which plugins it has now.
  checking() {
    return this.lists.checking;
  }

  // Has Claude Code load plugin from now on (enabled), or no longer, and once it's done,
  // shows it so and asks claude again. Resolves with what came of it.
  async setEnabled(plugin: Plugin, enabled: boolean): Promise<PluginChange> {
    const change = await PluginLists.asked(() => window.skills.setPluginEnabled(plugin, enabled), enabled ? "Floqix couldn't enable it." : "Floqix couldn't disable it.");
    if (change.problem || !this.open) return change;
    const key = PluginLists.keyOf(plugin);
    this.change({ plugins: this.lists.plugins?.map((each) => (PluginLists.keyOf(each) === key ? { ...each, enabled } : each)) });
    this.check();
    return change;
  }

  // Uninstalls plugin from Claude Code, and once it's done, takes it off the list and asks
  // claude again. Resolves with what came of it.
  async uninstall(plugin: Plugin): Promise<PluginChange> {
    const change = await PluginLists.asked(() => window.skills.uninstallPlugin(plugin), "Floqix couldn't uninstall it.");
    if (change.problem || !this.open) return change;
    const key = PluginLists.keyOf(plugin);
    this.change({ plugins: this.lists.plugins?.filter((each) => PluginLists.keyOf(each) !== key) });
    this.check();
    return change;
  }

  // Asks claude again which plugins it has, keeping what it said last on screen until it
  // answers. It's the same function each time the page is drawn, so an effect can depend on it.
  readonly check = () => {
    const id = this.checks.newId();
    this.latest = id;
    this.change({ checking: true });
    window.skills
      .checkPlugins()
      .then((check) => {
        if (this.open && id === this.latest) this.take(check);
      })
      .catch((error: unknown) => {
        console.error("Couldn't check the plugins:", error);
        if (this.open && id === this.latest) this.change({ checking: false });
      });
  };

  // What came of a change asked of the main process (asking): what it answered, or, when
  // the asking itself failed, why it couldn't be done (failed).
  private static async asked(asking: () => Promise<PluginChange>, failed: string): Promise<PluginChange> {
    try {
      return await asking();
    } catch (error: unknown) {
      console.error(failed, error);
      return { problem: failed };
    }
  }

  // Asks claude for the plugins, until the function this gives is called, as the page
  // closes, after which an answer that comes is passed over.
  private read() {
    this.open = true;
    this.check();
    return () => {
      this.open = false;
    };
  }

  // Takes what claude answered (check). When it couldn't say, such as while Claude Code is
  // being updated, the plugins it said before stay, with the page of one that's open.
  private take({ plugins = this.lists.plugins, problem }: PluginCheck) {
    if (plugins && problem) console.error("Couldn't check the plugins again:", problem);
    this.change({ plugins, problem: plugins ? undefined : problem, checking: false });
  }

  private change(what: Partial<Lists>) {
    this.lists = { ...this.lists, ...what };
    this.changes.notify();
  }
}
