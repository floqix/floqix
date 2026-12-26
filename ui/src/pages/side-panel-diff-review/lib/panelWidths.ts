// How wide each part of a demo's window is, in px, from how wide the window is: the chat, the
// side panel, and the diff. The side panel's are the app's own (see ChatSidePanel and
// SidePanelRoom), at their defaults.
export class PanelWidths {
  // The sidebar at its default width, with the 8px between it and the centre panel, which the
  // demos leave out.
  private static readonly SIDEBAR = 240 + 8;

  // The narrowest the side panel gets, and the chat beside a preview or a diff.
  private static readonly LEAST = 340;
  private static readonly CHAT = 440;

  // How wide the diff is, where there's room: enough for lines of about 100 characters.
  private static readonly DIFF = 760;

  // The narrowest that the diff and the side panel may be beside each other.
  private static readonly LEAST_SHARE = 400;

  // How wide the centre panel is, which the chat and what's beside it share.
  readonly room: number;

  constructor(windowWidth: number) {
    this.room = windowWidth - PanelWidths.SIDEBAR;
  }

  // Whether there's no room for the chat and anything beside it, so that what opens covers the
  // chat.
  covers() {
    return this.room < PanelWidths.LEAST + PanelWidths.CHAT;
  }

  // Whether there's room for the chat, the diff and the side panel side by side.
  fitsThree() {
    return this.share() >= PanelWidths.LEAST_SHARE;
  }

  // The side panel's width while it shows a list, such as Artifacts, or Performance.
  list() {
    return this.within(500, 560);
  }

  // Its width while it shows a preview.
  preview() {
    return this.within(1600, PanelWidths.CHAT);
  }

  // The diff's, whether in the side panel or in a column of its own.
  diff() {
    return this.within(PanelWidths.DIFF, PanelWidths.CHAT);
  }

  // The widths of the side panel, whose own is sidePanel, and the diff beside it: they share what
  // the chat leaves them, and the diff gets what the side panel doesn't need.
  sharedWith(sidePanel: number) {
    const narrowed = Math.min(sidePanel, this.share());
    return { sidePanel: narrowed, diff: Math.min(PanelWidths.DIFF, this.room - PanelWidths.CHAT - narrowed) };
  }

  // Half of what the chat leaves at its narrowest.
  private share() {
    return Math.floor((this.room - PanelWidths.CHAT) / 2);
  }

  // As wide as widest, but leaving the chat beside it at least chat, unless that takes it under
  // the narrowest it gets. Over the chat, it's as wide as the centre panel.
  private within(widest: number, chat: number) {
    return this.covers() ? this.room : Math.max(PanelWidths.LEAST, Math.min(widest, this.room - chat));
  }
}
