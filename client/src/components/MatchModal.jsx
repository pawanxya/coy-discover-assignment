export default function MatchModal({ profile, onClose }) {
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
