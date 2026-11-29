import { useCallback, useEffect, useState } from "react";
import { getFeed, getMatches, swipe } from "./api.js";
import MatchModal from "./components/MatchModal.jsx";
import MatchesView from "./components/MatchesView.jsx";
import ProfileCard from "./components/ProfileCard.jsx";

const EXIT_ANIMATION_MS = 250;

const Icon = ({ children }) => <span aria-hidden="true">{children}</span>;

export default function App() {
  const [tab, setTab] = useState("discover");
  const [profiles, setProfiles] = useState([]);
  const [matches, setMatches] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [swipeError, setSwipeError] = useState("");
  const [busy, setBusy] = useState(false);
  const [exitAction, setExitAction] = useState(null);
  const [newMatch, setNewMatch] = useState(null);

  const load = useCallback(async () => {
    setStatus("loading");
    setLoadError("");

    try {
      const [{ profiles: feed }, { matches: savedMatches }] = await Promise.all([
        getFeed(),
        getMatches()
      ]);
      setProfiles(feed);
      setMatches(savedMatches);
      setStatus("ready");
    } catch (error) {
      setLoadError(error.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const choose = async (action) => {
    const currentProfile = profiles[0];
    if (!currentProfile || busy) return;

    setBusy(true);
    setSwipeError("");
    setExitAction(action);
    await new Promise((resolve) => setTimeout(resolve, EXIT_ANIMATION_MS));
    setProfiles((currentProfiles) => currentProfiles.slice(1));
    setExitAction(null);

    try {
      const { match } = await swipe(currentProfile.id, action);
      if (match) {
        setMatches((currentMatches) => [
          { ...match, createdAt: new Date().toISOString() },
          ...currentMatches
        ]);
        setNewMatch(match.profile);
      }
    } catch (error) {
      setProfiles((currentProfiles) => [currentProfile, ...currentProfiles]);
      setSwipeError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const profile = profiles[0];

  return (
    <main>
      <header>
        <a className="brand" href="#discover" aria-label="Coy home">coy<span>·</span></a>
        <button className="avatar" onClick={() => setTab("matches")} aria-label="View matches">M</button>
      </header>

      <div className="shell">
        {tab === "discover" && (
          <section className="discover">
            <div className="section-heading">
              <div>
                <p className="eyebrow">DISCOVER</p>
                <h1>People worth meeting</h1>
              </div>
              <span className="count">{profiles.length} left</span>
            </div>

            {status === "loading" && (
              <div className="state">
                <div className="spinner" />
                <p>Finding your people…</p>
              </div>
            )}
            {status === "error" && (
              <div className="state">
                <h2>Couldn’t reach the app</h2>
                <p>{loadError || "Check that the API and MongoDB are running."}</p>
                <button className="primary" onClick={load}>Try again</button>
              </div>
            )}
            {status === "ready" && profile && (
              <>
                <div className="deck">
                  <ProfileCard
                    key={profile.id}
                    profile={profile}
                    onSwipe={choose}
                    busy={busy}
                    exitAction={exitAction}
                  />
                </div>
                <div className="actions">
                  <button
                    className="action pass"
                    aria-label="Pass"
                    onClick={() => choose("pass")}
                    disabled={busy}
                  >
                    <Icon>×</Icon>
                  </button>
                  <button
                    className="action like"
                    aria-label="Like"
                    onClick={() => choose("like")}
                    disabled={busy}
                  >
                    <Icon>♥</Icon>
                  </button>
                </div>
                <p className="hint">Swipe left to pass · right to like</p>
                {swipeError && <p className="error-message" role="alert">{swipeError}</p>}
              </>
            )}
            {status === "ready" && !profile && (
              <div className="state empty">
                <div className="empty-heart">♡</div>
                <h2>You’re all caught up</h2>
                <p>There are no more profiles right now. Come back soon for fresh faces.</p>
                <button className="primary" onClick={load}>Refresh feed</button>
              </div>
            )}
          </section>
        )}
        {tab === "matches" && <MatchesView matches={matches} loading={status === "loading"} />}
      </div>

      <nav aria-label="Main navigation">
        <button className={tab === "home" ? "active" : ""} onClick={() => setTab("home")}>
          <Icon>⌂</Icon><span>Home</span>
        </button>
        <button className={tab === "discover" ? "active" : ""} onClick={() => setTab("discover")}>
          <Icon>◈</Icon><span>Discover</span>
        </button>
        <button className={tab === "matches" ? "active" : ""} onClick={() => setTab("matches")}>
          <Icon>♡</Icon><span>Matches</span>
        </button>
      </nav>

      {newMatch && <MatchModal profile={newMatch} onClose={() => setNewMatch(null)} />}
    </main>
  );
}
