import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { MarkdownFile } from '../markdown-file/markdownFile.ts';

// Floqix's repository, as it's checked out here, and its pages on GitHub.
export class Repository {
  static readonly URL = 'https://github.com/floqix/floqix';
  // Where someone reports a problem.
  static readonly REPORT = `${Repository.URL}/issues/new?template=problem.yml`;

  private readonly folder: string;

  constructor(folder: string) {
    this.folder = folder;
  }

  // The page on GitHub of a file here, at a heading's anchor if one is given. Fails when the file
  // isn't there, or has no such heading.
  urlOf(file: string, anchor?: string) {
    const path = this.pathOf(file);
    const url = `${Repository.URL}/blob/main/${path}`;
    if (!existsSync(file)) throw new Error(`There's no ${path} in the repository.`);
    if (!anchor) return url;
    const markdown = new MarkdownFile(readFileSync(file, 'utf8'));
    if (!markdown.hasAnchor(anchor)) throw new Error(`${path} has no heading with the anchor #${anchor}.`);
    return `${url}#${anchor}`;
  }

  // The page on GitHub where someone can edit a file, which GitHub makes a pull request of.
  editUrlOf(file: string) {
    return `${Repository.URL}/edit/main/${this.pathOf(file)}`;
  }

  private pathOf(file: string) {
    return relative(this.folder, resolve(file)).replaceAll(sep, '/');
  }
}
