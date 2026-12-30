/** Puts the files of the baseline in the places that the website of the project needs. */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { type Host } from './host.ts';

/** The templates, with their place on GitHub and on GitLab. GitLab fills in the one that is called Default. */
const ISSUE_TEMPLATES = { github: '.github/ISSUE_TEMPLATE', gitlab: '.gitlab/issue_templates' };
const PULL_REQUEST_TEMPLATE = { github: '.github/pull_request_template.md', gitlab: '.gitlab/merge_request_templates/Default.md' };
/** The templates and the pipeline, which only work on GitHub. */
const GITHUB_FOLDER = '.github';
/** What the skills need to know about the website. The page of the baseline itself is about GitHub. */
const PLATFORM_PAGE = { used: '.claude/skills/git/platform.md', gitlab: '.claude/skills/git/platform-gitlab.md' };
/** The lines at the top of a template with its name. GitLab would show them as text. */
const FRONT_MATTER = /^---\n[\s\S]*?\n---\n\n?/;

/** Copies one template to its place on GitLab. */
function copyTemplate(githubPath: string, gitlabPath: string): void {
  if (!existsSync(githubPath)) return;
  mkdirSync(dirname(gitlabPath), { recursive: true });
  writeFileSync(gitlabPath, readFileSync(githubPath, 'utf8').replace(FRONT_MATTER, ''));
}

/** Moves the templates to where GitLab looks for them, and deletes what only works on GitHub. */
function moveFilesForGitLab(folder: string): void {
  const issueTemplates = join(folder, ISSUE_TEMPLATES.github);
  // GitHub can also have a file with settings here, which is not a template.
  const names = existsSync(issueTemplates) ? readdirSync(issueTemplates).filter(name => name.endsWith('.md')) : [];
  for (const name of names) copyTemplate(join(issueTemplates, name), join(folder, ISSUE_TEMPLATES.gitlab, name));
  copyTemplate(join(folder, PULL_REQUEST_TEMPLATE.github), join(folder, PULL_REQUEST_TEMPLATE.gitlab));
  rmSync(join(folder, GITHUB_FOLDER), { recursive: true, force: true });
}

/** Keeps only the page about the website of the project, always with the same name, so that the skills can refer to it. */
function choosePlatformPage(folder: string, host: Host): void {
  const gitlabPage = join(folder, PLATFORM_PAGE.gitlab);
  if (!existsSync(gitlabPage)) return;
  if (host === 'gitlab') renameSync(gitlabPage, join(folder, PLATFORM_PAGE.used));
  else rmSync(gitlabPage);
}

/** Moves and deletes files until a project only has those for its own website. */
export function fitFilesToHost(folder: string, host: Host): void {
  choosePlatformPage(folder, host);
  if (host === 'gitlab') moveFilesForGitLab(folder);
}
