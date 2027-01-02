import { useEffect, useRef } from 'react';
import { SampleImages } from '@/pages/image-viewer-review/lib/sampleImages';

// Gets a demo's chat ready once it's drawn.
export class SampleChat {
  // The ref of what holds the chat.
  static useSampleChat() {
    const chatRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (!chatRef.current) return;
      SampleChat.fillReplyImages(chatRef.current);
      SampleChat.openAtTop(chatRef.current);
    }, []);

    return chatRef;
  }

  // Gives the images in Claude's reply their URLs. A reply shows an image that's on the web or on
  // disk, and Words, which draws it, leaves out one whose URL holds the image itself, as it does
  // once this review is built into one file. So the reply names them for their files, and their
  // URLs go in here. Their size goes in too, so that the chat is as tall as it gets before they've
  // loaded.
  private static fillReplyImages(chat: HTMLElement) {
    for (const drawn of chat.querySelectorAll('img')) {
      const image = SampleImages.IN_REPLY.find(({ name }) => name === drawn.alt);
      if (!image) continue;
      drawn.width = image.width;
      drawn.height = image.height;
      drawn.src = image.url;
    }
  }

  // Has the chat open at its top, where the first image you're to click is. The app's chat opens at
  // its end, and follows it until you scroll up (see ScrollPosition). So once it has got there, it's
  // scrolled up as with the wheel, for which it holds still.
  private static openAtTop(chat: HTMLElement) {
    const list = chat.querySelector('[role="log"]');
    if (!list) return;
    const scrollUp = () => {
      list.dispatchEvent(new WheelEvent('wheel', { deltaY: -1, bubbles: true }));
      list.scrollTo(0, 0);
    };
    list.addEventListener('scroll', scrollUp, { once: true });
  }
}
