/** Brings the changes in the baseline since the last time into a project that was made from it. */
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fillFolder, SETUP_FOLDERS } from './fill-folder.ts';
import { listGitPaths, runGit, saveFiles, tryGit, withFilesOf } from './git.ts';
import { readLicense } from './license.ts';
import { type ProjectNames } from './names.ts';
import { readRecord, RECORD_FILE, writeRecord } from './record.ts';

/** The files of pnpm that older versions of the baseline had in the main folder. The project can also use them for its own packages. */
const OLD_PNPM_FILES = ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml'];

/** Files with the content or a choice of the project itself. The baseline only has examples of them, so a change there means nothing for the project. */
const PROJECT_FILES = [
  'cicd/specs/test-marks.ts',
  'documents/project/checks.md',
  'documents/project/history.md',
  'documents/project/lessons.md',
  'documents/project/roadmap.md',
  'cicd/spec-document/logo.svg',
  // The place of the logo in older versions.
  'documents/spec/build/logo.svg',
  'documents/spec/product.adoc',
  'documents/spec/security.adoc',
  ...OLD_PNPM_FILES,
];

/** What happened in an update. */
export interface UpdateResult {
  /** Whether the baseline has changes that the project didn't have. */
  hasNews: boolean;
  /** Files that the baseline changed, but that the project doesn't have any more. They stay away. */
  skipped: string[];
  /** Files that both changed in the same place. Git put both versions in them. */
  conflicts: string[];
  /** Files of pnpm in the main folder that the baseline moved to cicd/. The update leaves them there, because it can't see whether the project uses them. */
  oldPnpmFiles: string[];
}

/** Makes a commit in the repo of the project with a version of the baseline as the project would have it, and returns that commit. No branch has it. */
function commitFilledVersion(projectFolder: string, baselineFolder: string, version: string, names: ProjectNames, parents: string[]): string {
  const files = withFilesOf(baselineFolder, version, filesFolder => {
    fillFolder(filesFolder, names, readLicense(filesFolder));
    for (const path of [...SETUP_FOLDERS, ...PROJECT_FILES]) rmSync(join(filesFolder, path), { recursive: true, force: true });
    return saveFiles(projectFolder, filesFolder);
  });
  const author = ['-c', 'user.name=baseline', '-c', 'user.email=baseline@localhost'];
  return runGit(projectFolder, ...author, 'commit-tree', files, '-m', version, ...parents.flatMap(parent => ['-p', parent]));
}

/** Returns the files that git could not merge. The states are the two letters that 'git status' gives, such as DU. */
function listUnmerged(projectFolder: string, hasState: (state: string) => boolean): string[] {
  return listGitPaths(projectFolder, 'status', '--porcelain', '-z', '--no-renames')
    .filter(line => /^(?:DD|AU|UD|UA|DU|AA|UU) /.test(line) && hasState(line.slice(0, 2)))
    .map(line => line.slice(3));
}

/**
 * Brings the changes into the files of the project, without a commit. The newest version is the current commit of the baseline folder.
 * It fills in the names in the old and the new version, and lets git merge only the difference between those two into the project.
 */
export function updateProject(projectFolder: string, baselineFolder: string): UpdateResult {
  if (runGit(projectFolder, 'status', '--porcelain') !== '') throw new Error('The project has changes that are not committed yet.');
  const { commit: oldVersion, names, ...others } = readRecord(projectFolder);
  const newVersion = runGit(baselineFolder, 'rev-parse', 'HEAD');
  if (newVersion === oldVersion) return { hasNews: false, skipped: [], conflicts: [], oldPnpmFiles: [] };

  const oldCommit = commitFilledVersion(projectFolder, baselineFolder, oldVersion, names, []);
  const newCommit = commitFilledVersion(projectFolder, baselineFolder, newVersion, names, [oldCommit]);
  // This fails when there are conflicts. They are listed below. With this setting, a file that only the project has, such as its logo, moves
  // along when the baseline moves its folder.
  const merged = tryGit(projectFolder, '-c', 'merge.directoryRenames=true', 'cherry-pick', '--no-commit', '--allow-empty', newCommit);

  const skipped = listUnmerged(projectFolder, state => state === 'DU');
  if (skipped.length > 0) runGit(projectFolder, 'rm', '--quiet', '--', ...skipped);
  const conflicts = listUnmerged(projectFolder, () => true);
  if (!merged && skipped.length === 0 && conflicts.length === 0) throw new Error('Git could not bring in the changes.');

  writeRecord(projectFolder, { ...others, commit: newVersion, names });
  runGit(projectFolder, 'add', RECORD_FILE);
  const hasFile = (version: string, path: string) => tryGit(baselineFolder, 'cat-file', '-e', `${version}:${path}`);
  const oldPnpmFiles = OLD_PNPM_FILES
    .filter(path => hasFile(oldVersion, path) && !hasFile(newVersion, path) && existsSync(join(projectFolder, path)));
  return { hasNews: true, skipped, conflicts, oldPnpmFiles };
}
