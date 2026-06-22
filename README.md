# GitHub PR Comments

Browser extension that extracts visible unresolved GitHub pull request review comments and copies them as structured markdown.

## What It Does

- Adds a floating `Copy AI review context` button on GitHub pull request pages
- Collects visible unresolved review comments from the current PR
- Includes repository, pull request, file path, and line information when available
- Copies the result to the clipboard as markdown for AI tooling or review handoff

## Development

```bash
pnpm dev
```

## Build

```bash
pnpm build
```

## Typecheck

```bash
pnpm compile
```
