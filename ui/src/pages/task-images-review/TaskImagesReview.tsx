import type { Review } from '@/lib/interfaces/Review';
import { ChatTilesDemo } from './components/ChatTilesDemo';
import { ImagesInTextDemo } from './components/images-in-text-demo/ImagesInTextDemo';
import { ImagesSectionDemo } from './components/ImagesSectionDemo';

// The review of images on a task, which the user asked to paste and upload as in the chat.
// How an image gets there is the same in every option, so they differ in where it goes.
export const review: Review = {
  title: 'Tasks: adding images',
  intro:
    "Every option takes images the way the chat does: paste one, drop it anywhere on the page, or pick it with the +. Click an image to see it larger, and use its ✕ to remove it. What's left to choose is where the images go. It would work the same on New task's page and on a task's own page, and Claude would get the images with the task when it starts.",
  research: [
    {
      name: 'Floqix chat',
      what: 'Paste, drop or +. Images show as 56px tiles over the text, and Claude gets them ahead of it.',
    },
    {
      name: 'GitHub Issues',
      what: 'Paste, drop or a paperclip button. The image goes into the text itself, as a link to the uploaded file.',
      url: 'https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/attaching-files',
    },
    {
      name: 'Linear',
      what: 'Images go in the description, dropped in or added with Insert media in its / menu.',
      url: 'https://linear.app/docs/editor',
    },
    {
      name: 'Jira',
      what: 'Add attachment, under the description, puts files in an Attachments section of their own, as a list or a grid.',
      url: 'https://support.atlassian.com/jira-work-management/docs/add-files-images-and-other-content-to-describe-an-issue/',
    },
    {
      name: 'Trello',
      what: "Files go in the card's Attachments section. You can drop one on a card without opening it.",
      url: 'https://support.atlassian.com/trello/docs/adding-attachments-to-cards/',
    },
    {
      name: 'GitHub Copilot',
      what: "Its cloud agent takes images in an issue's body as part of the task, such as a screenshot, a sketch or a design.",
      url: 'https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/provide-visual-inputs',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Tiles over the description',
      summary: "The chat's own row of small tiles, in the same place: over the text.",
      Demo: ChatTilesDemo,
      pros: ['Exactly what you know from the chat', 'Images stay in view at the top of a long description', 'The least to build'],
      cons: ['At 56px, one screenshot looks much like another when you come back to the task later', 'The first image pushes the text you are typing down'],
      basis: "Floqix's chat",
    },
    {
      letter: 'B',
      name: 'Thumbnails under the description',
      summary: 'Larger thumbnails under the text, numbered so you can write "as in Image 2".',
      Demo: ImagesSectionDemo,
      pros: [
        'Large enough to tell apart days later',
        'Your text stays where it is as you add images',
        'You and Claude can call an image by its number',
      ],
      cons: ['Under a long description, you scroll to see them', 'Removing an image renumbers those after it', 'Looks a little different from the chat'],
      basis: 'Jira and Trello',
    },
    {
      letter: 'C',
      name: 'Images in the text',
      summary: 'Each image goes in at the cursor, and you write on under it.',
      Demo: ImagesInTextDemo,
      pros: ['Each image sits beside the words about it', 'Best for steps to reproduce, with an image for each step'],
      cons: [
        'The most to build: the description is plain text today, and would need an editor and a new saved format',
        'Large images break up a short description',
        'Works least like the chat',
      ],
      basis: 'GitHub Issues and Linear',
    },
  ],
  recommendation:
    "B. It adds images just as the chat does, but suits a task better: you send a chat message and move on, while you may come back to a task days later and need to recognize its images. If looking the same as the chat matters more to you, pick A, which costs a little less to build. C is worth its cost only if you often write step-by-step tasks with an image for each step.",
  wide: true,
};
