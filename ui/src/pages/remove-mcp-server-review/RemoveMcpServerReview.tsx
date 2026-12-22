import type { Review } from '@/lib/interfaces/Review';
import { DetailsRemoveDemo } from './components/DetailsRemoveDemo';
import { RowMenuDemo } from './components/row-menu-demo/RowMenuDemo';
import { RowSwitchDemo } from './components/row-switch-demo/RowSwitchDemo';
import { RowTrashDemo } from './components/row-trash-demo/RowTrashDemo';

// How you remove an MCP server from the Skills page's MCP servers tab.
export const review: Review = {
  title: 'Removing an MCP server',
  intro:
    "The MCP servers tab will let you remove any of your servers, so Claude doesn't have it in any session, but not floqix, which comes with Floqix and shows you what Claude made. What removing does depends on where a server comes from, and is the same in every option. One in your Claude Code settings, or in your home folder's .mcp.json, comes out of them, as claude mcp remove takes it out, so no session has it, in Floqix or in a terminal. A connector on your claude.ai account isn't in those settings, and Floqix can't change your account, so it adds the connector to the servers Claude Code blocks, its deniedMcpServers setting: Claude Code stops loading it everywhere, and it stays on your account until you remove it on claude.ai. In a terminal, claude may then say it's blocked by enterprise policy, its words for any blocked server. A server that a plugin or your organization gives is blocked the same way. The options differ in where you remove a server, whether it asks first or lets you undo, and whether you can turn one off rather than remove it. Each demo starts with the same pretend servers. Nothing is removed for real, and Start over brings them back.",
  research: [
    {
      name: 'Claude',
      what: "On claude.ai and in the desktop app, Customize › Connectors lists the connectors on your account, and each one's ⋯ menu has Remove. Only an Owner removes an organization's connectors, in its settings.",
      url: 'https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors',
    },
    {
      name: 'Claude Code',
      what: "/mcp lists the servers, and a server's menu has Disable, which keeps it in the list, marked disabled, for the current project only. claude mcp remove takes a server out of your settings, but not a claude.ai connector: you remove that on claude.ai, or block it with deniedMcpServers.",
      url: 'https://code.claude.com/docs/en/mcp',
    },
    {
      name: 'VS Code',
      what: "MCP SERVERS – INSTALLED, in the Extensions view: each server's menu has Disable, for everywhere or one workspace, which keeps its configuration, and Uninstall, for a server you've stopped using.",
      url: 'https://code.visualstudio.com/docs/copilot/customization/mcp-servers',
    },
    {
      name: 'Zed',
      what: "Settings › AI › MCP Servers: each server's row has a switch that turns it on or off, beside a gear to edit it and a trash to uninstall it.",
      url: 'https://zed.dev/docs/ai/mcp',
    },
    {
      name: 'Cursor',
      what: 'Settings › Tools & MCP has a switch on each server. Its forum says the switch is kept for each project, with no way to turn a server off everywhere.',
      url: 'https://forum.cursor.com/t/can-t-disable-mcp-globally/132123',
    },
    {
      name: 'Cline',
      what: 'Its Installed tab has a switch on each server, and Delete Server, which removes it at once, without asking.',
      url: 'https://docs.cline.bot/mcp/adding-and-configuring-servers',
    },
    {
      name: 'Goose',
      what: 'A switch beside each extension, its word for an MCP server, turns it on or off.',
      url: 'https://block.github.io/goose/docs/getting-started/using-extensions',
    },
    {
      name: 'Nielsen Norman Group',
      what: "Ask first only before what's costly and hard to undo: asked too often, people confirm without reading. Where it's possible, Undo serves people better than a question.",
      url: 'https://www.nngroup.com/articles/confirmation-dialog/',
    },
    {
      name: 'Windows',
      what: "Doesn't ask before a file goes to the Recycle Bin, as it can come back from there.",
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/mess-confirm',
    },
    {
      name: 'Floqix',
      what: "On the Skills tab, a skill's details have Remove, which asks first. A system skill's Remove is greyed out, and pointing at it says why.",
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Remove in its details, asking first',
      summary:
        "Remove in a server's details, as a skill's is. It asks first, saying what removing does for where the server comes from, and then the server leaves the list. A connector removed folds away under a line at the end of your servers, where its details have Put back. floqix's Remove is greyed out, and pointing at it says why.",
      Demo: DetailsRemoveDemo,
      pros: [
        "The Skills tab's way, which you picked: the same place and the same popup, so the page works one way throughout.",
        'The popup has room to say what removing does, which matters most for a connector, as it only leaves Claude Code.',
        'Hard to remove one by mistake.',
        'The rows stay as calm as they are now.',
      ],
      cons: [
        'Three clicks for each server, so clearing out several takes a while.',
        "You find Remove only once you've opened a server's details.",
      ],
      basis: "Floqix's own Skills tab, where a skill's details have Remove",
    },
    {
      letter: 'B',
      name: 'A trash on the row, with Undo',
      summary:
        "Pointing at one of your servers shows a trash at its right, in place of what the row says. A click removes the server at once, with no popup, and a bar at the foot of the list says so, with Undo, for 8 seconds. A connector removed folds away as in A, with Put back. floqix's row has no trash.",
      Demo: RowTrashDemo,
      pros: [
        'The fastest: one click a server, for clearing out several.',
        "No popup to read past, and a mistake is one Undo away, as Nielsen Norman Group prefers.",
        "As Zed's and Cline's lists of servers do.",
      ],
      cons: [
        'The trash is hidden until you point at a row, and a stray click removes a server.',
        'Once a server goes, the next row moves up under the pointer, its trash already showing, so a second click removes that one too.',
        "Undo lasts only seconds: after that, a server taken out of your settings is gone, and adding it again means claude mcp add.",
        "Nothing says, before you click, that a connector stays on your claude.ai account.",
        "Floqix has to keep a removed server's settings until Undo goes, to put them back.",
      ],
      basis: "Zed's trash on each server, Cline's Delete Server, and Gmail's Undo",
    },
    {
      letter: 'C',
      name: 'A switch on the row, Remove in its details',
      summary:
        "Each row has a switch. Turned off, a server stays in the list, its name grey and its row saying Off, and Claude Code doesn't load it in any session until you turn it on again. To be rid of a server in your settings for good, Remove in its details asks first, as in A. A connector's Remove is greyed out, as only claude.ai removes it from your account. floqix's switch stays on.",
      Demo: RowSwitchDemo,
      pros: [
        'Nothing is lost: a server turned off keeps its settings, and comes back with a click.',
        "What's off stays in sight, where you'd look for it.",
        'The most common way in MCP apps: Zed, Cursor, Cline and Goose have a switch on each server, and VS Code a Disable.',
      ],
      cons: [
        'Two ideas, Off and Remove, where you asked for one.',
        'A switch on every row makes the list busier than the skills beside it.',
        "A connector you don't want still takes a row, as Off.",
        "Off has to block the server in your Claude Code settings, as Claude Code's own Disable is for one project only.",
      ],
      basis: "Zed's, Cursor's, Cline's and Goose's switches, and VS Code's Disable beside Uninstall",
    },
    {
      letter: 'D',
      name: 'A ⋯ menu on the row',
      summary:
        "Pointing at a row shows ⋯ at its right, in place of what the row says. Its menu has what you can do with the server: for a connector, Manage on claude.ai, which opens claude.ai's Connectors page to remove it from your account, and Remove, from Claude Code; for a server in your settings, Copy, and Remove. Remove asks first, as in A. A connector removed folds away as in A, and its menu has Put back. floqix's menu has Remove greyed out, saying why.",
      Demo: RowMenuDemo,
      pros: [
        "Remove is on the row, without opening the details, yet a stray click can't do it.",
        'Room for what else a server needs, such as Manage on claude.ai, the way to remove a connector from your account.',
        "As Claude's own Connectors page, VS Code's servers and the sidebar's projects work.",
      ],
      cons: [
        "Hidden until you point at a row, as B's trash is.",
        'Two clicks and a popup for each server.',
        "A ⋯ is new on these rows: the skills' rows have none.",
      ],
      basis: "Claude's Customize › Connectors, VS Code's MCP SERVERS menu, and the ⋯ on a project in the sidebar",
    },
  ],
  recommendation:
    "A, as the Skills tab removes a skill that way, so the page works one way throughout, and its popup is the one place with room to say what removing does, which matters most for a connector, as Floqix can only block it. Removing a server is rare enough that asking first costs little. D's Manage on claude.ai could join A as a button in a connector's details, for removing it from your account.",
  wide: true,
};
