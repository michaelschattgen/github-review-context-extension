type GitHubButtonProps = {
  label: string;
  onClick?: () => void | Promise<void>;
  ariaLabel?: string;
};

export function GitHubButton({ label, onClick, ariaLabel }: GitHubButtonProps) {
  return (
    <button
      type="button"
      data-component="Button"
      data-loading="false"
      data-size="medium"
      data-variant="default"
      className="Button Button--secondary"
      aria-label={ariaLabel}
      onClick={() => {
        void onClick?.();
      }}
    >
      <span data-component="buttonContent">
        <span data-component="text">{label}</span>
      </span>
    </button>
  );
}
