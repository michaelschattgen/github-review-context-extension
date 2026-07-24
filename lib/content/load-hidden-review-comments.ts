export const HIDDEN_REVIEW_COMMENTS_FORM_SELECTOR =
  "form.js-review-hidden-comment-ids.ajax-pagination-form";
const LOAD_MORE_BUTTON_SELECTOR = "button.ajax-pagination-btn[type=submit]";
const LOAD_TIMEOUT_MS = 15_000;

let activeLoad: { pageUrl: string; promise: Promise<void> } | null = null;
let enabled = false;
let generation = 0;

export function setHiddenReviewCommentLoadingEnabled(nextEnabled: boolean): void {
  if (enabled === nextEnabled) {
    return;
  }

  enabled = nextEnabled;
  generation++;

  if (!enabled) {
    activeLoad = null;
    return;
  }

  void loadAllHiddenReviewComments();
}

export function loadAllHiddenReviewComments(): Promise<void> {
  if (!enabled) {
    return Promise.resolve();
  }

  const pageUrl = window.location.href;

  if (activeLoad?.pageUrl === pageUrl) {
    return activeLoad.promise;
  }

  generation++;
  const loadGeneration = generation;
  const promise = runLoadLoop(loadGeneration, pageUrl).finally(() => {
    if (activeLoad?.promise === promise) {
      activeLoad = null;
    }
  });
  activeLoad = { pageUrl, promise };

  return promise;
}

async function runLoadLoop(loadGeneration: number, pageUrl: string): Promise<void> {
  const attemptedPages = new Set<string>();

  while (enabled && generation === loadGeneration && window.location.href === pageUrl) {
    const page = findNextHiddenCommentsPage(attemptedPages);

    if (!page) {
      return;
    }

    attemptedPages.add(page.signature);
    page.button.click();

    const didUpdate = await waitForPaginationUpdate(page.form, page.signature, loadGeneration);

    if (!didUpdate) {
      return;
    }
  }
}

function findNextHiddenCommentsPage(
  attemptedPages: Set<string>,
): { form: HTMLFormElement; button: HTMLButtonElement; signature: string } | null {
  const forms = Array.from(
    document.querySelectorAll<HTMLFormElement>(HIDDEN_REVIEW_COMMENTS_FORM_SELECTOR),
  );

  for (const form of forms) {
    const button = form.querySelector<HTMLButtonElement>(LOAD_MORE_BUTTON_SELECTOR);
    const signature = getPaginationSignature(form);

    if (!button || button.disabled || attemptedPages.has(signature)) {
      continue;
    }

    return { form, button, signature };
  }

  return null;
}

function getPaginationSignature(form: HTMLFormElement): string {
  return [form.action, form.dataset.hiddenCommentIds ?? ""].join("|");
}

function waitForPaginationUpdate(
  form: HTMLFormElement,
  signature: string,
  loadGeneration: number,
): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;

    const finish = (didUpdate: boolean) => {
      if (settled) {
        return;
      }

      settled = true;
      observer.disconnect();
      window.clearTimeout(timeoutId);
      resolve(didUpdate);
    };

    const checkForUpdate = () => {
      if (!enabled || generation !== loadGeneration) {
        finish(false);
        return;
      }

      if (!form.isConnected || getPaginationSignature(form) !== signature) {
        finish(true);
      }
    };

    const observer = new MutationObserver(checkForUpdate);
    observer.observe(document.body, {
      attributeFilter: ["action", "data-hidden-comment-ids"],
      attributes: true,
      childList: true,
      subtree: true,
    });

    const timeoutId = window.setTimeout(() => finish(false), LOAD_TIMEOUT_MS);
    checkForUpdate();
  });
}
