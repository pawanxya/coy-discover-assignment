import { useCallback, useEffect, useState } from "react";
import { getFeed, getMatches, swipe } from "./api.js";

const SWIPE_THRESHOLD = 90;
const EXIT_ANIMATION_MS = 250;

const Icon = ({ children }) => <span aria-hidden="true">{children}</span>;

function ProfileCard({ profile, onSwipe, busy, exitAction }) {
  const [start, setStart] = useState(null);
  const [delta, setDelta] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);

  const handlePointerDown = (event) => {
    if (busy || exitAction) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setStart(event.clientX);
  };

  const handlePointerMove = (event) => {
    if (start !== null) setDelta(event.clientX - start);
  };

  const handlePointerUp = () => {
    const action = Math.abs(delta) > SWIPE_THRESHOLD
      ? delta > 0 ? "like" : "pass"
      : null;

    setStart(null);
    if (action && !busy) onSwipe(action);
    else setDelta(0);
  };

  const resetPointer = () => {
    setStart(null);
    setDelta(0);
  };

  const label = delta > 40 ? "LIKE" : delta < -40 ? "PASS" : "";

  return (
    <article
      className={`card${exitAction ? ` exit-${exitAction}` : ""}`}
      style={{ transform: `translateX(${delta}px) rotate(${delta / 20}deg)` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={resetPointer}
    >
      {photoFailed ? (
        <div className="photo-fallback" aria-hidden="true">
          {profile.name.charAt(0)}
        </div>
      ) : (
        <img
          src={profile.photo}
          alt={`${profile.name}'s profile`}
          draggable="false"
          onError={() => setPhotoFailed(true)}
        />
      )}
      {label && <div className={`swipe-label ${label.toLowerCase()}`}>{label}</div>}
      <div className="card-gradient" />
      <div className="card-copy">
        <div className="name-row">
          <h2>{profile.name}, {profile.age}</h2>
          <span className="verified" aria-label="Verified">✓</span>
        </div>
        <p className="location">⌖ {profile.location}</p>
        <p>{profile.bio}</p>
        <div className="tags">
          {profile.interests.map((interest) => <span key={interest}>{interest}</span>)}
        </div>
      </div>
    </article>
  );
}

function MatchModal({ profile, onClose }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="It's a match">
      <section className="match-modal">
        <div className="sparkles">✦ ✧ ✦</div>
        <p className="eyebrow">YOU LIKED EACH OTHER</p>
        <h2>It’s a match!</h2>
        <div className="match-photos">
          <img src={profile.photo} alt="New match" />
          <div className="you">You</div>
        </div>
        <p>You and {profile.name} can now get to know each other.</p>
        <button className="primary" onClick={onClose}>Keep discovering</button>
      </section>
    </div>
  );
}

function Matches({ matches, loading }) {
  return (
    <section className="matches">
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR CONNECTIONS</p>
          <h1>Matches</h1>
        </div>
        <span>{matches.length}</span>
      </div>
      {loading ? (
        <p className="soft">Loading matches…</p>
      ) : matches.length ? (
        <div className="match-grid">
          {matches.map(({ id, profile }) => (
            <article className="match" key={id}>
              <img src={profile.photo} alt="" />
              <h3>{profile.name}</h3>
              <p>{profile.location}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="matches-empty">
          <div>♡</div>
          <h2>Connections start here</h2>
          <p>When someone likes you back, they’ll appear here. No guessing, no exposed likes.</p>
        </div>
      )}
    </section>
  );
}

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
        {tab === "matches" && <Matches matches={matches} loading={status === "loading"} />}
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
