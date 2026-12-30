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
| Protecting `main` with a hook of Claude Code that reads the text of a command | The shell can write a push in too many ways. Two reviews found common forms that it missed, such as a push with a comment or a redirect. It also cannot see a push inside a script. Git's own [`pre-push` hook](../../cicd/hooks/README.md) gets the exact branches. |

## 3. Points of attention

None yet.
