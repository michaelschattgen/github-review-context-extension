type NavigationChangeHandler = (url: string) => void;

const LOCATION_CHECK_INTERVAL_MS = 500;
// Number of interval cycles (~3 s at 500 ms/cycle) to re-fire after navigation
// so dynamically loaded PR comments are caught if they appear after the URL change.
const POST_NAV_RETRY_CYCLES = 6;

export function watchGitHubNavigation(onChange: NavigationChangeHandler): void {
  let previousUrl = window.location.href;
  let retriesRemaining = 0;

  window.setInterval(() => {
    const currentUrl = window.location.href;

    if (currentUrl !== previousUrl) {
      previousUrl = currentUrl;
      retriesRemaining = POST_NAV_RETRY_CYCLES;
      onChange(currentUrl);
    } else if (retriesRemaining > 0) {
      retriesRemaining--;
      onChange(currentUrl);
    }
  }, LOCATION_CHECK_INTERVAL_MS);
}
