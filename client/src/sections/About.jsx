import { useRef, useState } from 'react';
import { Button, Pic } from '../components/ui.jsx';
import { ceo, journey, team } from '../content.js';
import { gsap, useMotion } from '../lib/motion.js';

const people = [...team, ceo];
const CEO = team.length;

// Scroll once to meet Zafar, keep scrolling and the team steps out from behind him.
export function About() {
  const ref = useRef();
  const [active, setActive] = useState(null);
  useMotion(ref, (el) => {
    el.classList.add('is-live');
    const small = () => innerWidth <= 900;
    const stage = el.querySelector('.stage');
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      // Until the team has stepped out, everyone is still behind Zafar and only he can be clicked.
      onUpdate() { el.classList.toggle('is-team', this.time() > 1.4); },
      scrollTrigger: { trigger: el, start: 'top top', end: '+=240%', pin: true, scrub: 0.8, invalidateOnRefresh: true },
    });
    tl.fromTo('.about-name', { yPercent: 12 }, { yPercent: -6, duration: 1, ease: 'none' }, 0)
      .to('.about-ceo', { opacity: 0, y: -40, duration: 0.35 }, 0.8)
      .set('.about-ceo', { visibility: 'hidden' })
      .to('.about-name', { opacity: 0, duration: 0.3 }, 0.8)
      // Zafar steps back a little so everyone fits in the frame.
      .fromTo('.ceo', { xPercent: -50, x: 0, y: 0, scale: 1 }, { y: () => (small() ? stage.clientHeight * -0.14 : 0), scale: () => (small() ? 0.62 : 0.86), duration: 0.6 }, 0.9)
      .from('.member', { left: '50%', scale: 0.8, opacity: 0, stagger: { each: 0.08, from: 'center' }, duration: 0.7 }, 0.95)
      .fromTo('.about-title', { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.5 }, 1.1)
      .fromTo('.plate', { opacity: 0, y: 40, visibility: 'hidden' }, { opacity: 1, y: 0, visibility: 'visible', stagger: 0.06, duration: 0.35 }, 1.4)
      .to({}, { duration: 0.6 });
    return () => el.classList.remove('is-live', 'is-team');
  });

  // Pointing at a person darkens their photo and opens their info. A click opens their page.
  // On a touch screen the first tap opens the info and the second one opens the page.
  const opened = useRef(false);
  const current = useRef(null);
  const show = (i) => { current.current = i; setActive(i); };
  const personAt = (e) => {
    const hit = e.target.closest('[data-person]');
    return hit ? Number(hit.dataset.person) : null;
  };
  const point = (e) => {
    const i = personAt(e);
    opened.current = current.current === i;
    show(i);
  };
  const click = (e) => {
    const i = personAt(e);
    if (i === null) return;
    const alone = ref.current.matches('.is-live:not(.is-team)');
    if (e.nativeEvent.pointerType === 'touch' && !opened.current && !alone) return e.preventDefault();
    if (!e.target.closest('a')) window.location.assign(`/team/${people[i].slug}`);
  };
  const state = (i) => (active === i ? 'is-on' : '');
  // Photos stand close together like a group picture. The name plates under them share the full width evenly.
  const plateAt = (i) => ({ '--at': `${(100 / people.length) * ((i === CEO ? CEO / 2 : i < CEO / 2 ? i : i + 1) + 0.5)}%` });
  const stage = {
    onPointerOver: point,
    onPointerLeave: (e) => { if (e.pointerType !== 'touch') show(null); },
    onFocus: (e) => show(personAt(e)),
    onBlur: () => show(null),
    onClick: click,
  };
  return (
    <section id="about" className="about" ref={ref}>
      <p className="about-name" aria-hidden="true">Zafar<br />Ali</p>
      <div className="stage" {...stage}>
        <h2 className="about-title">Our team</h2>
        {team.map((m, i) => (
          <div className={`member member-${i + 1} ${state(i)}`} key={m.name} data-person={i}>
            <Pic src={m.photo} alt={`${m.name}, ${m.role}`} width={720} height={900} sizes="(max-width: 900px) 230px, 360px" loading="lazy" />
          </div>
        ))}
        <Pic className={`ceo ${state(CEO)}`} src={ceo.photo} alt="Zafar Ali, CEO of EmpireOne" width={1104} height={1424} sizes="(max-width: 900px) 420px, 660px" loading="lazy" />
        <div className="ceo-hit" data-person={CEO} />
        <ul className="plates">
          {people.map((m, i) => (
            <li className={`plate glass ${i === CEO ? 'plate-ceo' : ''} ${state(i)}`} key={m.name} style={plateAt(i)} data-person={i}>
              <div className="plate-more">
                <div>
                  <b>{m.years}</b>
                  <p>{m.short}</p>
                  <ul>{m.skills.slice(0, 3).map((k) => <li key={k}>{k}</li>)}</ul>
                </div>
              </div>
              <h3><a href={`/team/${m.slug}`}>{m.name}</a></h3>
              <p>{m.job}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="about-card about-ceo glass">
        <h2>{ceo.name}</h2>
        <p className="role">{ceo.role}</p>
        <p>{ceo.bio}</p>
        <ul>{ceo.skills.map((s) => <li key={s}>{s}</li>)}</ul>
        <a className="outline" href={`/team/${ceo.slug}`}>Read Zafar’s profile</a>
      </div>
    </section>
  );
}

export function Journey() {
  const ref = useRef();
  useMotion(ref, (el) => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 800px)', () => {
      const track = el.querySelector('.track');
      const distance = () => track.scrollWidth - el.clientWidth;
      el.classList.add('is-live');
      gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      gsap.fromTo('.rail i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${distance()}`, scrub: 0.6 } });
      return () => el.classList.remove('is-live');
    });
    return () => mm.revert();
  });
  return (
    <section className="journey" ref={ref} aria-label="Zafar's journey">
      <h2 className="title">Nine years<br />in search</h2>
      <ol className="track">
        {journey.map(([year, title, text]) => (
          <li key={year + title}><b>{year}</b><h3>{title}</h3><p>{text}</p></li>
        ))}
        <li className="rail" aria-hidden="true"><i /></li>
      </ol>
    </section>
  );
}

export function Training() {
  const ref = useRef();
  useMotion(ref, () => {
    // The frames stay in line. Only the pictures inside them drift.
    gsap.utils.toArray('.photo img').forEach((p) => gsap.fromTo(p, { scale: 1.12, yPercent: -4 }, { scale: 1.12, yPercent: 4, ease: 'none', scrollTrigger: { trigger: p.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }));
  });
  return (
    <section id="training" className="wrap training" ref={ref}>
      <div className="training-text">
        <h2 className="title">We teach what we do</h2>
        <p>The office doubles as a classroom. Students learn SEO, Etsy and freelancing from people who do that work for clients the rest of the week.</p>
        <Button href="/courses">See all courses</Button>
      </div>
      <div className="training-photos">
        <div className="photo"><Pic src="/img/classroom.webp" width={1280} height={720} sizes="(max-width: 700px) 92vw, 720px" alt="Classroom with laptops ready at the EmpireOne office in Bahawalpur" loading="lazy" /></div>
        <div className="photo"><Pic src="/img/reception.webp" width={550} height={688} sizes="(max-width: 700px) 46vw, 360px" alt="Reception desk and waiting area at the office" loading="lazy" /></div>
        <div className="photo"><Pic src="/img/training-room.webp" width={1198} height={674} sizes="(max-width: 700px) 46vw, 400px" alt="Training room with a laptop at every seat" loading="lazy" /></div>
      </div>
    </section>
  );
}
