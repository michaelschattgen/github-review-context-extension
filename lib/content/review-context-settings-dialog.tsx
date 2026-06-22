import { useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";

import { ReviewContextSettingsPanel } from "../settings/ReviewContextSettingsPanel";
import { useReviewContextSettings } from "../settings/use-review-context-settings";

const DIALOG_ID = "pr-review-copier-settings-dialog";
const PANEL_WIDTH = 360;
const PANEL_ESTIMATED_HEIGHT = 260;
const VIEWPORT_PADDING = 16;
const DIALOG_OFFSET = 8;

export function createReviewContextSettingsDialogController() {
  let root: Root | null = null;
  let container: HTMLDivElement | null = null;
  let activeToggleButton: HTMLButtonElement | null = null;

  function toggle(toggleButton: HTMLButtonElement) {
    if (container && activeToggleButton === toggleButton) {
      close();
      return;
    }

    open(toggleButton);
  }

  function open(toggleButton: HTMLButtonElement) {
    close();

    activeToggleButton = toggleButton;
    container = document.createElement("div");
    container.id = DIALOG_ID;
    container.className = "review-context-settings-dialog";
    positionDialog(container, toggleButton);

    document.body.appendChild(container);

    root = createRoot(container);
    root.render(<ReviewContextSettingsDialog onRequestClose={close} />);

    toggleButton.setAttribute("aria-expanded", "true");
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscapeKey);
  }

  function close() {
    activeToggleButton?.setAttribute("aria-expanded", "false");
    activeToggleButton = null;

    document.removeEventListener("mousedown", handleOutsideClick);
    document.removeEventListener("keydown", handleEscapeKey);

    root?.unmount();
    root = null;
    container?.remove();
    container = null;
  }

  function handleOutsideClick(event: MouseEvent) {
    const target = event.target;

    if (!(target instanceof Node)) {
      return;
    }

    if (container?.contains(target) || activeToggleButton?.contains(target)) {
      return;
    }

    close();
  }

  function handleEscapeKey(event: KeyboardEvent) {
    if (event.key === "Escape") {
      close();
    }
  }

  return {
    toggle,
    close,
  };
}

function positionDialog(container: HTMLDivElement, toggleButton: HTMLButtonElement) {
  const rect = toggleButton.getBoundingClientRect();
  const right = Math.max(VIEWPORT_PADDING, window.innerWidth - rect.right);
  const canPlaceAbove = rect.top >= PANEL_ESTIMATED_HEIGHT + DIALOG_OFFSET + VIEWPORT_PADDING;
  const top = canPlaceAbove
    ? rect.top - PANEL_ESTIMATED_HEIGHT - DIALOG_OFFSET
    : Math.min(
        window.innerHeight - PANEL_ESTIMATED_HEIGHT - VIEWPORT_PADDING,
        rect.bottom + DIALOG_OFFSET,
      );

  container.style.right = `${right}px`;
  container.style.top = `${Math.max(VIEWPORT_PADDING, top)}px`;
  container.style.width = `${Math.min(PANEL_WIDTH, window.innerWidth - VIEWPORT_PADDING * 2)}px`;
}

type ReviewContextSettingsDialogProps = {
  onRequestClose: () => void;
};

function ReviewContextSettingsDialog({ onRequestClose }: ReviewContextSettingsDialogProps) {
  const { settings, setSetting } = useReviewContextSettings();

  useEffect(() => {
    const firstInput = document.querySelector<HTMLInputElement>(
      `#${DIALOG_ID} input[type="checkbox"]`,
    );
    firstInput?.focus();
  }, []);

  return (
    <div role="dialog" aria-modal="false" aria-label="Review context settings">
      <div className="review-context-settings-dialog__header">
        <p className="review-context-settings-dialog__eyebrow">Review context</p>
        <button
          className="review-context-settings-dialog__close"
          type="button"
          aria-label="Close settings"
          onClick={onRequestClose}
        >
          Close
        </button>
      </div>

      <ReviewContextSettingsPanel settings={settings} onSettingChange={setSetting} />
    </div>
  );
}
