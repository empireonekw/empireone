import { useRef } from 'react';
import { Button, Pic } from '../components/ui.jsx';
import { projects } from '../content.js';
import { gsap, useMotion } from '../lib/motion.js';

// The dark version of the site opens as a circle from the point where the mouse came in.
const from = (e) => {
  const pair = e.currentTarget.querySelector('.shot-pair');
  const r = pair.getBoundingClientRect();
  pair.style.setProperty('--x', `${Math.max(0, Math.min(r.width, e.clientX - r.left))}px`);
  pair.style.setProperty('--y', `${Math.max(0, Math.min(r.height, e.clientY - r.top))}px`);
};

export default function Work() {
  const ref = useRef();
  useMotion(ref, () => {
    const cards = gsap.utils.toArray('.stack-card');
    cards.slice(0, -1).forEach((card, i) => {
      gsap.fromTo(card.firstElementChild, { scale: 1, filter: 'brightness(1)' }, {
        scale: 0.9 + i * 0.02, filter: 'brightness(0.5)', ease: 'none',
        scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 14%', scrub: true },
      });
    });
    cards.forEach((card) => {
      gsap.fromTo(card.querySelector('.shot > *'), { yPercent: 8, scale: 1.08 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 14%', scrub: true } });
    });
  });
  return (
    <section id="work" className="wrap" ref={ref}>
      <h2 className="title">Products we built<br />and run ourselves</h2>
      <div className="stack">
        {projects.map((p, i) => (
          <div className="stack-card" key={p.name} style={{ '--i': i, '--tint': p.tint }}>
            <article className="project" onPointerEnter={from}>
              <div className="project-text">
                <p className="kind">{p.kind}</p>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <Button href={p.url}>Visit {p.name}</Button>
              </div>
              <div className="shot">
                <div className="shot-pair">
                  <Pic src={p.image} alt={`${p.name} home page`} loading="lazy" width={1440} height={900} sizes="(max-width: 1020px) 92vw, 780px" />
                  <Pic className="shot-dark" src={p.dark} alt="" loading="lazy" width={1440} height={900} sizes="(max-width: 1020px) 92vw, 780px" />
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
