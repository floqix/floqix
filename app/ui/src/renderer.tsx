import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary, CrashPage } from '@/components/common/error-boundary/ErrorBoundary';
import { ClaudeModels } from '@/components/claude-input/components/text-box/services/claude-models/claudeModels';
import { KnownCustomizations } from '@/components/project-page/components/project-skills-tab/services/knownCustomizations';
import { Sessions } from '@/components/sidebar/services/sessions/sessions';
import { HostHealths } from '@/services/hostHealths';
import { HostStatuses } from '@/services/hostStatuses';
import { HostVersions } from '@/services/host-versions/hostVersions';
import { AccountUsage } from '@/services/account-usage/accountUsage';
import { ButtonPresses } from '@/services/button-presses/buttonPresses';
import { PageHangLog } from '@/services/page-hang-log/pageHangLog';
import { PagePerformance } from '@/services/page-performance/pagePerformance';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';
import { HostSignIns } from '@/services/hostSignIns';
import { KnownProjectCustomizations } from '@/services/knownProjectCustomizations';
import { NewProjectOpener } from '@/services/newProjectOpener';
import { SessionStore } from '@/services/session-store/sessionStore';
import { ReviewPage } from '@/pages/ReviewPage';
import { MainPage } from '@/pages/MainPage';
import './styles/app.css';

// The page's services, each made once, here, and provided to the whole page (see draw),
// where a component asks for one with its use hook, such as
// PagePerformance.usePagePerformance (see "Classes" in the coding-style skill, in
// .claude/skills/ at the repository's root). What the page measures of its own speed, for
// the Performance page, is made before anything else, so it watches from the moment the
// page loads, and after it what logs each hang that it finds (PageHangLog). The sessions
// (Sessions) are made later, once they're
// read, for the main page alone. The models claude offers (ClaudeModels) are asked for
// only once a chat's text box shows, and what Claude would have in each project
// (KnownProjectCustomizations) and what you've added to it yourself (KnownCustomizations)
// are kept from when a page first reads them. Which features in development are on
// (FeaturesInDevelopment) is known from the start, so a feature that's on shows as the
// page first draws.
const pagePerformance = new PagePerformance();
const pageHangLog = new PageHangLog(pagePerformance);
const hostStatuses = new HostStatuses();
const hostHealths = new HostHealths();
const hostVersions = new HostVersions();
const hostSignIns = new HostSignIns();
const accountUsage = new AccountUsage();
const claudeModels = new ClaudeModels();
const knownCustomizations = new KnownCustomizations();
const knownProjectCustomizations = new KnownProjectCustomizations();
const sessionStore = new SessionStore();
const newProjectOpener = new NewProjectOpener();
const featuresInDevelopment = new FeaturesInDevelopment();

// Shows each press of a button from now on. No component asks for it, as it marks the
// buttons itself, so the page isn't provided with it.
new ButtonPresses();

// The element in index.html that the page is drawn in.
const container = document.getElementById('root');
if (!container) throw new Error('index.html has no element with the ID root to draw the page in.');
const root = createRoot(container);

// Draws page, or, should it crash outside the parts that take a crash in their own
// place, a screen that says so (CrashPage) rather than an empty window. Every part of it
// can ask for the page's services.
function draw(page: ReactNode) {
  root.render(
    <PagePerformance.Context value={pagePerformance}>
      <HostStatuses.Context value={hostStatuses}>
        <HostHealths.Context value={hostHealths}>
          <HostVersions.Context value={hostVersions}>
            <HostSignIns.Context value={hostSignIns}>
              <AccountUsage.Context value={accountUsage}>
                <ClaudeModels.Context value={claudeModels}>
                  <KnownCustomizations.Context value={knownCustomizations}>
                    <KnownProjectCustomizations.Context value={knownProjectCustomizations}>
                      <SessionStore.Context value={sessionStore}>
                        <FeaturesInDevelopment.Context value={featuresInDevelopment}>
                          <NewProjectOpener.Context value={newProjectOpener}>
                            <PageHangLog.Context value={pageHangLog}>
                              <ErrorBoundary fallback={(_tryAgain, error) => <CrashPage error={error} />}>{page}</ErrorBoundary>
                            </PageHangLog.Context>
                          </NewProjectOpener.Context>
                        </FeaturesInDevelopment.Context>
                      </SessionStore.Context>
                    </KnownProjectCustomizations.Context>
                  </KnownCustomizations.Context>
                </ClaudeModels.Context>
              </AccountUsage.Context>
            </HostSignIns.Context>
          </HostVersions.Context>
        </HostHealths.Context>
      </HostStatuses.Context>
    </PagePerformance.Context>,
  );
}

// Built into a design review's file, which names the review on the page's element (see
// scripts/build-review.ts), or started with --review=<Name> (see main.ts), the page is that
// review instead (see ReviewPage), and leaves the sessions alone. Otherwise it draws once
// the sessions saved when the app last closed are read, so they're there from the start,
// with the one Sessions that keeps them from then on, which the main page gets.
const review = container.dataset.review ?? new URLSearchParams(location.search).get('review');
if (review) {
  draw(<ReviewPage name={review} />);
} else {
  sessionStore.load().then((saved) => {
    const sessions = new Sessions(sessionStore, saved);
    pageHangLog.follow(sessions);
    draw(
      <Sessions.Context value={sessions}>
        <MainPage saved={saved} />
      </Sessions.Context>,
    );
  });
}
