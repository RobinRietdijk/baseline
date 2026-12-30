/** Prints a title with files below it, unless there are none. */
export function printFiles(title: string, filePaths: string[]): void {
  if (filePaths.length > 0) console.log(`${title}\n${filePaths.map(filePath => `  ${filePath}`).join('\n')}`);
}
