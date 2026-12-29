/** Reads files from the repo. Every path is relative to the main folder and has forward slashes. */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAIN_FOLDER = join(import.meta.dirname, '../..');

/** The text of every page, by the path of its file. */
export type Pages = Map<string, string>;

/** One line of a file. */
export interface FileLine {
  filePath: string;
  lineText: string;
}

/** Returns the paths that 'git ls-files -z' gives. Without -z, git changes the letters with accents in them. */
function runGitListFiles(...gitArguments: string[]): string[] {
  const output = execFileSync('git', ['ls-files', '-z', ...gitArguments], { cwd: MAIN_FOLDER, encoding: 'utf8' });
  return output.split('\0').filter(filePath => filePath !== '');
}

/** Returns whether a file exists. */
export function fileExists(filePath: string): boolean {
  const fullPath = join(MAIN_FOLDER, filePath);
  return existsSync(fullPath) && statSync(fullPath).isFile();
}

/** Returns the text of a file, with the same line endings on every computer. */
function readTextFile(filePath: string): string {
  return readFileSync(join(MAIN_FOLDER, filePath), 'utf8').replaceAll('\r\n', '\n');
}

/** Returns the paths of the files that match the patterns: those in git, and new ones that git does not ignore. */
export function listFiles(...patterns: string[]): string[] {
  const filePaths = runGitListFiles('--cached', '--others', '--exclude-standard', '--', ...patterns);
  return [...new Set(filePaths)].filter(fileExists);
}

/**
 * Returns the lines that contain a text, in all files except those in the excluded folders. It skips files that are not text, and new
 * files that git ignores. Stops with an error when git can't search.
 */
export function findLines(searchText: string, excludedFolders: string[]): FileLine[] {
  const excludedPaths = excludedFolders.map(folderPath => `:(exclude)${folderPath}`);
  // The settings of a user can add colours and the numbers of lines and columns.
  const outputOptions = ['-z', '--no-color', '--no-line-number', '--no-column'];
  const gitArguments = ['grep', ...outputOptions, '-I', '--untracked', '--fixed-strings', '-e', searchText, '--', '.', ...excludedPaths];
  const { status, stdout, stderr } = spawnSync('git', gitArguments, { cwd: MAIN_FOLDER, encoding: 'utf8', maxBuffer: Infinity });
  // Git gives 1 when it finds nothing, and a higher number after an error.
  if (status !== 0 && status !== 1) throw new Error(`git grep failed: ${stderr}`);
  return stdout.split('\n').filter(outputLine => outputLine !== '').map(outputLine => {
    const [filePath = '', lineText = ''] = outputLine.split('\0');
    return { filePath, lineText };
  });
}

/** Returns the text without its code blocks. */
export function removeCodeBlocks(text: string): string {
  return text.replace(/^----$.*?^----$/gms, '');
}

/** Returns the AsciiDoc pages in a folder, without their code blocks. */
export function readPages(folderPath: string): Pages {
  const pagePaths = listFiles(`${folderPath}/*.adoc`);
  return new Map(pagePaths.map(pagePath => [pagePath, removeCodeBlocks(readTextFile(pagePath))]));
}
