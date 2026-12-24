import { useEffect } from 'react';
import { Backdrop, Footer, Nav, useGlass } from './components/Chrome.jsx';
import Popups from './components/Popups.jsx';
import { useSmoothScroll } from './lib/motion.js';
import { homeFaqs } from './content.js';
import { findPage } from './lib/routes.js';
import { CoursePage, HubPage, MissingPage, PersonPage, ServicePage } from './pages/Detail.jsx';
import { About, Journey, Training } from './sections/About.jsx';
import Ask from './sections/Ask.jsx';
import Courses from './sections/Courses.jsx';
import Hero from './sections/Hero.jsx';
import Join from './sections/Join.jsx';
import Reviews from './sections/Reviews.jsx';
import { Services, Statement } from './sections/Services.jsx';
import Work from './sections/Work.jsx';

const Home = () => (
  <main>
    <Hero />
    <Statement />
    <Services />
    <Work />
    <About />
    <Journey />
    <Training />
    <Courses />
    <Reviews />
    <Ask items={homeFaqs} />
    <Join />
  </main>
);
const views = { home: Home, hub: HubPage, service: ServicePage, course: CoursePage, person: PersonPage, missing: MissingPage };

export default function App({ path }) {
  const page = findPage(path);
  const View = views[page.type];
  useSmoothScroll();
  useGlass();
  useEffect(() => { document.title = page.title; }, [page]);
  return (
    <>
      <Backdrop home={page.type === 'home'} />
      <Nav home={page.type === 'home'} />
      <View page={page} />
      <Footer />
      <Popups />
    </>
  );
}
