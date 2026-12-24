import { useEffect, useRef, useState } from 'react';
import { Scene } from '../components/Scene.jsx';
import { Button, Icon } from '../components/ui.jsx';
import { courses } from '../content.js';
import { prefersReduced } from '../lib/motion.js';

const STEP = 360 / courses.length;
const REST = 2000; // how long the ring stays still after someone stops it, in ms
const mod = (n) => ((n % courses.length) + courses.length) % courses.length;

export default function Courses() {
  const ring = useRef();
  const spin = useRef({ now: 0, target: 0, speed: 0, dir: -1, restUntil: 0, drag: null, held: false });
  const [front, setFront] = useState(0);

  useEffect(() => {
    const el = ring.current;
    const list = el.querySelector('ul');
    const cards = [...list.children];
    const s = spin.current;
    const reduced = prefersReduced();
    let frame;
    let last = 0;
    let shown = 0;
    const tilt = { x: 0, y: 0, toX: 0, toY: 0 };

    const paint = () => {
      list.style.setProperty('--spin', `${s.now}deg`);
      cards.forEach((c, i) => c.style.setProperty('--near', ((Math.cos(((i * STEP + s.now) * Math.PI) / 180) + 1) / 2).toFixed(3)));
      const now = mod(Math.round(-s.now / STEP));
      if (now !== shown) setFront((shown = now));
    };
    const tick = (t) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      // Turn by itself, easing in, unless someone is holding it or let go less than two seconds ago.
      const free = !reduced && !s.drag && !s.held && t > s.restUntil;
      s.speed = free ? s.speed + (9 - s.speed) * (1 - Math.exp(-dt * 2)) : 0;
      s.target += s.dir * s.speed * dt;
      const ease = 1 - Math.exp(-dt * 7);
      tilt.x += (tilt.toX - tilt.x) * ease;
      tilt.y += (tilt.toY - tilt.y) * ease;
      list.style.setProperty('--tx', `${(tilt.x * 9).toFixed(2)}deg`);
      list.style.setProperty('--ty', `${(tilt.y * -6).toFixed(2)}deg`);
      s.now = reduced ? s.target : s.now + (s.target - s.now) * (1 - Math.exp(-dt * 8));
      paint();
      frame = requestAnimationFrame(tick);
    };
    const view = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    });

    const down = (e) => { if (e.button) return; s.drag = { x: e.clientX, from: s.target }; el.setPointerCapture(e.pointerId); };
    const move = (e) => {
      if (s.drag) s.target = s.drag.from + (e.clientX - s.drag.x) * 0.16;
      if (reduced || e.pointerType === 'touch') return;
      // Cards lean towards the mouse and the light on the front card follows it.
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left - box.width / 2;
      const y = e.clientY - box.top - box.height / 2;
      tilt.toX = Math.max(-1, Math.min(1, x / 420));
      tilt.toY = Math.max(-1, Math.min(1, (y / box.height) * 2));
      list.style.setProperty('--mx', `${(50 + (x / cards[0].offsetWidth) * 100).toFixed(1)}%`);
      list.style.setProperty('--my', `${(50 + (y / cards[0].offsetHeight) * 100).toFixed(1)}%`);
    };
    const leave = () => { tilt.toX = tilt.toY = 0; };
    const rest = () => { s.drag = null; s.restUntil = performance.now() + REST; };
    const up = (e) => {
      if (!s.drag) return;
      const moved = e.clientX - s.drag.x;
      // A short flick still turns one card; a plain click on a card opens its page.
      if (Math.abs(moved) < 6) {
        const card = document.elementsFromPoint(e.clientX, e.clientY).map((n) => n.closest('.course')).find((c) => c && Number(c.style.getPropertyValue('--near')) > 0.6);
        s.target = Math.round(s.target / STEP) * STEP;
        const url = card?.querySelector('a').href;
        if (url && (e.metaKey || e.ctrlKey)) window.open(url, '_blank', 'noopener');
        else if (url) window.location.assign(url);
      } else {
        const nudge = Math.abs(s.target - s.drag.from) < STEP / 2 ? Math.sign(moved) * STEP * 0.5 : 0;
        s.target = Math.round((s.target + nudge) / STEP) * STEP;
        s.dir = Math.sign(moved); // carry on the way it was thrown
      }
      rest();
    };
    // Tabbing through the cards turns the ring to the one in focus.
    const focus = (e) => {
      if (!e.target.matches(':focus-visible')) return;
      const i = cards.indexOf(e.target.closest('.course'));
      s.target -= ((((i * STEP + s.target) % 360) + 540) % 360) - 180;
      s.held = true;
    };
    const blur = () => { s.held = false; s.restUntil = performance.now() + REST; };
    const cancel = () => { if (s.drag) { s.target = Math.round(s.target / STEP) * STEP; rest(); } };

    paint();
    view.observe(el);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('focusin', focus);
    el.addEventListener('focusout', blur);
    return () => {
      cancelAnimationFrame(frame);
      view.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focusin', focus);
      el.removeEventListener('focusout', blur);
    };
  }, []);

  const turn = (by) => {
    const s = spin.current;
    s.target = (Math.round(s.target / STEP) - by) * STEP;
    s.dir = -by;
    s.restUntil = performance.now() + REST;
  };
  // Hold still while someone is on "See this course", so it can't switch under their click.
  const hold = () => { spin.current.held = true; };
  const release = () => { spin.current.held = false; spin.current.restUntil = performance.now() + REST; };

  return (
    <section id="courses" className="courses">
      <h2 className="title">Courses in Bahawalpur</h2>
      <p className="lead">Admissions are open. Spin the ring, then click a card to see what the course covers.</p>
      <div className="ring" ref={ring}>
        <ul>
          {courses.map((c, i) => (
            <li key={c.name} className={`course ${i === front ? 'is-front' : ''}`} style={{ '--i': i }}>
              <Scene name={c.scene} />
              <h3><a href={`/courses/${c.slug}`} draggable={false}>{c.name}</a></h3>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="ring-controls">
        <button aria-label="Previous course" onClick={() => turn(-1)}><Icon name="back" /></button>
        <span onPointerEnter={hold} onPointerLeave={release} onFocus={(e) => e.target.matches(':focus-visible') && hold()} onBlur={release}>
          <Button href={`/courses/${courses[front].slug}`} aria-label={`See this course: ${courses[front].name}`}>See this course</Button>
        </span>
        <button aria-label="Next course" onClick={() => turn(1)}><Icon name="next" /></button>
      </div>
      <a className="ring-all" href="/courses">List all {courses.length} courses</a>
    </section>
  );
}
