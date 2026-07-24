# Changelog

## 1.1 - Reliable comment selection and richer context

Makes copied review context more complete, predictable, and useful.

- Added stable handling for dynamically loaded and collapsed review comments.
- Made the **Include in context** checkbox the single source of truth.
- Defaulted resolved comments to unchecked while keeping them selectable.
- Added opt-in recursive loading for hidden review conversations.
- Grouped comments and replies from the same thread in copied markdown.
- Prevented GitHub search and command-palette behavior from leaking into the copy button.

## 1.0.1 - Fix SPA navigation injection

Improves compatibility with GitHub's client-side pull request navigation.

- Fixed button and comment-control injection after GitHub SPA navigation.

## 1.0 - Initial release

The first public version of GitHub Review Context.

- Added inline controls for selecting pull request review comments.
- Added one-click copying of structured, AI-ready markdown.
- Included reviewer, file, line, pull request, and permalink options.
- Added a local preview and configurable pre- and post-text.
- Kept all processing local in the browser with no external service.
