import {
  generalSettingFields,
  perCommentSettingFields,
} from "./review-context-settings-fields";
import type { ReviewContextSettings } from "./review-context-settings";

type ReviewContextSettingsPanelProps = {
  settings: ReviewContextSettings;
  onSettingChange: (key: keyof ReviewContextSettings, value: boolean) => void | Promise<void>;
  onTextSettingChange: (key: keyof ReviewContextSettings, value: string) => void | Promise<void>;
  title?: string;
  description?: string;
  variant?: "default" | "compact";
};

export function ReviewContextSettingsPanel({
  settings,
  onSettingChange,
  onTextSettingChange,
  title = "Copy settings",
  description = "Tune what gets included in the copied markdown.",
  variant = "default",
}: ReviewContextSettingsPanelProps) {
  const isCompact = variant === "compact";

  return (
    <section
      className={`review-context-settings-panel review-context-settings-panel--${variant}`}
      aria-labelledby="review-context-settings-title"
    >
      <div>
        <p className="review-context-settings-title" id="review-context-settings-title">
          {title}
        </p>
        {!isCompact && <p className="review-context-settings-description">{description}</p>}
      </div>

      <div className="review-context-settings-group">
        <div className="review-context-settings-group-header">
          <p className="review-context-settings-group-title">General</p>
          {!isCompact && (
            <p className="review-context-settings-group-description">
              Controls document-level information and framing text.
            </p>
          )}
        </div>

        <div className="review-context-settings-list">
          {generalSettingFields.map((field) => (
            <div key={field.key} className="review-context-settings-item">
              <label className="review-context-settings-row">
                <span className="review-context-settings-row-copy">
                  <strong>{field.label}</strong>
                  {!isCompact && <small>{field.description}</small>}
                </span>
                <span className="review-context-settings-toggle">
                  <input
                    className="review-context-settings-toggle-input"
                    type="checkbox"
                    checked={settings[field.key]}
                    onChange={(event) => {
                      void onSettingChange(field.key, event.target.checked);
                    }}
                  />
                  <span className="review-context-settings-toggle-control" aria-hidden="true" />
                </span>
              </label>

              {field.key === "includePullRequestUrl" && (
                <label
                  className={`review-context-settings-row review-context-settings-row--nested${
                    !settings.includePullRequestUrl ? " review-context-settings-row--disabled" : ""
                  }`}
                >
                  <span className="review-context-settings-row-copy">
                    <strong>Disable for private repositories</strong>
                    {!isCompact && (
                      <small>Only include the pull request URL when the repository is public.</small>
                    )}
                  </span>
                  <span className="review-context-settings-toggle">
                    <input
                      className="review-context-settings-toggle-input"
                      type="checkbox"
                      checked={settings.disablePullRequestUrlForPrivateRepositories}
                      disabled={!settings.includePullRequestUrl}
                      onChange={(event) => {
                        void onSettingChange(
                          "disablePullRequestUrlForPrivateRepositories",
                          event.target.checked,
                        );
                      }}
                    />
                    <span className="review-context-settings-toggle-control" aria-hidden="true" />
                  </span>
                </label>
              )}
            </div>
          ))}

          <label className="review-context-settings-row review-context-settings-row--stacked">
            <span className="review-context-settings-row-copy">
              <strong>Pre text</strong>
              {!isCompact && <small>Optional text inserted before the review summary.</small>}
            </span>
            <textarea
              className="review-context-settings-textarea"
              value={settings.preText}
              rows={3}
              onChange={(event) => {
                void onTextSettingChange("preText", event.target.value);
              }}
            />
          </label>

          <label className="review-context-settings-row review-context-settings-row--stacked">
            <span className="review-context-settings-row-copy">
              <strong>Post text</strong>
              {!isCompact && <small>Optional text appended after the review summary.</small>}
            </span>
            <textarea
              className="review-context-settings-textarea"
              value={settings.postText}
              rows={3}
              onChange={(event) => {
                void onTextSettingChange("postText", event.target.value);
              }}
            />
          </label>
        </div>
      </div>

      <div className="review-context-settings-group">
        <div className="review-context-settings-group-header">
          <p className="review-context-settings-group-title">Per comment</p>
          {!isCompact && (
            <p className="review-context-settings-group-description">
              Controls which fields are included for each copied review comment.
            </p>
          )}
        </div>

        <div className="review-context-settings-list">
          {perCommentSettingFields.map((field) => (
            <div key={field.key} className="review-context-settings-item">
              <label className="review-context-settings-row">
                <span className="review-context-settings-row-copy">
                  <strong>{field.label}</strong>
                  {!isCompact && <small>{field.description}</small>}
                </span>
                <span className="review-context-settings-toggle">
                  <input
                    className="review-context-settings-toggle-input"
                    type="checkbox"
                    checked={settings[field.key]}
                    onChange={(event) => {
                      void onSettingChange(field.key, event.target.checked);
                    }}
                  />
                  <span className="review-context-settings-toggle-control" aria-hidden="true" />
                </span>
              </label>

              {field.key === "includeCommentLinks" && (
                <label
                  className={`review-context-settings-row review-context-settings-row--nested${
                    !settings.includeCommentLinks ? " review-context-settings-row--disabled" : ""
                  }`}
                >
                  <span className="review-context-settings-row-copy">
                    <strong>Disable for private repositories</strong>
                    {!isCompact && (
                      <small>Only include per-comment URLs when the repository is public.</small>
                    )}
                  </span>
                  <span className="review-context-settings-toggle">
                    <input
                      className="review-context-settings-toggle-input"
                      type="checkbox"
                      checked={settings.disableCommentLinksForPrivateRepositories}
                      disabled={!settings.includeCommentLinks}
                      onChange={(event) => {
                        void onSettingChange(
                          "disableCommentLinksForPrivateRepositories",
                          event.target.checked,
                        );
                      }}
                    />
                    <span className="review-context-settings-toggle-control" aria-hidden="true" />
                  </span>
                </label>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
