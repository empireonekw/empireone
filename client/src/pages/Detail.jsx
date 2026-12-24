import { useEffect, useRef, useState } from 'react';
import { Scene } from '../components/Scene.jsx';
import { Button, CardLink, Pic } from '../components/ui.jsx';
import { company, courses, projects, services } from '../content.js';
import Ask from '../sections/Ask.jsx';
import { gsap, prefersReduced, useMotion } from '../lib/motion.js';
import { courseBy, faqsOf, hubs, people, serviceBy } from '../lib/routes.js';

const Crumbs = ({ kind, name }) => (
  <nav className="crumbs" aria-label="Breadcrumb">
    <ol>
      <li><a href="/">Home</a></li>
      <li>{name ? <a href={hubs[kind].path}>{hubs[kind].crumb}</a> : <span aria-current="page">{hubs[kind].crumb}</span>}</li>
      {name && <li><span aria-current="page">{name}</span></li>}
    </ol>
  </nav>
);

// The big card beside the heading. It leans towards the mouse and its drawing assembles on load.
function SceneCard({ name }) {
  const ref = useRef();
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(true);
    if (prefersReduced()) return undefined;
    const move = (e) => {
      const r = ref.current.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width));
      const y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height));
      ref.current.style.setProperty('--tx', `${x * 12}deg`);
      ref.current.style.setProperty('--ty', `${y * -9}deg`);
      ref.current.style.setProperty('--mx', `${50 + x * 50}%`);
      ref.current.style.setProperty('--my', `${50 + y * 50}%`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return <div ref={ref} className={`scene-card ${on ? 'is-front' : ''}`}><Scene name={name} /></div>;
}

// Rows slide up as they come into view.
function Rows({ title, items, className = '' }) {
  const ref = useRef();
  useMotion(ref, (el) => {
    gsap.utils.toArray(el.querySelectorAll('.row')).forEach((r) => gsap.from(r, { y: 46, ease: 'none', scrollTrigger: { trigger: r, start: 'top 98%', end: 'top 76%', scrub: 0.5 } }));
  });
  return (
    <section className={`wrap rows ${className}`} ref={ref}>
      <h2 className="title">{title}</h2>
      <div>{items.map(([t, d]) => <div className="row" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div>
    </section>
  );
}

function Steps({ items, title = 'How we work' }) {
  const ref = useRef();
  useMotion(ref, () => {
    gsap.fromTo('.steps-line i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.steps ol', start: 'top 80%', end: 'top 35%', scrub: 0.6 } });
  });
  return (
    <section className="wrap steps" ref={ref}>
      <h2 className="title">{title}</h2>
      <div className="steps-line" aria-hidden="true"><i /></div>
      <ol>{items.map(([t, d], i) => <li key={t}><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></li>)}</ol>
    </section>
  );
}

const Tools = ({ title, items }) => (
  <section className="wrap tools"><h2>{title}</h2><ul>{items.map((t) => <li key={t}>{t}</li>)}</ul></section>
);

const Related = ({ title, children }) => <section className="wrap related"><h2 className="title">{title}</h2><ul className="cards">{children}</ul></section>;
const ServiceCard = ({ s, as }) => <CardLink as={as} href={`/services/${s.slug}`} scene={s.scene} name={s.name} text={s.short} />;
const CourseCard = ({ c, as }) => <CardLink as={as} href={`/courses/${c.slug}`} scene={c.scene} name={c.name} text={c.text} />;

// Two real photos of the office, with the way to reach it.
const Office = ({ title, text, photos }) => (
  <section className="wrap office">
    <div>
      <h2 className="title">{title}</h2>
      <p>{text}</p>
      <address><a href={company.whatsapp} target="_blank" rel="noopener">WhatsApp {company.phone}</a></address>
    </div>
    {photos.map(([name, alt, w, h]) => <div className="photo" key={name}><Pic src={`/img/${name}.webp`} alt={alt} width={w} height={h} sizes="(max-width: 900px) 440px, 700px" loading="lazy" /></div>)}
  </section>
);
const meeting = ['meeting-room', 'Meeting room at the EmpireOne office in Bahawalpur', 1280, 720];
const reception = ['reception', 'Reception at the EmpireOne office', 550, 688];
const lab = ['computer-lab', 'Computer lab with rows of laptops at the EmpireOne office', 1180, 664];
const trainingRoom = ['training-room', 'Training room with a laptop at every seat', 1198, 674];

