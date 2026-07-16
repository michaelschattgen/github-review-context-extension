import { ReviewContextSettingsPanel } from "../../lib/settings/ReviewContextSettingsPanel";
import { usePopupPreferences } from "../../lib/settings/use-popup-preferences";
import "../../lib/settings/review-context-settings.css";
import { useReviewContextSettings } from "../../lib/settings/use-review-context-settings";
import iconUrl from "../../assets/icon.png";
import "./App.css";

function App() {
  const { settings, setSetting, setTextSetting } = useReviewContextSettings();
  const { preferences, setPreference } = usePopupPreferences();

  return (
    <main className="popup-shell">
      <section className="popup-card">
        <div className="hero">
          <div className="hero__badge-row">
            <div className="hero__title-row">
              <img className="hero__icon" src={iconUrl} alt="GitHub Review Context icon" />
              <p className="eyebrow">GitHub Review Context</p>
            </div>
          </div>

          <h1>Copy cleaner review context from GitHub pull requests</h1>

          <p className="description">
            Curate review threads directly in your browser, preview the exact output and copy a
            GitHub-shaped summary for AI or handoff workflows.
          </p>
        </div>

        {!preferences.hideQuickStart && (
          <section className="popup-panel popup-panel--accent" aria-label="How to use the extension">
            <div className="panel-header panel-header--split">
              <div>
                <p className="panel-title">Quick start</p>
                <p className="panel-description">Best results come from curated open threads.</p>
              </div>

              <button
                className="panel-dismiss"
                type="button"
                onClick={() => {
                  void setPreference("hideQuickStart", true);
                }}
              >
                Dismiss
              </button>
            </div>

            <ol className="checklist">
              <li>Open a GitHub pull request</li>
              <li>Expand the review threads you want</li>
              <li>Use the checkboxes to refine context</li>
              <li>Copy instantly or preview first</li>
            </ol>
          </section>
        )}

        <section className="popup-panel">
          <ReviewContextSettingsPanel
            settings={settings}
            onSettingChange={setSetting}
            onTextSettingChange={setTextSetting}
            title="Formatting"
          />
        </section>
      </section>
    </main>
  );
}

export default App;
