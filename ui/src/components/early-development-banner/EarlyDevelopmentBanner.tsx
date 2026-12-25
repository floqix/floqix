import { useState } from 'react';
import { InfoCircle } from '@mynaui/icons-react';
import { Banner } from '@/components/common/Banner';
import { EarlyDevelopment } from '@/lib/early-development/earlyDevelopment';
import { DismissedBanner } from './lib/dismissedBanner';

// The banner at the top of the centre panel that says Floqix is in early development, from
// the first time an installed copy of the app starts until you close it (see
// EarlyDevelopment): "Floqix is in early development.", then Report a problem, which
// opens a new issue on GitHub with the app's version and operating system filled in, and
// a ✕, which hides it for good, even after the app restarts (DismissedBanner). A copy run
// from source shows it only when started with --early-development-banner. When the update
// banner shows too, it's under this one (see MainPage), so it never moves this one down
// as it comes.
//
// Its look is Banner's, as the update banner's is: an i in a circle in the accent blue,
// the words, Report a problem as a link, and a ✕ whose tooltip says the banner won't show
// again.
export function EarlyDevelopmentBanner() {
  const showsBanner = EarlyDevelopment.useShowsBanner();
  const newIssueLink = EarlyDevelopment.useNewIssueLink();
  const [dismissed, setDismissed] = useState(DismissedBanner.isDismissed);
  // Once both answers are in, so the link never comes after the words.
  if (!showsBanner || !newIssueLink || dismissed) return null;

  function handleDismiss() {
    DismissedBanner.remember();
    setDismissed(true);
  }

  return (
    <Banner
      icon={<InfoCircle size={16} aria-hidden="true" />}
      tone="news"
      actions={
        <a
          href={newIssueLink}
          className="shrink-0 cursor-pointer rounded-sm text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Report a problem
        </a>
      }
      closeTooltip="Don't show this again"
      onClose={handleDismiss}
    >
      Floqix is in early development.
    </Banner>
  );
}
