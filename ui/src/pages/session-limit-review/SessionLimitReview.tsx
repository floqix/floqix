import type { Review } from '@/lib/interfaces/Review';
import { LimitCheckboxDemo } from './components/limit-checkbox-demo/LimitCheckboxDemo';
import { LimitFieldDemo } from './components/limit-field-demo/LimitFieldDemo';
import { LimitRadioGroupDemo } from './components/limit-radio-group-demo/LimitRadioGroupDemo';
import { UnlimitedCheckboxDemo } from './components/unlimited-checkbox-demo/UnlimitedCheckboxDemo';

// How you limit a project's concurrent sessions, under Advanced in the project's settings:
// with a checkbox, radio buttons, or a number field alone.
export const review: Review = {
  title: 'Limiting a project’s concurrent sessions',
  intro:
    'You picked the hourglass, so this is about the setting itself. Each demo below is the Project settings dialog, which opens from a project’s ⋮ menu. Advanced starts collapsed in the app, and is expanded here to save you a click. In all four, there’s no limit until you set one. The number starts at 3 and goes from 1 to 99, and the up and down arrow keys change it by one. Nothing you save here changes your own projects.',
  research: [
    {
      name: 'MOVEit Transfer',
      what: 'Like A, your idea. “Maximum Total User Count for this Organization is Unlimited” starts checked. Unchecking it shows number fields.',
      url: 'https://www.progress.com/moveit-transfer/documentation/admin-webui-help-pages/-sysadmin-org-dashboard/change-maximum-user-count',
    },
    {
      name: 'Shopify',
      what: 'Like B, the other way around. You check “Limit number of times this discount can be used in total” to set the number.',
      url: 'https://help.shopify.com/en/manual/discounts/discount-types/percentage-fixed-amount',
    },
    {
      name: 'Jenkins',
      what: 'Like B. To limit a project’s concurrent builds, you check Throttle Concurrent Builds, and the number fields open under it.',
      url: 'https://github.com/jenkinsci/throttle-concurrent-builds-plugin/blob/master/src/main/resources/hudson/plugins/throttleconcurrents/ThrottleJobProperty/config.jelly',
    },
    {
      name: 'Transmission, on a Mac',
      what: 'Like B, for active downloads: a checkbox, “Download with maximum of:”, with the number on the same line, grey until you check it.',
      url: 'https://github.com/transmission/transmission/blob/main/macosx/Base.lproj/PrefsWindow.xib',
    },
    {
      name: 'Scion, from Google',
      what: 'Like C. It runs AI agents, and “Max concurrent agents” is two radio buttons: the inherited limit, or Custom, which brings up a number field.',
      url: 'https://github.com/GoogleCloudPlatform/scion/blob/main/web/src/components/pages/broker-area-configure.ts',
    },
    {
      name: 'Windows',
      what: 'Like C. A shared folder’s user limit is “Maximum allowed”, or “Allow this number of users” and a number.',
      url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-r2-and-2008/cc753521(v=ws.10)',
    },
    {
      name: 'Drupal',
      what: 'Like C. A module adds radio buttons for Unlimited or a number, so that forms needn’t ask you to leave a field empty, or type 0 or -1, for unlimited.',
      url: 'https://www.drupal.org/project/unlimited_number',
    },
    {
      name: 'OpenASE',
      what: 'Like D. It runs coding agents, and has this very setting for each project: a number field, Max concurrent agents, that says Unlimited while it’s empty.',
      url: 'https://github.com/PacificStudio/openase/blob/main/web/src/lib/features/settings/components/general-settings.svelte',
    },
    {
      name: 'GitHub Projects',
      what: 'Like D. A column’s limit is one field, and “to remove the limit, clear the entry”.',
      url: 'https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout',
    },
    {
      name: 'Aperant',
      what: 'Runs coding sessions in parallel, with a number field for each project that starts at 3 and goes from 1 to 10. It can’t be unlimited.',
      url: 'https://github.com/AndyMik90/Aperant/blob/develop/apps/desktop/src/renderer/components/QueueSettingsModal.tsx',
    },
    {
      name: 'Automaker',
      what: 'Runs coding agents, with a slider, Max Concurrent Agents, from 1 to 10. It can’t be unlimited either.',
      url: 'https://github.com/AutoMaker-Org/automaker/blob/main/apps/ui/src/components/views/board-view/dialogs/auto-mode-settings-popover.tsx',
    },
    {
      name: 'Microsoft, on checkboxes',
      what: 'Advises against a label where checking the box means not doing something. It also says that typing in a number field should select the option it belongs to, as C does.',
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/ctrl-check-boxes',
    },
    {
      name: 'Nielsen Norman Group, on checkboxes',
      what: 'Says the label should make clear what happens when you check the box.',
      url: 'https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/',
    },
    {
      name: 'Nielsen Norman Group, on switches',
      what: 'Says a switch should take effect at once, with no Save. This dialog has a Save, so none of the options is a switch.',
      url: 'https://www.nngroup.com/articles/toggle-switch-guidelines/',
    },
    {
      name: 'GOV.UK',
      what: 'Shows a related question when you check a box, so you see it only when it matters.',
      url: 'https://design-system.service.gov.uk/components/checkboxes/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'An Unlimited checkbox, your idea',
      summary: 'Unlimited starts checked. Uncheck it, and a number field appears beside it, ready to type over.',
      Demo: UnlimitedCheckboxDemo,
      pros: ['Says Unlimited in plain sight from the start.', 'No number to see until you want one.'],
      cons: ['Backwards from most: unchecking the box is what turns the limit on.', 'With a limit set, the line still says Unlimited, only unchecked.'],
      basis: 'MOVEit Transfer',
    },
    {
      letter: 'B',
      name: 'A Limit checkbox, the same idea turned around',
      summary: 'It starts unchecked. Check it, and the number field finishes the line: Limit concurrent sessions to 3.',
      Demo: LimitCheckboxDemo,
      pros: [
        'The label says what checking it does, so the setting needs no title.',
        'The shortest, and with a limit set, it reads as a sentence.',
        'The usual way around: checking turns it on.',
      ],
      cons: ['Only the small line under it says Unlimited.'],
      basis: 'Shopify, Jenkins, Transmission and GOV.UK',
    },
    {
      letter: 'C',
      name: 'Two radio buttons',
      summary: 'Unlimited, or At most and a number, which is grey until you select it. Clicking or typing in it selects it for you.',
      Demo: LimitRadioGroupDemo,
      pros: ['Both options are spelled out, so there’s nothing to guess.', 'Nothing appears or goes away as you choose.'],
      cons: ['The tallest, for a setting most people will leave alone.'],
      basis: 'Scion, Windows and Drupal',
    },
    {
      letter: 'D',
      name: 'One number field',
      summary: 'It says Unlimited in grey while it’s empty. Type a number to set a limit, and empty it to go back.',
      Demo: LimitFieldDemo,
      pros: ['Nothing to check or select first: you just type.', 'What OpenASE does for the same setting.'],
      cons: [
        'Only the line under it tells you that emptying it goes back to unlimited.',
        'The grey Unlimited can look like an example of what to type, rather than what’s set.',
      ],
      basis: 'OpenASE and GitHub Projects',
    },
  ],
  recommendation:
    'B. It’s your idea turned around, so that checking the box is what turns the limit on. Shopify, Jenkins and Transmission do it that way, and it fits Microsoft’s and Nielsen Norman Group’s advice that a label should say what checking the box does. If you’d rather have the word Unlimited in plain sight, A works well too.',
};
