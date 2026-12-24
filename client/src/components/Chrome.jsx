import { useEffect, useRef, useState } from 'react';
import { company, courses, projects, services } from '../content.js';
import { lockScroll, prefersReduced, whenIdle } from '../lib/motion.js';
import { Button, Icon, Logo } from './ui.jsx';

// On the home page these scroll to a section. On other pages they open the matching page.
export const linksFor = (home) => [
  ['Services', home ? '/#services' : '/services'],
  ['Work', '/#work'],
  ['Team', home ? '/#about' : '/team'],
  ['Courses', home ? '/#courses' : '/courses'],
  ['Careers', '/#careers'],
];

export function Backdrop({ home }) {
  const ref = useRef();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let stop;
    let gone = false;
    let begun = false;
    const start = () => {
      if (begun) return;
      begun = true;
      import('../three/liquidField.js')
        .then((m) => { if (!gone) { stop = m.createLiquidField(ref.current, { reduced: prefersReduced() }); setReady(true); } })
        .catch(() => {}); // Without WebGL the plain dark background stays.
    };
    // The hero covers this on the home page, so there it waits for the first scroll.
    const cancel = home && window.scrollY < 10 ? undefined : whenIdle(start);
    window.addEventListener('scroll', start, { once: true, passive: true });
    return () => { gone = true; cancel?.(); window.removeEventListener('scroll', start); stop?.(); };
  }, []);
  return <canvas ref={ref} className={`backdrop ${ready ? 'is-ready' : ''}`} aria-hidden="true" />;
}

// Moves the highlight on every glass surface towards the pointer.
export function useGlass() {
  useEffect(() => {
    const move = (e) => {
      const el = e.target.closest?.('.glass');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => document.removeEventListener('pointermove', move);
  }, []);
}

export function Nav({ home }) {
  const [shown, setShown] = useState(!home);
  const links = linksFor(home);
  const [open, setOpen] = useState(false);
  const menu = useRef();

  useEffect(() => {
    if (!home) return undefined;
    const view = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { rootMargin: '-35% 0px 0px' });
    view.observe(document.getElementById('home'));
    return () => view.disconnect();
  }, [home]);
  useEffect(() => {
    const dialog = menu.current;
    if (open) dialog.showModal();
    else if (dialog.open) dialog.close();
    lockScroll(open);
  }, [open]);

  return (
    <>
      <header className={`nav glass ${shown ? 'is-shown' : ''}`} inert={!shown}>
        <a href="/" aria-label="EmpireOne home"><Logo className="logo" /></a>
        <nav aria-label="Main">{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
        <Button type="button" data-popup="contact" variant="small">Contact us</Button>
      </header>
      <button className={`burger glass ${open ? 'is-open' : ''}`} aria-expanded={open} aria-label="Open menu" onClick={() => setOpen(true)}><b /><b /></button>
      <dialog ref={menu} className="menu" aria-label="Menu" onClose={() => setOpen(false)} onClick={(e) => { if (e.target.closest('a, .menu-close')) setOpen(false); }}>
        <button className="menu-close" aria-label="Close menu"><b /><b /></button>
        <Logo className="logo" />
        <nav>{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}<a href="/#contact" data-popup="contact">Contact</a></nav>
        <p><a href={company.whatsapp} target="_blank" rel="noopener">WhatsApp</a><a href={company.tel}>{company.phone}</a></p>
      </dialog>
    </>
  );
}

const contacts = [
  ['mail', 'Email', company.email, `mailto:${company.email}`],
  ['phone', 'Phone', company.phone, company.tel],
  ['whatsapp', 'WhatsApp', company.whatsappNumber, company.whatsapp],
];

export const Footer = () => (
  <footer className="footer">
    <div className="wrap">
      <div className="footer-head">
        <a href="/" aria-label="EmpireOne home"><Logo className="footer-logo" /></a>
        <p>Websites, apps and SEO for businesses across Pakistan. IT courses in Bahawalpur.</p>
      </div>
      <ul className="footer-contact">
        {contacts.map(([icon, label, value, href]) => (
          <li key={label}><a href={href} {...(icon === 'whatsapp' ? { target: '_blank', rel: 'noopener' } : {})}><i><Icon name={icon} /></i><span><small>{label}</small>{value}</span></a></li>
        ))}
      </ul>
      <div className="footer-links">
        <nav aria-label="Services"><h2><a href="/services">Services</a></h2>{services.map((s) => <a key={s.slug} href={`/services/${s.slug}`}>{s.name}</a>)}</nav>
        <nav aria-label="Courses" className="footer-courses"><h2><a href="/courses">Courses</a></h2><div>{courses.map((c) => <a key={c.slug} href={`/courses/${c.slug}`}>{c.name}</a>)}</div></nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          <a href="/team">Team</a>
          <a href="/#work">Work</a>
          <a href="/#careers" data-popup="resume">Send your resume</a>
          <a href="/#contact" data-popup="contact">Contact us</a>
        </nav>
        <nav aria-label="Our products"><h2>Our products</h2>{projects.map((p) => <a key={p.name} href={p.url} target="_blank" rel="noopener">{p.name}</a>)}</nav>
      </div>
      <div className="footer-places">
        <address><h2>{company.legalName}</h2>{company.address}</address>
        <address><h2>Bahawalpur office and classes</h2>{company.office}</address>
      </div>
    </div>
    <p className="footer-word" aria-hidden="true">EmpireOne</p>
    <p className="footer-legal">© {new Date().getFullYear()} {company.legalName}. All rights reserved.</p>
  </footer>
);
