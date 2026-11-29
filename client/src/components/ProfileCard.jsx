import { useState } from "react";

const SWIPE_THRESHOLD = 90;

export default function ProfileCard({ profile, onSwipe, busy, exitAction }) {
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
