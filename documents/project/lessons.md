# Lessons

## 1. Document Overview

### 1.1 Goal of this document

This document records rejected approaches and known risks, in order to prevent mistakes from being repeated.

### 1.2 Document structure

- **Rejected approaches:** ideas that did not work or were not wanted, with the reason.
- **Points of attention:** known risks.

## 2. Rejected approaches

| Approach | Reason for rejection |
|---|---|
| A `pre-push` hook of git, in place of [the hook that reads the command](../../cicd/hooks/README.md) | It would also see a push inside a script. But through `core.hooksPath`, it replaces the other hooks of the repo, such as those of Git LFS, and large files then stay behind. A hook in the settings of git (`hook.<name>.command`) runs next to them, but needs Git 2.54 (2026) or newer: an older version ignores it without a message. |

## 3. Points of attention

None yet.
