import type { CustomizationKind } from '../customization-kind/customizationKind';
import { CustomizationKinds } from '../customization-kind/customizationKinds';
import type { DemoCustomization } from '../interfaces/DemoCustomization';
import { Library } from './library';

// What's on the Skills page in the demos, all made up for this review: twelve skills, three MCP
// servers and two plugins, forty skills for someone who has collected them for a while, or none.
export class SampleLibrary {
  private static readonly SKILLS = [
    SampleLibrary.skill('accessibility-check', 'Checks a page against WCAG 2.2 and lists what to fix, the worst first.'),
    SampleLibrary.skill('api-design', 'Designs an endpoint with its errors, paging, and versions, before any code.'),
    SampleLibrary.skill('brand-voice', "Writes the way the company does, with the words it uses and those it doesn't."),
    SampleLibrary.skill('code-review', "Reviews a change for bugs, missing tests, and unclear names before it's merged."),
    SampleLibrary.skill('component-tests', "Writes a component's tests the way people use it, not the way it's built."),
    SampleLibrary.skill('data-checks', "Checks a dataset for gaps, duplicates, and values that can't be right."),
    SampleLibrary.skill('db-migrations', 'Writes a migration that can be rolled back, and tries it on a copy of the schema.'),
    SampleLibrary.skill('incident-report', 'Turns a timeline of what happened into a report people can act on.'),
    SampleLibrary.skill('infra-plan', 'Reads a planned change to the infrastructure and says what it would destroy.'),
    SampleLibrary.skill('performance-budget', 'Measures how a page loads against its budget, and says what to cut first.'),
    SampleLibrary.skill('release-notes', 'Writes the release notes from the pull requests that were merged.'),
    SampleLibrary.skill('write-docs', 'Writes and updates the docs for a change, in the style of those there.'),
  ];

  private static readonly MORE_SKILLS = [
    SampleLibrary.skill('changelog-check', 'Checks that a change has its line in the changelog.'),
    SampleLibrary.skill('commit-messages', 'Writes a commit message that says what changed, and why.'),
    SampleLibrary.skill('copy-edit', "Tightens a page's text without changing what it says."),
    SampleLibrary.skill('cost-report', "Breaks down last month's cloud bill and finds what to cut."),
    SampleLibrary.skill('customer-replies', 'Drafts an answer to a customer from their ticket and the docs.'),
    SampleLibrary.skill('dependency-updates', 'Updates one dependency at a time, after reading its release notes.'),
    SampleLibrary.skill('design-tokens', 'Moves hard-coded colors and sizes to the design tokens.'),
    SampleLibrary.skill('error-messages', 'Rewrites an error so that it says what to do next.'),
    SampleLibrary.skill('experiment-report', "Reads an experiment's results and says whether they hold up."),
    SampleLibrary.skill('feature-flags', 'Adds a flag for a feature, and takes out those that are done.'),
    SampleLibrary.skill('form-design', 'Lays out a form with as few fields as it can, and checks its errors.'),
    SampleLibrary.skill('interview-notes', 'Sorts the notes of an interview into themes, each with its quotes.'),
    SampleLibrary.skill('load-tests', 'Writes a load test and finds where the service breaks.'),
    SampleLibrary.skill('localization', 'Pulls out the text to translate, and checks what comes back.'),
    SampleLibrary.skill('log-search', 'Finds the lines in the logs that explain a failure.'),
    SampleLibrary.skill('meeting-notes', 'Turns a transcript into what was decided and who does what.'),
    SampleLibrary.skill('model-comparison', 'Runs two models on the same examples, and shows where they differ.'),
    SampleLibrary.skill('notebook-cleanup', 'Turns an exploratory notebook into a module with tests.'),
    SampleLibrary.skill('on-call-handoff', 'Sums up the week for whoever is on call next.'),
    SampleLibrary.skill('pull-requests', 'Opens a pull request that says what changed and how it was tested.'),
    SampleLibrary.skill('query-tuning', "Reads a slow query's plan and suggests an index."),
    SampleLibrary.skill('refactoring', 'Changes code in small steps, with the tests passing after each.'),
    SampleLibrary.skill('schema-docs', 'Documents each table and column from how the code uses it.'),
    SampleLibrary.skill('secret-scan', "Looks for keys and tokens before they're committed."),
    SampleLibrary.skill('survey-summary', 'Groups the answers to a survey, with a count for each group.'),
    SampleLibrary.skill('test-flakes', 'Runs a flaky test until it fails, and finds out why.'),
    SampleLibrary.skill('threat-model', 'Lists how a feature could be misused, and what stops it.'),
    SampleLibrary.skill('training-runs', 'Starts a training run, watches its loss, and stops it if it diverges.'),
  ];

  private static readonly REST = [
    SampleLibrary.item(CustomizationKinds.MCP_SERVER, 'browser', 'Opens pages, clicks and types in them, and takes screenshots.'),
    SampleLibrary.item(CustomizationKinds.MCP_SERVER, 'error-reports', 'Reads the errors that your apps report.'),
    SampleLibrary.item(CustomizationKinds.MCP_SERVER, 'issue-tracker', "Reads and updates your team's issues."),
    SampleLibrary.item(CustomizationKinds.PLUGIN, 'release-tools', 'Two skills and a command for cutting a release.'),
    SampleLibrary.item(CustomizationKinds.PLUGIN, 'test-runner', 'Runs the tests that a change touches, and explains what fails.'),
  ];

  static readonly FEW = new Library([...SampleLibrary.SKILLS, ...SampleLibrary.REST]);

  // The same, with the folder of incident-report gone.
  static readonly ONE_GONE = new Library(SampleLibrary.FEW.items.map((item) => (item.name === 'incident-report' ? { ...item, gone: true } : item)));

  static readonly MANY = new Library([...SampleLibrary.SKILLS, ...SampleLibrary.MORE_SKILLS, ...SampleLibrary.REST]);

  static readonly NONE = new Library([]);

  // What Add skills adds in the demo that starts with none.
  static readonly SKILLS_ONLY = new Library(SampleLibrary.SKILLS);

  // The IDs of the skills, MCP servers and plugins called names.
  static ids(...names: string[]) {
    return SampleLibrary.MANY.items.filter((item) => names.includes(item.name)).map((item) => item.id);
  }

  private static skill(name: string, description: string) {
    return SampleLibrary.item(CustomizationKinds.SKILL, name, description);
  }

  private static item(kind: CustomizationKind, name: string, description: string): DemoCustomization {
    return { id: `${kind.one}:${name}`, kind, name, description };
  }
}
