import { Button } from '../components/ui.jsx';
import { company, rating } from '../content.js';
import { Stars } from './Reviews.jsx';

// The Google rating and the questions people ask, side by side. The card stays in view while the answers scroll.
export default function Ask({ items, title = 'Questions people ask', ...data }) {
  return (
    <section id="faq" className="wrap ask">
      <h2 className="title">{title}</h2>
      <div className="ask-grid">
        <aside className="ask-card">
          <Stars value={rating.stars} />
          <p className="ask-score">{rating.stars} out of 5 on Google</p>
          <p>Based on {rating.count} reviews</p>
          <div className="ask-more">
            <p>Did not find your answer?</p>
            <Button type="button" data-popup="contact" {...data}>Ask us</Button>
            <a href={company.whatsapp} target="_blank" rel="noopener">WhatsApp {company.whatsappNumber}</a>
          </div>
        </aside>
        <div className="ask-list">
          {items.map(([q, a], i) => (
            <details key={q} name="faq" open={i === 0} className="glass">
              <summary><h3>{q}</h3><i /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
