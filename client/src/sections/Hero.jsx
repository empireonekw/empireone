import { useEffect, useRef, useState } from 'react';
import { company, slides, stats } from '../content.js';
import { linksFor } from '../components/Chrome.jsx';
import { Button, Icon, Logo, Pic, small } from '../components/ui.jsx';
import { prefersReduced, ScrollTrigger, useMotion, whenIdle } from '../lib/motion.js';

// Draws the photo window: a rounded box with one notch cut from the top right and one from the bottom left.
function windowPath(w, h, top, bottom) {
  const s = Math.min(34, w * 0.06);
  const corners = [
    [0, 0, 26], [w - top.w - s, 0, 20], [w - top.w, top.h, 20], [w, top.h, 24],
    [w, h, 26], [bottom.w + s, h, 20], [bottom.w, h - bottom.h, 20], [0, h - bottom.h, 24],
  ];
  const n = corners.length;
  const towards = (a, b, r) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.min(r, d / 2) / d;
    return `${(a[0] + (b[0] - a[0]) * k).toFixed(1)} ${(a[1] + (b[1] - a[1]) * k).toFixed(1)}`;
  };
  return `${corners
    .map((c, i) => `${i ? 'L' : 'M'}${towards(c, corners[(i + n - 1) % n], c[2])}Q${c[0]} ${c[1]} ${towards(c, corners[(i + 1) % n], c[2])}`)
    .join('')}Z`;
}

const INTERVAL = 8000;
const links = linksFor(true);

export default function Hero() {
  const root = useRef();
  const canvas = useRef();
  const view = useRef();
  const topNotch = useRef();
  const bottomNotch = useRef();
  const scene = useRef();
  const shownIndex = useRef(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const shape = () => {
      const size = (el) => ({ w: el.offsetWidth, h: el.offsetHeight });
      const { offsetWidth: w, offsetHeight: h } = view.current;
      view.current.style.clipPath = `path("${windowPath(w, h, size(topNotch.current), size(bottomNotch.current))}")`;
    };
    const watch = new ResizeObserver(shape);
    [view, topNotch, bottomNotch].forEach((r) => watch.observe(r.current));
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    let gone = false;
    const reduced = prefersReduced();
    setPlaying(!reduced);
    const phone = innerWidth <= 700;
    const cancel = whenIdle(() => {
      import('../three/heroScene.js')
        .then((m) => (gone ? null : m.createHeroScene(canvas.current, slides.map((s) => (phone ? small(s.image) : s.image)), { reduced, phone, onReady: () => setReady(true) })))
        .then((s) => {
          if (gone) return s?.dispose();
          scene.current = s;
          if (shownIndex.current) s.goTo(shownIndex.current); // a slide was picked while this was loading
        })
        .catch((err) => console.warn('3D hero is off, showing the photo instead.', err));
    });
    return () => { gone = true; cancel(); scene.current?.dispose(); scene.current = null; };
  }, []);

  useEffect(() => {
    if (shownIndex.current !== index) scene.current?.goTo(index);
    shownIndex.current = index;
    if (!playing) return undefined;
    const t = setTimeout(() => { if (!document.hidden && window.scrollY < innerHeight) setIndex((index + 1) % slides.length); }, INTERVAL);
    return () => clearTimeout(t);
  }, [index, playing]);

  useMotion(root, (el) => {
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom top', onUpdate: (t) => scene.current?.setScroll(t.progress) });
  });

  const slide = slides[index];
  return (
    <section id="home" className="hero" ref={root}>
      <div className="frame">
        <div className="window" ref={view}>
          <Pic src={slides[0].image} alt={slides[0].alt} width={slides[0].size[0]} height={slides[0].size[1]} sizes="100vw" fetchPriority="high" />
          <canvas ref={canvas} className={ready ? 'is-ready' : ''} aria-hidden="true" />

          <div className="hero-nav">
            <a href="/#home" aria-label="EmpireOne home"><Logo className="logo" /></a>
            <nav aria-label="Main">{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
          </div>

          <div className="headlines">
            {slides.map((s, i) => {
              const Tag = i ? 'p' : 'h1';
              return (
                <Tag key={s.title} className={`headline ${i === index ? 'is-on' : ''}`} aria-hidden={i !== index}>
                  {s.lines.map((line, n) => <span key={line} style={{ '--n': n }}><b>{line} </b></span>)}
                </Tag>
              );
            })}
            <a className="watch" href="/#work"><i><Icon name="play" /></i>View our work</a>
          </div>

          <div className="ticker">
            <span>01</span>
            <div>
              {slides.map((s, i) => (
                <button key={s.title} className={i === index ? 'is-on' : ''} aria-label={`Show slide ${i + 1}: ${s.title}`} aria-current={i === index} onClick={() => { setPlaying(false); setIndex(i); }} />
              ))}
            </div>
            <span>0{slides.length}</span>
            <button className="ticker-play" aria-label={playing ? 'Pause slides' : 'Play slides'} onClick={() => setPlaying(!playing)}><Icon name={playing ? 'pause' : 'play'} /></button>
          </div>

          <div className="hero-card glass" key={index}>
            <h2>{slide.title}</h2>
            <p>{slide.text}</p>
            <a className="outline" href={slide.cta[1]} data-popup={slide.cta[1] === '/#contact' ? 'contact' : undefined}>{slide.cta[0]}</a>
          </div>
        </div>

        <div className="notch notch-top" ref={topNotch}>
          <a className="round" href={company.tel} aria-label={`Call ${company.phone}`}><Icon name="phone" /></a>
          <a className="round" href={`mailto:${company.email}`} aria-label="Email EmpireOne"><Icon name="mail" /></a>
          <a className="round" href={company.whatsapp} target="_blank" rel="noopener" aria-label="Message EmpireOne on WhatsApp"><Icon name="whatsapp" /></a>
          <Button type="button" data-popup="contact" variant="light">Start a project</Button>
        </div>
        <div className="notch notch-bottom" ref={bottomNotch}>
          <dl>{stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  );
}
