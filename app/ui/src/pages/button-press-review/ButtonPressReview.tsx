import type { Review } from '@/lib/interfaces/Review';
import { LightenDemo } from './components/LightenDemo';
import { PressComparison } from './components/PressComparison';
import { RingDemo } from './components/RingDemo';
import { ShrinkDemo } from './components/ShrinkDemo';
import { SinkDemo } from './components/SinkDemo';
import { WorkingDemo } from './components/working-demo/WorkingDemo';

// How the app's near-black buttons show that they're pressed, which they hardly do: with their
// colour alone (LightenDemo), by drawing in too (ShrinkDemo), by sinking (SinkDemo), or with a ring
// that the click leaves (RingDemo), all four together in PressComparison; and, with any of them, how
// the two that wait for a host without a word say that they're working (WorkingDemo). See "Design
// reviews" in src/pages/CLAUDE.md.
export const review: Review = {
  title: 'Showing that a black button was clicked',
  intro:
    "How should a black button, such as New task, Create project, or Send, show that you clicked it? It gets darker now, but it starts so close to black that you can't tell. A to D are four ways to show the press, so pick one. Whichever you pick, the grey, red, and blue buttons get it too, so every filled button in the app answers the same way. E is about two buttons that don't say when they're still working, and goes with any of them.",
  research: [
    {
      name: 'Colour, measured',
      what: 'On a scale of lightness from 0 to 100, pressing a black button in the app changes it by 2. Pressing a grey one changes it by 8. Each gets darker by the same share of its own lightness, and black has almost none to lose.',
    },
    {
      name: 'Timing, measured',
      what: 'The press also fades in over 0.2 seconds, so a quick click ends before it has shown. A click of 0.05 seconds showed about two thirds of the change, and one of 0.02 seconds usually none. Enter clicks a button without showing a press at all.',
    },
    {
      name: 'Apple',
      what: '"Always include a press state for a custom button." Without one, people can\'t tell whether the button takes their clicks.',
      url: 'https://developer.apple.com/design/human-interface-guidelines/buttons',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'A very slight change of colour or a very short movement is enough, if it comes within 0.1 to 0.15 seconds. When it comes later, people press again.',
      url: 'https://www.nngroup.com/articles/button-states-communicate-interaction/',
    },
    {
      name: 'Touch study, 2016',
      what: 'On a touchscreen, 24 people gave buttons worse ratings once they took longer than 0.1 to 0.15 seconds to answer. The author recommends 0.03 to 0.085 seconds.',
      url: 'https://theses.gla.ac.uk/7075/',
    },
    {
      name: 'Colour study, 2014',
      what: '624 people judged how different two colours have to be at each size. On something as tall as these buttons, half of people would see a change of about 6 in lightness, and four in five one of about 10. They compared still squares, none as dark as our black, so take it as a yardstick.',
      url: 'https://graphics.cs.wisc.edu/Papers/2014/SAS14/',
    },
    {
      name: 'Carbon',
      what: 'Its dark grey button gets lighter as you point at it and lighter again as you press it: 24, 30, then 47 on the same scale. Its blue one gets darker.',
      url: 'https://www.carbondesignsystem.com/building-blocks/foundations/color/tokens',
    },
    {
      name: 'Radix Themes',
      what: 'On a light page, its near-black button gets lighter too: 12, 20, then 24. Buttons in its usual shades get darker, as they do in A.',
      url: 'https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/_internal/base-button.css',
    },
    {
      name: 'Atlassian',
      what: 'Its near-black fill does the same: 17, 26, then 35. Its blue one gets darker.',
      url: 'https://atlassian.design/components/tokens/all-tokens',
    },
    {
      name: 'Vercel',
      what: 'Its guidelines disagree: a pressed button should have more contrast than one at rest. Black on a white page has no more to give, which is a reason to add a second sign.',
      url: 'https://vercel.com/design/guidelines',
    },
    {
      name: 'Polaris',
      what: "In Shopify's older React library, the black button starts at 20, where ours starts at 12, so it has room to get darker. As you press it, a shadow shows inside its top edge and its label moves down 1px. Ours could start lighter too, but then every black button would look different at rest.",
      url: 'https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/Button/Button.module.css',
    },
    {
      name: 'GOV.UK',
      what: 'Its button moves down 2px while pressed, to look pushed in, and still takes clicks where its edge was.',
      url: 'https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/button/_mixin.scss',
    },
    {
      name: 'Emil Kowalski',
      what: 'Shrinking a button to 97% while pressed is an easy way to make an interface feel more responsive. On our round Send button that comes to less than half a pixel a side, so B draws in by 2px whatever the size.',
      url: 'https://emilkowal.ski/ui/7-practical-animation-tips',
    },
    {
      name: 'HeroUI',
      what: 'Its buttons shrink while you press them: small ones to 98%, medium ones to 97%, and large ones to 96%.',
      url: 'https://github.com/heroui-inc/heroui/blob/v3/packages/styles/components/button.css',
    },
    {
      name: 'Ant Design',
      what: "A click sends a wave out from the button's edge. Its FAQ says how to turn that off.",
      url: 'https://ant.design/components/button',
    },
    {
      name: 'Material',
      what: 'Its buttons for the web go on showing a press for at least 0.225 seconds, however quick the click. Ours would for about half as long.',
      url: 'https://github.com/material-components/material-web/blob/main/ripple/internal/ripple.ts',
    },
    {
      name: 'WCAG on clicks',
      what: 'You should be able to take a click back, such as by sliding off the button before you let go. The press has to stop showing then, or it says something that isn\'t so.',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html',
    },
    {
      name: 'WCAG on motion',
      what: "A change of size counts as motion, and a change of colour doesn't. So with reduced motion, only the colour changes.",
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html',
    },
  ],
  Comparison: PressComparison,
  options: [
    {
      letter: 'A',
      name: 'It gets lighter',
      summary: 'Black gets a step lighter as you point at it, and a bigger one as you press it. The other colours still get darker, by the same amount. Nothing moves.',
      Demo: LightenDemo,
      pros: [
        'Pressing changes its lightness by 10, where it changes by 2 now.',
        'The smallest change to build: the colours come from one rule, and the buttons keep their shape.',
        'Nothing in the app moves that stayed still before.',
      ],
      cons: ['Colour is the only sign, and on the small Send button the pointer covers much of it.', 'Black gets lighter where grey gets darker, so the two answer in opposite ways.'],
      basis: 'Carbon, Radix Themes, Atlassian, and the colour study.',
    },
    {
      letter: 'B',
      name: 'It gets lighter and draws in',
      summary: "A's colours, and the button also draws in by 2px on every side while you hold it, then eases back out. Its label stays still and sharp.",
      Demo: ShrinkDemo,
      pros: [
        "You see it all around the button's edge, where the pointer doesn't cover it.",
        "It doesn't rest on colour alone, so it shows in a Windows contrast theme too, where A and D show nothing.",
        'It looks the same on every colour of button, and shows as well on the round Send as on a wide one.',
      ],
      cons: [
        "The app's filled buttons stay still now. These would move on every click, if only by 2px.",
        'With reduced motion, only the colour changes.',
        'More to build than A: Allow once and the arrow beside it are two buttons in one shape, which has to draw in as one.',
      ],
      basis: 'Emil Kowalski, HeroUI, Nielsen Norman Group, and WCAG on motion.',
    },
    {
      letter: 'C',
      name: 'It sinks in',
      summary: 'The thin light edge that makes a button look raised gives way to a shadow inside it, and the label moves down 1px, as a key does.',
      Demo: SinkDemo,
      pros: ['It follows from how the buttons look now, slightly raised.', 'The label moving is a second sign besides the colour.'],
      cons: [
        'A shadow hardly shows on black, so the button has to get lighter for you to see it, and it still shows best on grey.',
        "It changes the least of the four, so it's the easiest to miss.",
      ],
      basis: 'GOV.UK and Polaris.',
    },
    {
      letter: 'D',
      name: 'The click leaves a ring',
      summary: "A's colours, and once you let go, a ring spreads from the button and fades over half a second.",
      Demo: RingDemo,
      pros: ['It outlasts the click, so you can still see it when you look up.', "It shows that the click counted, not only that the button went down: slide off, and there's no ring."],
      cons: [
        'Most black buttons close their dialog or open a page, and the ring goes with them before you see it.',
        "It's the most movement of the four, on every click.",
        'It spreads where the grey outline of keyboard focus shows.',
      ],
      basis: 'Ant Design.',
    },
    {
      letter: 'E',
      name: "It says it's working",
      summary:
        "With any of A to D. On a project's Settings tab, Save shows nothing while the app checks a folder you've changed. In New project, Create project only fades. When the app isn't connected to the host, it waits up to 10 seconds for it. Both would say what they're doing, after a spinner, as Resync all does.",
      Demo: WorkingDemo,
      pros: [
        "You can tell a slow answer from a click that didn't count.",
        "Resync all, on a skill's page, does the same already.",
        "The spinner waits for 0.2 seconds, so a quick save doesn't flicker.",
      ],
      cons: ['The button gets wider or narrower as its words change.', 'It changes two buttons, not how all of them answer a click, so it could also be done by itself.'],
      basis: 'Apple, whose buttons can show a spinner beside a label such as "Checking out…", and Vercel, which waits 0.15 to 0.3 seconds before a spinner shows.',
    },
  ],
  recommendation:
    "B, with E. What's wrong now is that the only sign is a change of colour you can't see. A makes that change visible. B adds a second sign, which shows around the pointer, looks the same on every button, and is over as soon as you let go. If you'd rather nothing moved, A by itself fixes the cause.",
};
