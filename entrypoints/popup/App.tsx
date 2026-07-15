import { ReviewContextSettingsPanel } from "../../lib/settings/ReviewContextSettingsPanel";
import "../../lib/settings/review-context-settings.css";
import { useReviewContextSettings } from "../../lib/settings/use-review-context-settings";
import "./App.css";

function App() {
  const { settings, setSetting, setTextSetting } = useReviewContextSettings();

  return (
    <main className="popup-shell">
      <section className="popup-card">
        <div className="hero">
          <div className="hero__badge-row">
            <p className="eyebrow">GitHub PR Comments</p>
            <span className="hero__badge">AI review workflow</span>
          </div>

          <h1>Copy cleaner review context from GitHub pull requests</h1>

          <p className="description">
            Curate review threads directly in your browser, preview the exact output and copy a
            GitHub-shaped summary for AI or handoff workflows.
          </p>
        </div>

        <section className="popup-panel popup-panel--accent" aria-label="How to use the extension">
          <div className="panel-header">
            <p className="panel-title">Quick start</p>
            <p className="panel-description">Best results come from curated open threads.</p>
          </div>

          <ol className="checklist">
            <li>Open a GitHub pull request</li>
            <li>Expand the review threads you want</li>
            <li>Use the checkboxes to refine context</li>
            <li>Copy instantly or preview from the chevron</li>
          </ol>
        </section>

        <section className="popup-panel">
          <div className="panel-header">
            <p className="panel-title">Copy settings</p>
            <p className="panel-description">
              These preferences apply to both preview and copied output.
            </p>
          </div>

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
