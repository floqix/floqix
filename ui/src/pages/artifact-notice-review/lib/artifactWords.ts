import type { Artifact } from '@/lib/bridge';

// What the options say of the commits and pull requests Claude made: what Claude did
// ("Committed"), the name it goes by ("3f2a9c1", "#57"), and how many of each there are
// ("2 commits and a pull request").
export class ArtifactWords {
  // How many characters of a hash show, as git prints one cut short.
  private static readonly SHORT_SHA = 7;

  // What Claude did to make artifact: "Committed", "Opened pull request", or "Opened
  // draft pull request".
  static verb(artifact: Artifact) {
    if (artifact.kind === 'commit') return 'Committed';
    return artifact.draft ? 'Opened draft pull request' : 'Opened pull request';
  }

  // The name artifact goes by: a commit's hash cut short, or a pull request's number,
  // or nothing for one without a number.
  static name(artifact: Artifact) {
    if (artifact.kind === 'commit') return artifact.sha.slice(0, ArtifactWords.SHORT_SHA);
    return artifact.number === undefined ? '' : `#${artifact.number}`;
  }

  // What Claude did and the name, "Committed 3f2a9c1".
  static made(artifact: Artifact) {
    return [ArtifactWords.verb(artifact), ArtifactWords.name(artifact)].filter(Boolean).join(' ');
  }

  // How many commits and pull requests artifacts holds: "a commit", "2 commits and a pull
  // request".
  static count(artifacts: Artifact[]) {
    const commits = artifacts.filter((artifact) => artifact.kind === 'commit').length;
    const pullRequests = artifacts.length - commits;
    return [ArtifactWords.some(commits, 'commit'), ArtifactWords.some(pullRequests, 'pull request')].filter(Boolean).join(' and ');
  }

  // "a commit", "2 commits", or nothing for none.
  private static some(count: number, noun: string) {
    if (count === 0) return '';
    return count === 1 ? `a ${noun}` : `${count} ${noun}s`;
  }
}