const Closing = ({ title, text, action, ...data }) => (
  <section className="wrap">
    <div className="closing">
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="actions">
        <Button type="button" data-popup="contact" {...data}>{action}</Button>
        <a className="outline" href={company.whatsapp} target="_blank" rel="noopener">WhatsApp {company.phone}</a>
      </div>
    </div>
  </section>
);

function Top({ kind, item, heading, ask, data }) {
  return (
    <header className="wrap top">
      <div>
        <Crumbs kind={kind} name={item.name} />
        <h1>{heading}</h1>
        <p className="lead">{item.intro}</p>
        <div className="actions">
          <Button type="button" data-popup="contact" {...data}>{ask}</Button>
          <a className="outline" href={company.tel}>Call {company.phone}</a>
        </div>
      </div>
      <SceneCard name={item.scene} />
    </header>
  );
}

export function ServicePage({ page }) {
  const s = page.item;
  const project = projects.find((p) => p.name === s.project);
  const data = { 'data-service': s.name };
  return (
    <main className="detail">
      <Top kind="services" item={s} heading={s.heading} ask="Start a project" data={data} />
      <Rows title="What you get" items={s.gets} />
      <Steps items={s.steps} />
      {project && (
        <section className="wrap proof">
          <a href={project.url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true"><Pic src={project.image} alt="" loading="lazy" width={1440} height={900} sizes="(max-width: 900px) 92vw, 720px" /></a>
          <div>
            <h2 className="title">We use it ourselves</h2>
            <p>{s.projectText}</p>
            <Button href={project.url}>Visit {project.name}</Button>
          </div>
        </section>
      )}
      <Tools title={s.slug === 'post-quantum-cryptography' ? 'Standards and tools' : 'Tools we work with'} items={s.tools} />
      <Ask items={faqsOf(page)} {...data} />
      <Office title="Meet us in Bahawalpur" text="Come to the office to talk through your project. Anywhere else in Pakistan, we can do the whole thing by phone, video call and WhatsApp." photos={[meeting, reception]} />
      <Related title="Often paired with">{s.related.map((r) => <ServiceCard key={r} s={serviceBy(r)} />)}</Related>
      <Closing title="Tell us about your project" text="Send a few lines about what you need. We will reply with questions, a plan and a price." action="Start a project" {...data} />
    </main>
  );
}

export function CoursePage({ page }) {
  const c = page.item;
  const data = { 'data-service': 'Courses', 'data-message': `I would like to know more about the ${c.name} course.` };
  const service = c.service && serviceBy(c.service);
  return (
    <main className="detail">
      <Top kind="courses" item={c} heading={`${c.name} course in Bahawalpur`} ask="Ask about this course" data={data} />
      <Rows title="What you will learn" items={c.modules} />
      <section className="wrap fit">
        <div className="glass"><h2>Who it suits</h2><ul>{c.fits.map((f) => <li key={f}>{f}</li>)}</ul></div>
        <div className="fit-after"><h2>What you can do after</h2><p>{c.after}</p>{service && <a href={`/services/${service.slug}`}>See how we do {service.name === 'SEO' || service.name.startsWith('UI') ? service.name : service.name.toLowerCase()} for clients</a>}</div>
      </section>
      <Tools title="Tools you will use" items={c.tools} />
      <Ask items={faqsOf(page)} {...data} />
      <Office title="Learn in Bahawalpur" text="Classes run in our own computer labs, with laptops set up at the desks." photos={[lab, trainingRoom]} />
      <Related title="Courses that go well with it">{c.related.map((r) => <CourseCard key={r} c={courseBy(r)} />)}</Related>
      <Closing title="Ask for the next start date" text="Tell us which course you want and how to reach you. We will send the timing and the fee." action="Ask about this course" {...data} />
    </main>
  );
}

// One card per skill group. Its drawing comes together when the card scrolls into view.
function Skills({ title, groups }) {
  const ref = useRef();
  useEffect(() => {
    const view = new IntersectionObserver((seen) => seen.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-seen');
      view.unobserve(e.target);
    }), { threshold: 0.45 });
    ref.current.querySelectorAll('.skill').forEach((el) => view.observe(el));
    return () => view.disconnect();
  }, []);
  return (
    <section className="wrap skills" ref={ref}>
      <h2 className="title">{title}</h2>
      <div>
        {groups.map(([group, list, scene]) => (
          <div className="skill glass" key={group}>
            <h3>{group}</h3>
            <Scene name={scene} />
            <ul>{list.map((k) => <li key={k}>{k}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PersonPage({ page }) {
  const p = page.item;
  const first = p.name.split(' ')[0];
  const others = people.filter((o) => o !== p);
  return (
    <main className="detail person">
      <header className="person-top">
        <p className="person-name" aria-hidden="true" style={{ '--letters': first.length }}>{first}</p>
        <div className="wrap">
          <div className="person-text">
            <Crumbs kind="team" name={p.name} />
            <h1>{p.name}</h1>
            <p className="person-role">{p.role}</p>
            <p className="lead">{p.short}</p>
            <dl>
              <div><dt>Experience</dt><dd>{p.years}</dd></div>
              <div><dt>Based in</dt><dd>Bahawalpur</dd></div>
            </dl>
            <div className="actions"><Button type="button" data-popup="contact">Start a project</Button><a className="outline" href="/team">See the whole team</a></div>
          </div>
          <Pic src={p.photo} alt={`${p.name}, ${p.role}`} width={p.size[0]} height={p.size[1]} sizes="(max-width: 900px) 270px, 600px" fetchPriority="high" />
        </div>
      </header>
      <section className="wrap about-person"><h2 className="title">About {first}</h2><div>{p.about.map((t) => <p key={t}>{t}</p>)}</div></section>
      <Skills title={`${first}’s skills`} groups={p.skillGroups} />
      <Rows title={p.focusTitle} items={p.focus} />
      <Steps title={`How ${first} works`} items={p.approach} />
      <section className="wrap experience">
        <h2 className="title">{p.experienceTitle}</h2>
        <ol>{p.experience.map(([when, what, text]) => <li key={when + what}><b>{when}</b><div><h3>{what}</h3><p>{text}</p></div></li>)}</ol>
      </section>
      <Related title={`Services ${first} works on`}>{p.services.map((r) => <ServiceCard key={r} s={serviceBy(r)} />)}</Related>
      <section className="wrap related"><h2 className="title">Rest of the team</h2><People list={others} /></section>
    </main>
  );
}

const People = ({ list, as: Title = 'h3' }) => (
  <ul className="people">
    {list.map((p) => (
      <li key={p.slug}>
        <Pic src={p.photo} alt={p.name} width={p.size[0]} height={p.size[1]} sizes="(max-width: 900px) 300px, 340px" loading="lazy" />
        <div><Title><a href={`/team/${p.slug}`}>{p.name}</a></Title><p>{p.role}</p><p className="people-more">{p.years} of experience. {p.short}</p></div>
      </li>
    ))}
  </ul>
);

export function HubPage({ page }) {
  const { kind } = page;
  return (
    <main className="detail hub">
      <header className="hub-top">
        <Pic src={page.image} alt="" width={page.size[0]} height={page.size[1]} sizes="100vw" fetchPriority="high" />
        <div className="wrap"><Crumbs kind={kind} /><h1>{page.heading}</h1><p className="lead">{page.intro}</p></div>
      </header>
      <section className="wrap related" aria-label={page.crumb}>
        {kind === 'team' ? <People list={people} as="h2" /> : <ul className="cards">{kind === 'services' ? services.map((s) => <ServiceCard key={s.slug} s={s} as="h2" />) : courses.map((c) => <CourseCard key={c.slug} c={c} as="h2" />)}</ul>}
      </section>
      {kind !== 'team' && <Ask items={faqsOf(page)} title={kind === 'courses' ? 'Before you join a course' : 'Before you start a project'} {...(kind === 'courses' ? { 'data-service': 'Courses' } : {})} />}
      <Closing title={kind === 'courses' ? 'Not sure which course to pick?' : 'Tell us what you need'} text={kind === 'courses' ? 'Tell us what you can do now and what you want to earn from. We will suggest where to start.' : 'Send a few lines about your project and we will point you to the right person.'} action="Send a message" {...(kind === 'courses' ? { 'data-service': 'Courses' } : {})} />
    </main>
  );
}

export const MissingPage = () => (
  <main className="detail missing">
    <div className="wrap">
      <h1>This page is not here</h1>
      <p className="lead">The address may be mistyped, or the page has moved.</p>
      <div className="actions"><Button href="/">Go to the home page</Button><a className="outline" href="/services">See our services</a></div>
    </div>
  </main>
);
