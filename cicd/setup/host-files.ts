/** Puts the files of the baseline in the places that GitLab needs. */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The templates for issues and pull requests, with their place on GitHub and on GitLab. GitLab fills in the one that is called Default. */
const TEMPLATES = [
  ['.github/ISSUE_TEMPLATE/feature.md', '.gitlab/issue_templates/feature.md'],
  ['.github/ISSUE_TEMPLATE/bug.md', '.gitlab/issue_templates/bug.md'],
  ['.github/pull_request_template.md', '.gitlab/merge_request_templates/Default.md'],
] as const;
/** What only works on GitHub: the pipeline, Dependabot, and the version of Claude Code that the pipeline uses. */
const ONLY_ON_GITHUB = ['.github', 'cicd/reviews/package.json'];
/** The lines at the top of a template with its name. GitLab would show them as text. */
const FRONT_MATTER = /^---\n[\s\S]*?\n---\n\n?/;

/** Moves the templates, and deletes what only works on GitHub. */
export function moveFilesForGitLab(folder: string): void {
  for (const [githubPath, gitlabPath] of TEMPLATES) {
    if (!existsSync(join(folder, githubPath))) continue;
    mkdirSync(dirname(join(folder, gitlabPath)), { recursive: true });
    writeFileSync(join(folder, gitlabPath), readFileSync(join(folder, githubPath), 'utf8').replace(FRONT_MATTER, ''));
  }
  for (const path of ONLY_ON_GITHUB) rmSync(join(folder, path), { recursive: true, force: true });
}
