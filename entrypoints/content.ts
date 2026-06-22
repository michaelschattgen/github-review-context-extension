export default defineContentScript({
  matches: ["https://github.com/*/*/pull/*"],
  main() {
    console.log("[github-pr-comments] Loaded");

    injectCopyButton();

    let lastUrl = window.location.href;

    setInterval(() => {
      if (window.location.href === lastUrl) {
        return;
      }

      lastUrl = window.location.href;

      if (isPullRequestPage()) {
        injectCopyButton();
      } else {
        removeCopyButton();
      }
    }, 500);
  },
});

function isPullRequestPage() {
  return /^\/[^/]+\/[^/]+\/pull\/\d+/.test(window.location.pathname);
}

function removeCopyButton() {
  document.getElementById("pr-review-copier-button")?.remove();
}

function injectCopyButton() {
  if (document.getElementById("pr-review-copier-button")) {
    return;
  }

  const button = document.createElement("button");
  button.id = "pr-review-copier-button";
  button.textContent = "Copy AI review context";

  Object.assign(button.style, {
    position: "fixed",
    right: "24px",
    bottom: "24px",
    zIndex: "999999",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #d0d7de",
    background: "#0969da",
    color: "#ffffff",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(140, 149, 159, 0.2)",
  });

  button.addEventListener("click", async () => {
    const prInfo = getPullRequestInfoFromUrl();

    const text = [
      "# GitHub PR Review Context",
      "",
      `Repository: ${prInfo?.owner}/${prInfo?.repo}`,
      `Pull request: #${prInfo?.pullNumber}`,
      `URL: ${window.location.href}`,
      "",
      "This is a test copy. Next step: extract visible unresolved review comments.",
    ].join("\n");

    await navigator.clipboard.writeText(text);

    const originalText = button.textContent;
    button.textContent = "Copied!";
    setTimeout(() => {
      button.textContent = originalText;
    }, 1500);
  });

  document.body.appendChild(button);
}

function getPullRequestInfoFromUrl() {
  const match = window.location.pathname.match(/^\/([^/]+)\/([^/]+)\/pull\/(\d+)/);

  if (!match) {
    return null;
  }

  return {
    owner: match[1],
    repo: match[2],
    pullNumber: Number(match[3]),
  };
}
