const BUTTON_ID = "pr-review-copier-button";
const DEFAULT_BUTTON_LABEL = "Copy AI review context";
const FEEDBACK_DURATION_MS = 1500;

const floatingButtonStyles: Partial<CSSStyleDeclaration> = {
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
};

export function ensureCopyReviewContextButton(
  onClick: (button: HTMLButtonElement) => void | Promise<void>,
): void {
  if (document.getElementById(BUTTON_ID)) {
    return;
  }

  const button = document.createElement("button");
  button.id = BUTTON_ID;
  button.type = "button";
  button.textContent = DEFAULT_BUTTON_LABEL;

  Object.assign(button.style, floatingButtonStyles);

  button.addEventListener("click", async () => {
    await onClick(button);
  });

  document.body.appendChild(button);
}

export function removeCopyReviewContextButton(): void {
  document.getElementById(BUTTON_ID)?.remove();
}

export function showTemporaryButtonFeedback(
  button: HTMLButtonElement,
  label: string,
): void {
  const originalLabel = button.textContent ?? DEFAULT_BUTTON_LABEL;

  button.textContent = label;

  window.setTimeout(() => {
    button.textContent = originalLabel;
  }, FEEDBACK_DURATION_MS);
}
