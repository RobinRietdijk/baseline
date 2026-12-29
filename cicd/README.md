# Checks for the pipeline

Scripts that GitHub runs to check pull requests. The workflows that start them are in [.github/workflows](../.github/workflows),
because GitHub only looks there.

- `specs/`: checks the structure of the pages in [documents/spec](../documents/spec/README.adoc). The files that end in `.test.ts`
  test the script itself.
- `reviews/`: the instructions for the [reviews by Claude](reviews/README.md), which are optional.

The scripts are in TypeScript, and every command first checks the types. They need Node.js 26 and pnpm. Run
them from the main folder:

```bash
pnpm install
pnpm test
pnpm check-specs
```
