import after from '../samples/after.png';
import before from '../samples/before.png';
import newIcon from '../samples/new-icon.png';
import onMyPhone from '../samples/on-my-phone.png';
import wateringPlan from '../samples/watering-plan.png';
import wholeYear from '../samples/whole-year.png';
import type { ChatImage } from './interfaces/ChatImage';

// The images in the demos' chat, in the order they come in it: screenshots of a site made up for
// this review.
export class SampleImages {
  // Those you sent with your message.
  static readonly SENT: ChatImage[] = [
    { name: 'watering-plan.png', url: wateringPlan, width: 2560, height: 1440 },
    { name: 'on-my-phone.png', url: onMyPhone, width: 1170, height: 2532 },
    { name: 'whole-year.png', url: wholeYear, width: 1280, height: 4372 },
  ];

  // Those in Claude's reply.
  static readonly IN_REPLY: ChatImage[] = [
    { name: 'Before', url: before, width: 1440, height: 720 },
    { name: 'After', url: after, width: 1440, height: 720 },
  ];

  // The one attached to the message you're writing.
  static readonly ATTACHED: ChatImage = { name: 'new-icon.png', url: newIcon, width: 160, height: 160 };
}
