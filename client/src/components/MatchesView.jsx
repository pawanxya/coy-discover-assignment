export default function MatchesView({ matches, loading }) {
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
