import { rating, reviews } from '../content.js';

const Stars = ({ value }) => (
  <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
    <i style={{ width: `${(value / 5) * 100}%` }} />
  </span>
);

const Card = ({ r, copy }) => (
  <li className="review glass" aria-hidden={copy || undefined}>
    <Stars value={r.stars} />
    <blockquote>{r.text}</blockquote>
    <p><i aria-hidden="true">{r.name[0]}</i><span><b>{r.name}</b>{r.when}</span></p>
  </li>
);

// Each row holds its cards twice, so it can loop without a jump. Short rows repeat until they fill a wide screen.
function Row({ items, back }) {
  const half = Array.from({ length: Math.ceil(6 / items.length) }, () => items).flat();
  return (
    <div className={`review-row ${back ? 'is-back' : ''}`}>
      <ul style={{ '--time': `${half.length * 9}s` }}>
        {[...half, ...half].map((r, i) => <Card key={i} r={r} copy={i >= items.length} />)}
      </ul>
    </div>
  );
}

// One card with the Google rating. Once content/reviews.js has reviews, they scroll past below a heading instead.
export default function Reviews() {
  if (!reviews.length) {
    return (
      <section id="reviews" className="wrap">
        <div className="rating-card glass">
          <Stars value={rating.stars} />
          <h2>{rating.stars} out of 5 on Google</h2>
          <p>Based on {rating.count} reviews</p>
        </div>
      </section>
    );
  }
  const rows = reviews.length > 5 ? [reviews.filter((_, i) => i % 2 === 0), reviews.filter((_, i) => i % 2)] : [reviews];
  return (
    <section id="reviews" className="reviews">
      <div className="wrap reviews-top">
        <h2 className="title">What people say</h2>
        <p><b>{rating.stars}</b><Stars value={rating.stars} /><span>{rating.count} Google reviews</span></p>
      </div>
      {rows.map((items, i) => <Row key={i} items={items} back={i === 1} />)}
    </section>
  );
}
