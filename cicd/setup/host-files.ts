/** Puts the files of the baseline in the places that GitLab needs. */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The templates, with their place on GitHub and on GitLab. GitLab fills in the one that is called Default. */
const ISSUE_TEMPLATES = { github: '.github/ISSUE_TEMPLATE', gitlab: '.gitlab/issue_templates' };
const PULL_REQUEST_TEMPLATE = { github: '.github/pull_request_template.md', gitlab: '.gitlab/merge_request_templates/Default.md' };
/** What only works on GitHub: the pipeline, Dependabot, and the version of Claude Code that the pipeline uses. */
const ONLY_ON_GITHUB = ['.github', 'cicd/reviews/package.json'];
/** The lines at the top of a template with its name. GitLab would show them as text. */
const FRONT_MATTER = /^---\n[\s\S]*?\n---\n\n?/;

/** Copies one template to its place on GitLab. */
function copyTemplate(githubPath: string, gitlabPath: string): void {
  if (!existsSync(githubPath)) return;
  mkdirSync(dirname(gitlabPath), { recursive: true });
  writeFileSync(gitlabPath, readFileSync(githubPath, 'utf8').replace(FRONT_MATTER, ''));
}

/** Moves the templates, and deletes what only works on GitHub. */
export function moveFilesForGitLab(folder: string): void {
  const issueTemplates = join(folder, ISSUE_TEMPLATES.github);
  // GitHub can also have a file with settings here, which is not a template.
  const names = existsSync(issueTemplates) ? readdirSync(issueTemplates).filter(name => name.endsWith('.md')) : [];
  for (const name of names) copyTemplate(join(issueTemplates, name), join(folder, ISSUE_TEMPLATES.gitlab, name));
  copyTemplate(join(folder, PULL_REQUEST_TEMPLATE.github), join(folder, PULL_REQUEST_TEMPLATE.gitlab));
  for (const path of ONLY_ON_GITHUB) rmSync(join(folder, path), { recursive: true, force: true });
}
