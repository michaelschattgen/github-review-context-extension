<img src="./assets/icon.png" alt="GitHub Review Context icon" width="80" align="left" />

# GitHub Review Context

<p align="center">
  <img src="./.github/screenshot.png" alt="GitHub Review Context screenshot" width="900" />
</p>

> Screenshot placeholder: replace `./.github/screenshot.png` with your final image path.

Clean up GitHub pull request review threads into concise, copy-ready markdown.

`GitHub Review Context` is a lightweight browser extension that adds a `Copy AI review context` button to GitHub pull request pages, so you can turn scattered review comments into structured context for AI tools, handoff notes, or follow-up review work.

## Preview

```md
# GitHub Review Context

Repository: owner/repo
Pull request: #123
URL: https://github.com/owner/repo/pull/123

Found 2 visible unresolved review comments.

## 1. src/example.ts:42

by @reviewer
Comment URL: https://github.com/owner/repo/pull/123#discussion_r000000000

> This helper still mixes formatting and parsing.
> Please split the logic so the output step is easier to test.

## 2. src/components/button.tsx:18-24

by @another-reviewer

> The disabled state is missing an accessible label.

---

Please update the pull request to address the unresolved review comments above.
```

> Preview placeholder: replace the example above with your preferred output sample.

## Highlights

- Adds a floating copy button directly on GitHub pull request pages
- Lets you choose which visible review comments to include
- Copies clean markdown with file paths, line numbers, reviewers, and links when available
- Defaults to unresolved comments only, with an option to include resolved threads
- Includes privacy-aware options for private repositories

## How It Works

1. Open a GitHub pull request.
2. Expand the review threads you want to include.
3. Select the comments you care about.
4. Click `Copy AI review context`.
5. Paste the generated markdown into your AI tool, issue, or notes.

## What Gets Copied

The extension builds a compact markdown summary from the comments currently visible on the page.

It can include:

- repository name
- pull request number
- pull request URL
- reviewer name
- file path
- line number or line range
- direct comment links
- optional custom intro and outro text

## Settings

You can configure output from the extension popup or from the inline settings menu on the pull request page.

Available options include:

- include or omit PR metadata
- include resolved comments
- include or omit reviewer names and locations
- include or suppress links for private repositories
- add custom pre-text or post-text

## Privacy

- The extension works on GitHub pull request pages in your browser.
- Settings are stored locally in browser extension storage.

## Development

Install dependencies:

```bash
pnpm install
```

Start the development build:

```bash
pnpm dev
```

Build for production:

```bash
pnpm build
```

Type-check the project:

```bash
pnpm compile
```
