import { ReviewContextSettingsPanel } from '../../lib/settings/ReviewContextSettingsPanel';
import '../../lib/settings/review-context-settings.css';
import { useReviewContextSettings } from '../../lib/settings/use-review-context-settings';
import './App.css';

function App() {
  const { settings, setSetting, setTextSetting } = useReviewContextSettings();

  return (
    <main className="popup-shell">
      <section className="popup-card">
        <p className="eyebrow">GitHub PR Comments</p>
        <h1>Copy review context in one click</h1>
        <p className="description">
          Open a GitHub pull request, switch to <strong>Files changed</strong>, expand the
          review threads you care about, then use the floating action button to copy a clean
          summary for AI or handoff workflows.
        </p>

        <div className="checklist" aria-label="How to use the extension">
          <p>1. Open a GitHub pull request</p>
          <p>2. Expand unresolved review threads</p>
          <p>3. Curate the threads you want to include</p>
          <p>4. Click <code>Copy AI review context</code></p>
        </div>

        <ReviewContextSettingsPanel
          settings={settings}
          onSettingChange={setSetting}
          onTextSettingChange={setTextSetting}
        />
      </section>
    </main>
  );
}

export default App;
