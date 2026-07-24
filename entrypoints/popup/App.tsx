import { useEffect, useState } from "react";
import { ReviewContextSettingsPanel } from "../../lib/settings/ReviewContextSettingsPanel";
import { usePopupPreferences } from "../../lib/settings/use-popup-preferences";
import "../../lib/settings/review-context-settings.css";
import { useReviewContextSettings } from "../../lib/settings/use-review-context-settings";
import iconUrl from "../../assets/icon.png";
import "./App.css";

const GITHUB_PROFILE_URL = "https://github.com/michaelschattgen";
const GITHUB_REPO_URL = "https://github.com/michaelschattgen/github-review-context-extension";

function App() {
  const { settings, setSetting, setTextSetting } = useReviewContextSettings();
  const { preferences, setPreference } = usePopupPreferences();
  const [view, setView] = useState<"settings" | "changelog">("settings");
  const isChangelog = view === "changelog";

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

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

          <h1>{isChangelog ? "What changed" : "Copy GitHub PR review context"}</h1>

          <p className="description">
            {isChangelog
              ? "A concise history of the improvements made to GitHub Review Context."
              : "Select the review comments that matter, preview the final markdown, and copy a clean summary for AI tools or handoff notes."}
          </p>
        </div>

        {isChangelog ? (
          <ChangelogView onBack={() => setView("settings")} />
        ) : (
          <>
            {!preferences.hideQuickStart && (
              <section
                className="popup-panel popup-panel--accent"
                aria-label="How to use the extension"
              >
                <div className="panel-header panel-header--split">
                  <div>
                    <p className="panel-title">Quick start</p>
                    <p className="panel-description">
                      Best results come from curated open threads.
                    </p>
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
                  <li>Select the comments you want to keep</li>
                  <li>Copy instantly or review the preview first</li>
                </ol>
              </section>
            )}

            <section className="popup-panel">
              <ReviewContextSettingsPanel
                settings={settings}
                onSettingChange={setSetting}
                onTextSettingChange={setTextSetting}
                title="Copied output"
                description="Choose what gets included when the extension builds your copied review context."
              />
            </section>

            <footer className="popup-footer" aria-label="Extension links">
              <a href={GITHUB_REPO_URL} target="_blank" rel="noreferrer">
                Source code
              </a>
              <span aria-hidden="true">/</span>
              <button type="button" onClick={() => setView("changelog")}>
                Changelog
              </button>
            </footer>
          </>
        )}
      </section>
    </main>
  );
}

type ChangelogViewProps = {
  onBack: () => void;
};

function ChangelogView({ onBack }: ChangelogViewProps) {
  return (
    <section className="popup-panel changelog" aria-labelledby="changelog-title">
      <div className="changelog__header">
        <div>
          <p className="eyebrow">Changelog</p>
          <h2 id="changelog-title">Release history</h2>
        </div>
        <button className="changelog__back" type="button" onClick={onBack}>
          Back to settings
        </button>
      </div>

      <div className="changelog__releases">
        <article className="release release--latest">
          <div className="release__heading">
            <span className="release__version">1.1</span>
            <span className="release__status">Latest</span>
          </div>
          <h3>Reliable comment selection and richer context</h3>
          <p>Makes copied review context more complete, predictable, and useful.</p>
          <ul>
            <li>Added stable handling for dynamically loaded and collapsed review comments.</li>
            <li>
              Made the <strong>Include in context</strong> checkbox the single source of truth.
            </li>
            <li>Defaulted resolved comments to unchecked while keeping them selectable.</li>
            <li>Added opt-in recursive loading for hidden review conversations.</li>
            <li>Grouped comments and replies from the same thread in copied markdown.</li>
            <li>
              Prevented GitHub search and command-palette behavior from leaking into the copy
              button.
            </li>
          </ul>
        </article>

        <article className="release">
          <div className="release__heading">
            <span className="release__version">1.0.1</span>
          </div>
          <h3>Fix SPA navigation injection</h3>
          <p>Improves compatibility with GitHub's client-side pull request navigation.</p>
          <ul>
            <li>Fixed button and comment-control injection after GitHub SPA navigation.</li>
          </ul>
        </article>

        <article className="release">
          <div className="release__heading">
            <span className="release__version">1.0</span>
          </div>
          <h3>Initial release</h3>
          <p>The first public version of GitHub Review Context.</p>
          <ul>
            <li>Added inline controls for selecting pull request review comments.</li>
            <li>Added one-click copying of structured, AI-ready markdown.</li>
            <li>Included reviewer, file, line, pull request, and permalink options.</li>
            <li>Added a local preview and configurable pre- and post-text.</li>
            <li>Kept all processing local in the browser with no external service.</li>
          </ul>
        </article>
      </div>

      <p className="changelog__footer">
        Built by{" "}
        <a href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer">
          @michaelschattgen
        </a>
      </p>
    </section>
  );
}

export default App;
