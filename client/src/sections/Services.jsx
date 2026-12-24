import { useRef } from 'react';
import { Button, CardLink } from '../components/ui.jsx';
import { services } from '../content.js';
import { gsap, useMotion } from '../lib/motion.js';

const statement = 'We build the product, then we make sure people find it. Websites, Android and iOS apps, and the search work that fills them with customers, for businesses across Pakistan, from one team in Bahawalpur.';

export function Statement() {
  const ref = useRef();
  useMotion(ref, () => {
    gsap.fromTo('.statement span', { opacity: 0.45 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });
  });
  return (
    <section className="wrap statement-wrap" ref={ref}>
      <p className="statement">{statement.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
    </section>
  );
}

const inPanels = ['web-development', 'app-development', 'seo'];
const rows = ['another-shop.com', 'big-marketplace.com', 'old-competitor.com', 'some-blog.net'];

export function Services() {
  const ref = useRef();
  useMotion(ref, (el) => {
    const scrub = (trigger) => ({ trigger, start: 'top 80%', end: 'bottom 75%', scrub: 0.8 });
    gsap.from('.layer', { z: 0, y: 0, opacity: 0.4, stagger: 0.08, ease: 'none', scrollTrigger: scrub(el.querySelector('.layers')) });
    const phones = el.querySelector('.phones');
    gsap.from('.phone:first-child', { rotate: 0, x: 46, ease: 'none', scrollTrigger: scrub(phones) });
    gsap.from('.phone:last-child', { rotate: 0, x: -46, ease: 'none', scrollTrigger: scrub(phones) });
    const step = () => el.querySelector('.serp li').offsetHeight + 8;
    const tl = gsap.timeline({ scrollTrigger: { ...scrub(el.querySelector('.serp')), end: 'bottom 55%', invalidateOnRefresh: true } });
    tl.from('.serp .is-you', { y: () => step() * rows.length, ease: 'power1.inOut', duration: 1 });
    gsap.utils.toArray('.serp li:not(.is-you)').forEach((li, i) => {
      tl.from(li, { y: () => -step(), duration: 0.25, ease: 'power1.inOut' }, 0.7 - i * 0.2);
    });
    gsap.from('.cards > li', { y: 60, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: '.cards', start: 'top 98%', end: 'top 45%', scrub: 0.6 } });
  });
  return (
    <section id="services" className="wrap" ref={ref}>
      <h2 className="title">Services across Pakistan</h2>
      <div className="bento">
        <article className="glass panel panel-web">
          <div>
            <h3><a href="/services/web-development">Web development, any stack</a></h3>
            <p>React, Next.js, Node, PHP, WordPress, Shopify or whatever your business already runs. We handle the interface, the API and the database, and keep them running after launch.</p>
          </div>
          <div className="layers" aria-hidden="true">
            <div className="layer">Database</div>
            <div className="layer">API</div>
            <div className="layer">Interface</div>
          </div>
        </article>
        <article className="glass panel panel-app">
          <div>
            <h3><a href="/services/app-development">Android and iOS apps</a></h3>
            <p>One product on both stores, connected to the same backend as your website.</p>
          </div>
          <div className="phones" aria-hidden="true">
            <div className="phone"><i /><b /><b /><em>Android</em></div>
            <div className="phone"><i /><b /><b /><em>iOS</em></div>
          </div>
        </article>
        <article className="glass panel panel-seo">
          <ol className="serp" aria-hidden="true">
            <li className="is-you"><b>1</b>your-shop<span>You</span></li>
            {rows.map((r, i) => <li key={r}><b>{i + 2}</b>{r}</li>)}
          </ol>
          <div>
            <h3><a href="/services/seo">SEO for websites and stores</a></h3>
            <p>Keyword research, on-page work, technical fixes and links, planned by a team that has worked in search since 2017 and builds its own SEO tools.</p>
          </div>
        </article>
      </div>
      <ul className="cards">{services.filter((s) => !inPanels.includes(s.slug)).map((s) => <CardLink key={s.slug} href={`/services/${s.slug}`} scene={s.scene} name={s.name} text={s.short} />)}</ul>
      <div className="after-cards"><Button href="/services" variant="ghost">See all services</Button></div>
    </section>
  );
}
