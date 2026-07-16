<img src="./assets/icon.png" alt="GitHub Review Context icon" width="80" align="left" />

# GitHub Review Context

<p align="center">
  <img src="./.github/screenshot.png" alt="GitHub Review Context screenshot" width="900" />
</p>

Clean up GitHub pull request review threads into concise, copy-ready markdown.

`GitHub Review Context` is a lightweight browser extension that adds a `Copy AI review context` button to GitHub pull request pages, so you can turn scattered review comments into structured context for AI tools, handoff notes, or follow-up review work.

## Preview

```md
# aspire #18317 - GitHub Review Context

Repository: microsoft/aspire
Pull request: #18317
URL: https://github.com/microsoft/aspire/pull/18317

Found 7 visible unresolved review comments.

## 1. src/Aspire.Cli/Utils/SdkInstallHelper.cs:26-34

by @Copilot
Comment URL: https://github.com/microsoft/aspire/pull/18317#discussion_r3435728371

> The sdkInstaller parameter is accepted and null-checked but never used in the method body. Only runtimeSelector and interactionService are actually used. This dead parameter adds confusion about the method's responsibilities and forces all callers to pass a value that serves no purpose.

## 2. src/Aspire.Cli/Program.cs:216-218

by @Copilot
Comment URL: https://github.com/microsoft/aspire/pull/18317#discussion_r3435728423

> InitializeAsync is called here unconditionally at startup, and then called again inside each command's ExecuteAsync (via SdkInstallHelper.EnsureSdkInstalledAsync). Since DotNetRuntimeSelector is a singleton and InitializeAsync has no idempotency guard, this causes redundant work on each command invocation: loading settings from disk, spawning dotnet --list-sdks, and potentially re-prompting the user for private SDK installation.
```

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
- The extension does not transmit copied review content to external servers.
- Privacy policy: [`PRIVACY.md`](./PRIVACY.md)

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
