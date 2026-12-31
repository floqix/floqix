// What the Performance page calls each part of the app that React's Profilers time. It
// imports by path, as performanceStats.ts does, for its test.
import type { Tab } from '../../../lib/bridge.ts';

export class PartNames {
  // What the sidebar and each page in the chat's place that React's Profilers time is
  // called (see recordRender in src/services/page-performance/pagePerformance.ts, and its
  // IDs in MainPage and CentrePanel).
  private static readonly PAGES = new Map([
    ['sidebar', 'Sidebar'],
    ['performance', 'This page'],
    ['skills', 'Skills page'],
    ['settings', 'Settings page'],
    ['tasks', 'Tasks page'],
    ['task', "A task's page"],
    ['new-task', 'New task page'],
    ['hosts', 'Hosts page'],
    ['projects', 'Projects page'],
    ['project', "A project's page"],
  ]);

  // What each part of a chat that they time is called (see its IDs in CentrePanel and
  // ClaudeInput).
  private static readonly CHAT_PARTS = new Map([
    ['chat', 'whole chat'],
    ['conversation', 'conversation'],
    ['text-box', 'text box'],
  ]);

  // The longest a tab's name runs in the page's tables, in characters.
  private static readonly NAME_LENGTH = 32;

  // A part of the app that React's Profilers time, by its ID, as the Performance page
  // names it: the sidebar, a page, or a part of a chat, named after its tab in tabs, such
  // as 'Session 3: conversation'.
  static partName(id: string, tabs: Tab[]) {
    const page = PartNames.PAGES.get(id);
    if (page) return page;
    const [part, tabId] = id.split(':');
    const tab = tabs.find((each) => String(each.id) === tabId);
    const title = tab ? tab.title : `Session ${tabId}, deleted`;
    const name = title.length > PartNames.NAME_LENGTH ? `${title.slice(0, PartNames.NAME_LENGTH - 1)}…` : title;
    return `${name}: ${PartNames.CHAT_PARTS.get(part) ?? part}`;
  }
}
