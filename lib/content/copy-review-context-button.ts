const BUTTON_ID = "pr-review-copier-button";
const BUTTON_GROUP_ID = "pr-review-copier-button-group";
const TOGGLE_BUTTON_ID = "pr-review-copier-toggle-button";
const LABEL_ROLE = "copy-review-context-label";
const DEFAULT_BUTTON_LABEL = "Copy AI review context";
const FEEDBACK_DURATION_MS = 1500;

const floatingButtonStyles: Partial<CSSStyleDeclaration> = {
  position: "fixed",
  right: "24px",
  bottom: "24px",
  zIndex: "999999",
  boxShadow: "0 8px 24px rgba(140, 149, 159, 0.2)",
};

export function ensureCopyReviewContextButton(
  onClick: (button: HTMLButtonElement) => void | Promise<void>,
  onToggleClick?: (button: HTMLButtonElement) => void | Promise<void>,
): void {
  if (document.getElementById(BUTTON_GROUP_ID)) {
    return;
  }

  const buttonGroup = createButtonGroup();
  buttonGroup.id = BUTTON_GROUP_ID;

  const primaryButton = getPrimaryButton(buttonGroup);
  primaryButton.id = BUTTON_ID;
  resetButtonBehavior(primaryButton);
  replacePrimaryButtonLabel(primaryButton, DEFAULT_BUTTON_LABEL);
  primaryButton.addEventListener("click", async () => {
    await onClick(primaryButton);
  });

  const toggleButton = getToggleButton(buttonGroup);
  toggleButton.id = TOGGLE_BUTTON_ID;
  resetButtonBehavior(toggleButton);
  toggleButton.setAttribute("aria-label", "Review context options");
  toggleButton.setAttribute("aria-haspopup", "true");
  toggleButton.setAttribute("aria-expanded", "false");
  toggleButton.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();

    await onToggleClick?.(toggleButton);
  });

  Object.assign(buttonGroup.style, floatingButtonStyles);
  document.body.appendChild(buttonGroup);
}

export function removeCopyReviewContextButton(): void {
  document.getElementById(BUTTON_GROUP_ID)?.remove();
}

export function showTemporaryButtonFeedback(
  button: HTMLButtonElement,
  label: string,
): void {
  const labelElement = getOrCreateButtonLabelElement(button);
  const originalLabel = labelElement?.textContent ?? DEFAULT_BUTTON_LABEL;

  if (labelElement) {
    labelElement.textContent = label;
  }

  window.setTimeout(() => {
    if (labelElement) {
      labelElement.textContent = originalLabel;
    }
  }, FEEDBACK_DURATION_MS);
}

export function updateCopyReviewContextButtonLabel(selectedCount: number): void {
  const button = document.getElementById(BUTTON_ID);

  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const labelElement = getOrCreateButtonLabelElement(button);

  if (!labelElement) {
    return;
  }

  labelElement.textContent =
    selectedCount > 0
      ? `${DEFAULT_BUTTON_LABEL} (${selectedCount})`
      : DEFAULT_BUTTON_LABEL;
}

function createButtonGroup(): HTMLElement {
  const template = findButtonGroupTemplate();

  if (template) {
    return template.cloneNode(true) as HTMLElement;
  }

  const group = document.createElement("div");
  group.setAttribute("data-component", "ButtonGroup");
  group.className =
    document.querySelector<HTMLElement>('[data-component="ButtonGroup"]')?.className ?? "ButtonGroup";

  const primaryWrapper = document.createElement("div");
  primaryWrapper.appendChild(createFallbackPrimaryButton());

  const toggleWrapper = document.createElement("div");
  toggleWrapper.appendChild(createFallbackToggleButton());

  group.append(primaryWrapper, toggleWrapper);

  return group;
}

function findButtonGroupTemplate(): HTMLElement | null {
  const primerSplitButton = document.querySelector<HTMLElement>(
    '[data-component="ButtonGroup"]:has(button[data-component="Button"]):has(button[data-component="IconButton"])',
  );

  if (primerSplitButton) {
    return primerSplitButton;
  }

  const legacySplitButton = document.querySelector<HTMLElement>(
    '[class*="ButtonGroup"]:has(button[class*="ButtonBase"]):has(button[class*="IconButton"])',
  );

  return legacySplitButton;
}

