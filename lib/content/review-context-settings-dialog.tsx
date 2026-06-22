import { useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";

import { ReviewContextSettingsPanel } from "../settings/ReviewContextSettingsPanel";
import { useReviewContextSettings } from "../settings/use-review-context-settings";

const DIALOG_ID = "pr-review-copier-settings-dialog";
const DIALOG_CONTENT_ID = "pr-review-copier-settings-dialog-content";
const PANEL_WIDTH = 360;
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
    positionDialog(container, toggleButton, 0);

    document.body.appendChild(container);

    root = createRoot(container);
    root.render(<ReviewContextSettingsDialog onRequestClose={close} />);

    window.requestAnimationFrame(() => {
      if (!container || !activeToggleButton) {
        return;
      }

      const dialogHeight = container.getBoundingClientRect().height;
      positionDialog(container, activeToggleButton, dialogHeight);
    });

    toggleButton.setAttribute("aria-expanded", "true");
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscapeKey);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
  }

  function close() {
    activeToggleButton?.setAttribute("aria-expanded", "false");
    activeToggleButton = null;

    document.removeEventListener("mousedown", handleOutsideClick);
    document.removeEventListener("keydown", handleEscapeKey);
    window.removeEventListener("resize", handleViewportChange);
    window.removeEventListener("scroll", handleViewportChange, true);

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

  function handleViewportChange() {
    if (!container || !activeToggleButton) {
      return;
    }

    positionDialog(container, activeToggleButton, container.getBoundingClientRect().height);
  }

  return {
    toggle,
    close,
  };
}

function positionDialog(
  container: HTMLDivElement,
  toggleButton: HTMLButtonElement,
  dialogHeight: number,
) {
  const rect = toggleButton.getBoundingClientRect();
  const measuredHeight = dialogHeight || 320;
  const desiredLeft = rect.right - Math.min(PANEL_WIDTH, window.innerWidth - VIEWPORT_PADDING * 2);
  const left = Math.max(
    VIEWPORT_PADDING,
    Math.min(desiredLeft, window.innerWidth - VIEWPORT_PADDING - container.offsetWidth),
  );
  const canPlaceAbove = rect.top >= measuredHeight + DIALOG_OFFSET + VIEWPORT_PADDING;
  const top = canPlaceAbove
    ? rect.top - measuredHeight - DIALOG_OFFSET
    : Math.min(window.innerHeight - measuredHeight - VIEWPORT_PADDING, rect.bottom + DIALOG_OFFSET);

  container.dataset.placement = canPlaceAbove ? "top" : "bottom";
  container.style.left = `${left}px`;
  container.style.top = `${Math.max(VIEWPORT_PADDING, top)}px`;
  container.style.width = `${Math.min(PANEL_WIDTH, window.innerWidth - VIEWPORT_PADDING * 2)}px`;
}

type ReviewContextSettingsDialogProps = {
  onRequestClose: () => void;
};

function ReviewContextSettingsDialog({ onRequestClose }: ReviewContextSettingsDialogProps) {
  const { settings, setSetting, setTextSetting } = useReviewContextSettings();

  useEffect(() => {
    const firstInput = document.querySelector<HTMLInputElement>(
      `#${DIALOG_ID} input[type="checkbox"]`,
    );
    firstInput?.focus();
  }, []);

  return (
    <div id={DIALOG_CONTENT_ID} role="dialog" aria-modal="false" aria-label="Review context settings">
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

      <div className="review-context-settings-dialog__body">
        <ReviewContextSettingsPanel
          settings={settings}
          onSettingChange={setSetting}
          onTextSettingChange={setTextSetting}
          variant="compact"
          title="Settings"
        />
      </div>
    </div>
  );
}
