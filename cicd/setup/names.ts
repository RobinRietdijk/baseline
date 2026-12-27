/** Fills in the names of a new project in the text of the baseline. */

/** The names of a project. */
export interface ProjectNames {
  /** The first part of the code of every spec, such as SHOP. */
  specCode: string;
  /** The name of the project, such as Web shop. */
  projectName: string;
  /** The address of the repo on GitHub, such as my-account/web-shop. */
  repository: string;
}

const PLACEHOLDERS = /PROJECT_NAME|OWNER\/REPOSITORY|PRJ/g;
const BASELINE_NOTE = /<!-- baseline:start -->.*?<!-- baseline:end -->\n*/gs;

/** Returns what is wrong with the names, or an empty list when they can be used. */
export function findMistakes({ specCode, projectName, repository }: ProjectNames): string[] {
  const mistakes: string[] = [];
  if (!/^[A-Z][A-Z0-9]{1,9}$/.test(specCode)) {
    mistakes.push(`the code '${specCode}' must have 2 to 10 capitals or digits, and start with a capital`);
  }
  // The name ends up in TypeScript, HTML, CSS, Markdown and AsciiDoc, where other symbols can have a meaning.
  if (!/^[\p{L}\p{N}](?:[\p{L}\p{N} .,()-]*[\p{L}\p{N}.)])?$/u.test(projectName)) {
    mistakes.push(`the name '${projectName}' can only have letters, digits, spaces and . , ( ) -`);
  }
  if (!/^[\w-]+\/[\w.-]+$/.test(repository)) {
    mistakes.push(`the repository '${repository}' must look like my-account/web-shop`);
  }
  return mistakes;
}

/** Returns the text with the names of the project, and without the note about the baseline. */
export function fillNames(text: string, names: ProjectNames): string {
  const nameOfPlaceholder: Record<string, string> = {
    PRJ: names.specCode,
    PROJECT_NAME: names.projectName,
    'OWNER/REPOSITORY': names.repository,
  };
  const packageName = names.repository.split('/')[1]?.toLowerCase() ?? '';
  return text
    .replace(BASELINE_NOTE, '')
    .replace('"name": "baseline-project"', () => `"name": "${packageName}"`)
    .replace(PLACEHOLDERS, placeholder => nameOfPlaceholder[placeholder] ?? placeholder);
}
