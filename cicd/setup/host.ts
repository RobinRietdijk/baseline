/** Makes the text of the baseline fit the website where the project is: GitHub or GitLab. The baseline itself is written for GitHub. */

/** The websites that a project can be on. */
export const HOSTS = ['github', 'gitlab'] as const;
export type Host = (typeof HOSTS)[number];

/**
 * A part of a text that is only for one host. The part for GitLab is a comment, so that nobody sees it in the baseline:
 *
 *     <!-- github:start -->          <!-- gitlab:start
 *     Text for GitHub                Text for GitLab
 *     <!-- github:end -->            gitlab:end -->
 *
 * Both also work inside a line, such as in a table.
 */
const HOST_PART = /<!-- (github|gitlab):start(?: -->)?(\n| ?)([\s\S]*?)(?:<!--)? ?\1:end -->(\n?)/g;
/** The same in the settings of Renovate, for whole lines after `// github:start`. */
const HOST_PART_IN_JSON5 = /^ *\/\/ (github|gitlab):start\n([\s\S]*?)^ *\/\/ \1:end\n/gm;
/** The same in AsciiDoc, which has its own way to show a part on only one host. */
const HOST_PART_IN_ASCIIDOC = /^ifdef::env-(github|gitlab)\[\]\n[\s\S]*?^endif::\[\]\n\n?/gm;
/** A line in the layout in the main README about a folder that only exists on GitHub. */
const GITHUB_FOLDER_IN_LAYOUT = /^\.github\/.* {2}.*\n/gm;
/** What GitLab calls the same thing. It makes a link of a code such as GL-43 by itself, as GitHub does with GH-43. */
const WORDS_ON_GITLAB: [RegExp, string][] = [
  // The two words can be on two lines.
  [/\bpull(\s+request)/g, 'merge$1'],
  [/\bPull(\s+request)/g, 'Merge$1'],
  [/\bGH-/g, 'GL-'],
];

/** Returns the text as a project on the host needs it: without the parts for the other host, and in the words of the host. */
export function fitTextToHost(text: string, host: Host): string {
  const ownText = text
    .replace(HOST_PART, (_, partHost, lineBreak, part, lineEnd) => {
      const isWholeLine = lineBreak === '\n';
      return (partHost === host ? part : '') + (isWholeLine ? '' : lineEnd);
    })
    .replace(HOST_PART_IN_JSON5, (_, partHost, part) => (partHost === host ? part : ''))
    .replace(HOST_PART_IN_ASCIIDOC, (part, partHost) => (partHost === host ? part : ''));
  if (host === 'github') return ownText;
  return WORDS_ON_GITLAB.reduce(
    (newText, [word, gitlabWord]) => newText.replace(word, gitlabWord),
    ownText.replace(GITHUB_FOLDER_IN_LAYOUT, ''),
  );
}