function getPrimaryButton(buttonGroup: HTMLElement): HTMLButtonElement {
  const button =
    buttonGroup.querySelector<HTMLButtonElement>('button[data-component="Button"]') ??
    buttonGroup.querySelector<HTMLButtonElement>('button[class*="ButtonBase"]');

  if (button) {
    return button;
  }

  const fallbackButton = createFallbackPrimaryButton();
  buttonGroup.appendChild(fallbackButton);
  return fallbackButton;
}

function getToggleButton(buttonGroup: HTMLElement): HTMLButtonElement {
  const button =
    buttonGroup.querySelector<HTMLButtonElement>('button[data-component="IconButton"]') ??
    buttonGroup.querySelectorAll<HTMLButtonElement>('button[class*="ButtonBase"]')[1];

  if (button) {
    return button;
  }

  const fallbackButton = createFallbackToggleButton();
  buttonGroup.appendChild(fallbackButton);
  return fallbackButton;
}

function replacePrimaryButtonLabel(button: HTMLButtonElement, label: string): void {
  const labelElement = getOrCreateButtonLabelElement(button);

  if (labelElement) {
    labelElement.textContent = label;
  }

  button.querySelector<HTMLElement>('[data-component="leadingVisual"]')?.remove();
  button.querySelector<HTMLElement>('[class*="VisualWrap"]')?.remove();
}

function getOrCreateButtonLabelElement(button: HTMLButtonElement): HTMLElement | null {
  const existingLabel = button.querySelector<HTMLElement>(`[data-role="${LABEL_ROLE}"]`);

  if (existingLabel) {
    return existingLabel;
  }

  const primerLabel = button.querySelector<HTMLElement>('[data-component="text"]');

  if (primerLabel) {
    primerLabel.setAttribute("data-role", LABEL_ROLE);
    return primerLabel;
  }

  const content =
    button.querySelector<HTMLElement>('[data-component="buttonContent"]') ?? button;
  content.textContent = "";

  const label = document.createElement("span");
  label.setAttribute("data-role", LABEL_ROLE);
  label.textContent = DEFAULT_BUTTON_LABEL;
  content.appendChild(label);

  return label;
}

function resetButtonBehavior(button: HTMLButtonElement): void {
  button.type = "button";
  button.disabled = false;
  button.removeAttribute("aria-disabled");
  button.removeAttribute("aria-labelledby");
  button.removeAttribute("tabindex");
}

function createFallbackPrimaryButton(): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("data-component", "Button");
  button.setAttribute("data-loading", "false");
  button.setAttribute("data-size", "medium");
  button.setAttribute("data-variant", "default");
  button.className = "Button Button--secondary";

  const content = document.createElement("span");
  content.setAttribute("data-component", "buttonContent");

  const label = document.createElement("span");
  label.setAttribute("data-component", "text");
  label.setAttribute("data-role", LABEL_ROLE);
  label.textContent = DEFAULT_BUTTON_LABEL;

  content.appendChild(label);
  button.appendChild(content);

  return button;
}

function createFallbackToggleButton(): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("data-component", "IconButton");
  button.setAttribute("data-loading", "false");
  button.setAttribute("data-no-visuals", "true");
  button.setAttribute("data-size", "medium");
  button.setAttribute("data-variant", "default");
  button.className = "Button Button--secondary Button--iconOnly";
  button.appendChild(createChevronIcon());

  return button;
}

function createChevronIcon(): SVGSVGElement {
  const namespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(namespace, "svg");
  icon.setAttribute("data-component", "Octicon");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  icon.setAttribute("class", "octicon octicon-triangle-down");
  icon.setAttribute("viewBox", "0 0 16 16");
  icon.setAttribute("width", "16");
  icon.setAttribute("height", "16");
  icon.setAttribute("fill", "currentColor");
  icon.style.verticalAlign = "text-bottom";

  const path = document.createElementNS(namespace, "path");
  path.setAttribute(
    "d",
    "m4.427 7.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.396 7H4.604a.25.25 0 0 0-.177.427Z",
  );

  icon.appendChild(path);

  return icon;
}
