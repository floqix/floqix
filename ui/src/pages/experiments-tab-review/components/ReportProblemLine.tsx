import { DemoStyles } from '@/pages/experiments-tab-review/lib/demoStyles';

// The line under the list of experiments: to turn one off when it gives you trouble, and
// report it, with a link that opens a new issue on GitHub, as the Updates tab's Report a
// problem does. Its look is the line under the Updates tab's recent versions: 12px grey,
// 16px in, its link in the link blue.
export function ReportProblemLine() {
  return (
    <p className="px-4 text-small text-pretty text-muted-foreground">
      If an experiment gives you trouble, turn it off and{' '}
      <a href={DemoStyles.NEW_ISSUE} className={DemoStyles.LINK}>
        report the problem
      </a>{' '}
      on GitHub.
    </p>
  );
}
