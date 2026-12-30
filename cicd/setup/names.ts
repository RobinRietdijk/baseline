/** Fills in the names of a new project in the text of the baseline. */
import { fitTextToHost, type Host } from './host.ts';

/** The names of a project. */
export interface ProjectNames {
  /** The first part of the code of every spec, such as SHOP. */
  specCode: string;
  /** The name of the project, such as Web shop. */
  projectName: string;
  /** The address of the repo on its host, such as my-account/web-shop. */
  repository: string;
  /** The website where the repo is. Without it, that is GitHub. */
  host?: Host;
}

const PLACEHOLDERS = /PROJECT_NAME|OWNER\/REPOSITORY|PRJ/g;
/** What AsciiDoc shows as another symbol, such as (C) as a copyright sign. */
const REPLACED_BY_ASCIIDOC = /\((?:C|R|TM)\)|--|\.\.\./;
const BASELINE_NOTE = /<!-- baseline:start -->.*?<!-- baseline:end -->\n*/gs;

/** Returns what is wrong with the names, or an empty list when they can be used. */
export function findMistakes({ specCode, projectName, repository, host }: ProjectNames): string[] {
  const mistakes: string[] = [];
  if (!/^[A-Z][A-Z0-9]{1,9}$/.test(specCode)) {
    mistakes.push(`the code '${specCode}' must have 2 to 10 capitals or digits, and start with a capital`);
  }
  // The name ends up in TypeScript, HTML, CSS, Markdown and AsciiDoc, where other symbols can have a meaning.
  if (!/^[\p{L}\p{N}](?:[\p{L}\p{N} .,()-]*[\p{L}\p{N}.)])?$/u.test(projectName)) {
    mistakes.push(`the name '${projectName}' can only have letters, digits, spaces and . , ( ) -`);
  }
  if (REPLACED_BY_ASCIIDOC.test(projectName)) {
    mistakes.push(`the name '${projectName}' can't have (C), (R), (TM), -- or ..., because the spec document shows them as other symbols`);
  }
  // On GitLab, a repo can be in a group inside another group.
  const repositoryPattern = host === 'gitlab' ? /^[\w.-]+(?:\/[\w.-]+)+$/ : /^[\w-]+\/[\w.-]+$/;
  if (!repositoryPattern.test(repository)) {
    mistakes.push(`the repository '${repository}' must look like my-account/web-shop`);
  }
  // Otherwise nobody can check at the end of the setup whether a placeholder is left.
  for (const chosenName of [specCode, projectName, repository]) {
    if (chosenName.includes('PRJ')) mistakes.push(`'${chosenName}' can't have PRJ in it, because the baseline uses that as a placeholder`);
  }
  return mistakes;
}

/** Returns the text with the names of the project, for its host, and without the note about the baseline. */
export function fillNames(text: string, names: ProjectNames): string {
  const nameOfPlaceholder: Record<string, string> = {
    PRJ: names.specCode,
    PROJECT_NAME: names.projectName,
    'OWNER/REPOSITORY': names.repository,
  };
  // The current baseline has no such name any more, but an update compares the project with the old version that it was made from.
  const packageName = names.repository.split('/').at(-1)?.toLowerCase() ?? '';
  return fitTextToHost(text.replace(BASELINE_NOTE, ''), names.host ?? 'github')
    .replace('"name": "baseline-project"', () => `"name": "${packageName}"`)
    .replace(PLACEHOLDERS, placeholder => nameOfPlaceholder[placeholder] ?? placeholder);
}
