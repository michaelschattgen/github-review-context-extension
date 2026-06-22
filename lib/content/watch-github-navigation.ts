type NavigationChangeHandler = (url: string) => void;

const LOCATION_CHECK_INTERVAL_MS = 500;

export function watchGitHubNavigation(onChange: NavigationChangeHandler): void {
  let previousUrl = window.location.href;

  window.setInterval(() => {
    const currentUrl = window.location.href;

    if (currentUrl === previousUrl) {
      return;
    }

    previousUrl = currentUrl;
    onChange(currentUrl);
  }, LOCATION_CHECK_INTERVAL_MS);
}
