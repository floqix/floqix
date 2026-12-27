import { useLayoutEffect, useState, type createRef } from 'react';

// How tall the slash menu (see SlashMenu) can be, from the text box's top, 6px above which
// it opens, up to 8px under the top of the chat, so it never runs past the chat, as when
// the box sits in the middle of an empty chat. It's measured as the menu opens and again as
// the window changes size.
export class RoomAbove {
  private static readonly GAP = 6 + 8;

  // The room above the text box that holds the menu (menu), in pixels, or undefined until
  // it's measured.
  static useRoomAbove(menu: ReturnType<typeof createRef<HTMLElement>>) {
    const [room, setRoom] = useState<number>();

    useLayoutEffect(() => {
      const box = menu.current?.closest('form');
      const chat = box?.closest('[data-chat]');
      if (!box || !chat) return;
      const measure = () => setRoom(Math.max(0, box.getBoundingClientRect().top - chat.getBoundingClientRect().top - RoomAbove.GAP));
      measure();
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }, [menu]);

    return room;
  }
}
