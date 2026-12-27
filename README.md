# PROJECT_NAME

What the project is, in one or two sentences.

## Where to find what

- Spec: what the finished product must do, as a [PDF](https://github.com/OWNER/REPOSITORY/releases/download/spec-latest/specification.pdf) or a
  [web page](https://github.com/OWNER/REPOSITORY/releases/download/spec-latest/specification.html).
  Download the web page and open it in a browser. The [source text](documents/spec/README.adoc) is in `documents/spec/`.
- Project: [roadmap](documents/project/roadmap.md), [history](documents/project/history.md) and [lessons](documents/project/lessons.md).

## Repository layout

```
.claude/skills/             how Claude works in this repo: specs, docs, git and code
.github/workflows/          the pipeline: pipeline.yml starts everything, rules.yml says what runs when
cicd/                       the script that checks the specs
documents/project/          roadmap, history and lessons
documents/spec/             the source text of the spec
documents/spec/build/       script and styles that make the web page and the PDF
package.json, pnpm-*.yaml   the commands and versions of the TypeScript scripts
```
