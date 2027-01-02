import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { WindowTitlebar } from '@/components/window-titlebar/WindowTitlebar';
import type { Review } from '@/lib/interfaces/Review';

// The design reviews in this folder, by name: each is a folder named after its question,
// whose main file has the review's name, ending in Review, and exports review (see
// CLAUDE.md here). TypeScript can't see what a file found this way exports, so the
// glob takes each review to be a Review, as its main file declares it.
const REVIEWS = Object.fromEntries(
  Object.entries(import.meta.glob<Review>('./*/*Review.tsx', { eager: true, import: 'review' })).map(([path, review]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.tsx'.length),
    review,
  ]),
);

// A design review: a question about how part of the app should look or behave, what the
// research into it found, and the options, each with a demo to try, laid out for the user
// to pick one. The page draws the review named name, its main file's name, in place of
// the app's usual page in the file that npm run build-review makes of it, which the user
// opens as a preview (see scripts/build-review.ts), and when the app is started with
// --review=<name> (see main.ts), without reading or saving any sessions. A name no review
// has says so.
//
// review is { title, intro, research, Comparison, options, recommendation }:
// - research: what the research found, each { name, what, url }, name being its source's
// - Comparison: a component that draws the options together, to try one right after another,
//   for a review of something you tell apart by using it, such as how a button answers a
//   press. It has a card of its own over theirs, and a review can do without it
// - options: each { letter, name, summary, Demo, pros, cons, basis }, Demo being a
//   component that draws the option working, and basis the findings it rests on
// - recommendation: which option, and why, in a sentence or two
// - wide: whether each option takes the page's whole width, one under another, for a
//   demo that needs the room, such as a page of the app; otherwise they sit side by
//   side, at least 480px wide each, or as wide as the page when it's narrower
//
// The page sits in the app's centre panel under the title bar, as the chat does: the
// heading in 21px semibold, the sections' titles in 15px semibold, and the rest in 14px
// and 12px grey, the option cards white with the border hairline and 12px corners.
interface ReviewPageProps {
  name: string;
}

export function ReviewPage({ name }: ReviewPageProps) {
  const review = REVIEWS[name];

  useEffect(() => {
    document.title = review ? `Design review: ${review.title}` : 'Design review';
  }, [review]);

  if (!review) {
    const names = Object.keys(REVIEWS);
    return (
      <ReviewFrame>
        <p className="max-w-[72ch] text-review-text">
          There's no design review named {name} in src/pages.{' '}
          {names.length ? `The reviews there: ${names.join(', ')}.` : 'There are none there yet.'}
        </p>
      </ReviewFrame>
    );
  }

  return (
    <ReviewFrame>
      <header className="flex flex-col gap-2">
        <p className="text-small font-medium text-muted-foreground">Design review</p>
        <h1 className="text-heading">{review.title}</h1>
        <p className="max-w-[72ch] text-review-text">{review.intro}</p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-subtitle">What the research found</h2>
        <ul className="flex flex-col gap-2">
          {review.research.map((item) => (
            <li key={item.name} className="flex gap-2">
              <span className="shrink-0 font-medium">{item.name}</span>
              <span className="text-review-text">
                {item.what}
                {item.url && (
                  <>
                    {' '}
                    <a href={item.url} className="text-link underline decoration-link-underline underline-offset-2">
                      Source
                    </a>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-subtitle">The options</h2>
        <div className={review.wide ? 'grid grid-cols-1 gap-4' : 'grid grid-cols-[repeat(auto-fill,minmax(min(480px,100%),1fr))] gap-4'}>
          {review.Comparison && (
            <div className="col-span-full rounded-[12px] border border-border bg-card p-5">
              <review.Comparison />
            </div>
          )}
          {review.options.map((option) => (
            <article
              key={option.letter}
              className="flex flex-col gap-4 rounded-[12px] border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-subtitle">
                  {option.letter}. {option.name}
                </h3>
                <p className="text-review-text">{option.summary}</p>
              </div>
              <option.Demo />
              <div className="grid grid-cols-2 gap-4 text-small-relaxed">
                <div className="flex flex-col gap-1">
                  <p className="font-medium">For</p>
                  <ul className="flex list-disc flex-col gap-1 pl-4 text-review-text">
                    {option.pros.map((pro) => (
                      <li key={pro}>{pro}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Against</p>
                  <ul className="flex list-disc flex-col gap-1 pl-4 text-review-text">
                    {option.cons.map((con) => (
                      <li key={con}>{con}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {option.basis && <p className="text-small text-muted-foreground">Based on: {option.basis}</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2 rounded-[12px] border border-border bg-card p-5">
        <h2 className="text-subtitle">Recommendation</h2>
        <p className="max-w-[80ch] text-review-text">{review.recommendation}</p>
        <p className="text-small text-muted-foreground">Tell Claude the letter you want, or what to change.</p>
      </section>
    </ReviewFrame>
  );
}

// The window a review is drawn in: the title bar, and under it the centre panel, which
// scrolls, with the page's column in it (children).
interface ReviewFrameProps {
  children: ReactNode;
}

function ReviewFrame({ children }: ReviewFrameProps) {
  return (
    <div className="flex h-screen flex-col bg-sidebar">
      <WindowTitlebar />
      <main className="mx-2 mb-2 min-h-0 flex-1 overflow-y-auto rounded-[12px] bg-background [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-8 px-8 py-8 text-body text-foreground">
          {children}
        </div>
      </main>
    </div>
  );
}
