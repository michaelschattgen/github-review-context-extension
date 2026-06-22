import { reviewContextSettingFields } from "./review-context-settings-fields";
import type { ReviewContextSettings } from "./review-context-settings";

type ReviewContextSettingsPanelProps = {
  settings: ReviewContextSettings;
  onSettingChange: (key: keyof ReviewContextSettings, value: boolean) => void | Promise<void>;
  title?: string;
  description?: string;
};

export function ReviewContextSettingsPanel({
  settings,
  onSettingChange,
  title = "Copy settings",
  description = "Tune what gets included in the copied markdown.",
}: ReviewContextSettingsPanelProps) {
  return (
    <section className="review-context-settings-panel" aria-labelledby="review-context-settings-title">
      <div>
        <p className="review-context-settings-title" id="review-context-settings-title">
          {title}
        </p>
        <p className="review-context-settings-description">{description}</p>
      </div>

      <div className="review-context-settings-list">
        {reviewContextSettingFields.map((field) => (
          <label className="review-context-settings-row" key={field.key}>
            <span>
              <strong>{field.label}</strong>
              <small>{field.description}</small>
            </span>
            <input
              type="checkbox"
              checked={settings[field.key]}
              onChange={(event) => {
                void onSettingChange(field.key, event.target.checked);
              }}
            />
          </label>
        ))}
      </div>
    </section>
  );
}
