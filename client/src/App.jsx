import { useCallback, useEffect, useState } from "react";
import { getFeed, getMatches, swipe } from "./api.js";

const Icon = ({ children }) => <span aria-hidden="true">{children}</span>;
const previewProfiles = [{
  id: "preview-aanya", name: "Aanya", age: 22, photo: "https://i.pravatar.cc/800?img=10",
  bio: "Design student who keeps a tiny sketchbook in every bag.", location: "Bengaluru",
  interests: ["Illustration", "Chai", "Museums"]
}, {
  id: "preview-meera", name: "Meera", age: 24, photo: "https://i.pravatar.cc/800?img=12",
  bio: "Amateur photographer with a soft spot for overcast mornings.", location: "Delhi",
  interests: ["Photography", "Indie music", "Books"]
}];
const isPreview = new URLSearchParams(window.location.search).get("preview") === "1";

function ProfileCard({ profile, onSwipe, busy, exitAction }) {
  const [start, setStart] = useState(null);
  const [delta, setDelta] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);
  const move = (event) => start !== null && setDelta(event.clientX - start);
  const end = () => {
    const action = Math.abs(delta) > 90 ? (delta > 0 ? "like" : "pass") : null;
    setStart(null);
    if (action && !busy) onSwipe(action);
    else setDelta(0);
  };
  const label = delta > 40 ? "LIKE" : delta < -40 ? "PASS" : "";
  return <article className={`card${exitAction ? ` exit-${exitAction}` : ""}`} style={{ transform: `translateX(${delta}px) rotate(${delta / 20}deg)` }}
    onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setStart(event.clientX); }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
    {photoFailed
      ? <div className="photo-fallback" aria-hidden="true">{profile.name.charAt(0)}</div>
      : <img src={profile.photo} alt={`${profile.name}'s profile`} draggable="false" onError={() => setPhotoFailed(true)} />}
    {label && <div className={`swipe-label ${label.toLowerCase()}`}>{label}</div>}
    <div className="card-gradient" />
    <div className="card-copy"><div className="name-row"><h2>{profile.name}, {profile.age}</h2><span className="verified">✓</span></div><p className="location">⌖ {profile.location}</p><p>{profile.bio}</p><div className="tags">{profile.interests.map((interest) => <span key={interest}>{interest}</span>)}</div></div>
  </article>;
}

function MatchModal({ profile, onClose }) {
  return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="It's a match"><section className="match-modal"><div className="sparkles">✦ ✧ ✦</div><p className="eyebrow">YOU LIKED EACH OTHER</p><h2>It’s a match!</h2><div className="match-photos"><img src={profile.photo} alt="New match" /><div className="you">You</div></div><p>You and {profile.name} can now get to know each other.</p><button className="primary" onClick={onClose}>Keep discovering</button></section></div>;
}

function Matches({ matches, loading }) {
  return <section className="matches"><div className="section-heading"><div><p className="eyebrow">YOUR CONNECTIONS</p><h1>Matches</h1></div><span>{matches.length}</span></div>{loading ? <p className="soft">Loading matches…</p> : matches.length ? <div className="match-grid">{matches.map(({ id, profile }) => <article className="match" key={id}><img src={profile.photo} alt="" /><h3>{profile.name}</h3><p>{profile.location}</p></article>)}</div> : <div className="matches-empty"><div>♡</div><h2>Connections start here</h2><p>When someone likes you back, they’ll appear here. No guessing, no exposed likes.</p></div>}</section>;
}

export default function App() {
  const [tab, setTab] = useState("discover");
  const [profiles, setProfiles] = useState(isPreview ? previewProfiles : []);
  const [matches, setMatches] = useState([]);
  const [status, setStatus] = useState(isPreview ? "ready" : "loading");
  const [busy, setBusy] = useState(false);
  const [exitAction, setExitAction] = useState(null);
  const [newMatch, setNewMatch] = useState(null);
  const load = useCallback(async () => { try { const [{ profiles }, { matches }] = await Promise.all([getFeed(), getMatches()]); setProfiles(profiles); setMatches(matches); setStatus("ready"); } catch { setStatus("error"); } }, []);
  useEffect(() => { if (!isPreview) load(); }, [load]);
  const choose = async (action) => {
    const current = profiles[0]; if (!current || busy) return;
    setBusy(true);
    setExitAction(action);
    await new Promise((resolve) => setTimeout(resolve, 250));
    setProfiles((items) => items.slice(1));
    setExitAction(null);
    try {
      if (isPreview) { setBusy(false); return; }
      const { match } = await swipe(current.id, action);
      if (match) { setMatches((items) => [{ ...match, createdAt: new Date().toISOString() }, ...items]); setNewMatch(match.profile); }
    } catch { setProfiles((items) => [current, ...items]); } finally { setBusy(false); }
  };
  const profile = profiles[0];
  return <main><header><a className="brand" href="#discover" aria-label="Coy home">coy<span>·</span></a><button className="avatar" onClick={() => setTab("matches")}>M</button></header><div className="shell">
    {tab === "discover" ? <section className="discover"><div className="section-heading"><div><p className="eyebrow">DISCOVER {isPreview && "· DESIGN PREVIEW"}</p><h1>People worth meeting</h1></div><span className="count">{profiles.length} left</span></div>
      {status === "loading" && <div className="state"><div className="spinner" /><p>Finding your people…</p></div>}
      {status === "error" && <div className="state"><h2>Couldn’t reach the app</h2><p>Check that the API and MongoDB are running, then try again.</p><button className="primary" onClick={load}>Try again</button></div>}
      {status === "ready" && profile && <><div className="deck"><ProfileCard key={profile.id} profile={profile} onSwipe={choose} busy={busy} exitAction={exitAction} /></div><div className="actions"><button className="action pass" aria-label="Pass" onClick={() => choose("pass")} disabled={busy}><Icon>×</Icon></button><button className="action like" aria-label="Like" onClick={() => choose("like")} disabled={busy}><Icon>♥</Icon></button></div><p className="hint">Swipe left to pass · right to like</p></>}
      {status === "ready" && !profile && <div className="state empty"><div className="empty-heart">♡</div><h2>You’re all caught up</h2><p>There are no more profiles right now. Come back soon for fresh faces.</p><button className="primary" onClick={load}>Refresh feed</button></div>}
    </section> : tab === "matches" ? <Matches matches={matches} loading={status === "loading"} /> : null}
  </div><nav><button className={tab === "home" ? "active" : ""} onClick={() => setTab("home")}><Icon>⌂</Icon><span>Home</span></button><button className={tab === "discover" ? "active" : ""} onClick={() => setTab("discover")}><Icon>◈</Icon><span>Discover</span></button><button className={tab === "matches" ? "active" : ""} onClick={() => setTab("matches")}><Icon>♡</Icon><span>Matches</span></button></nav>
  {newMatch && <MatchModal profile={newMatch} onClose={() => setNewMatch(null)} />}</main>;
}
