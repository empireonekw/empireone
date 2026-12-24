// Every public page of the site. Used by the browser, the build (one HTML file per page) and the sitemap.
import { ceo, company, courseFaqs, courses, coursesFaqs, homeFaqs, serviceFaqs, servicesFaqs, services, team } from '../content.js';

const SITE = 'https://empireone.pk';
const ORG = `${SITE}/#organization`;
export const people = [ceo, ...team];
export const serviceBy = (slug) => services.find((s) => s.slug === slug);
export const courseBy = (slug) => courses.find((c) => c.slug === slug);

export const hubs = {
  services: {
    image: '/img/code-on-screen.webp', size: [1350, 840], path: '/services', crumb: 'Services', heading: 'Digital services in Pakistan',
    title: 'Web, App and SEO Services in Pakistan | EmpireOne',
    description: 'Digital services for businesses in Pakistan: web and app development, SEO, Etsy SEO, e-commerce, UI/UX design, QA testing and cybersecurity.',
    intro: 'We work with businesses anywhere in Pakistan. Pick a service to see what is included, how we work and answers to common questions.',
  },
  courses: {
    image: '/img/computer-lab.webp', size: [1180, 664], path: '/courses', crumb: 'Courses', heading: 'Courses in Bahawalpur',
    title: 'IT and Freelancing Courses in Bahawalpur | EmpireOne',
    description: 'IT courses in Bahawalpur (BWP): SEO, freelancing, WordPress, app development, e-commerce, Amazon, graphic design and digital marketing. Ask for the next batch.',
    intro: 'Practical classes at our Bahawalpur (BWP) office on Girls College Road and online, taught by people who do this work for clients. Open a course to see what you will learn.',
  },
  team: {
    image: '/img/meeting-room.webp', size: [1280, 720], path: '/team', crumb: 'Team', heading: 'The people behind EmpireOne',
    title: 'Our Team: Developers and SEO Experts | EmpireOne',
    description: 'Meet the EmpireOne team in Bahawalpur: CEO and SEO consultant Zafar Ali, full-stack developers and SEO experts.',
    intro: 'Developers and search specialists working from one office in Bahawalpur.',
  },
};

export function faqsOf({ type, kind, item }) {
  if (type === 'home') return homeFaqs;
  if (type === 'service') return [...item.faqs, ...serviceFaqs];
  if (type === 'course') return [item.faq, ...courseFaqs];
  if (type === 'hub') return { services: servicesFaqs, courses: [...coursesFaqs, ...courseFaqs] }[kind] || [];
  return [];
}

export const pages = [
  {
    type: 'home', path: '/',
    title: 'Web Development and SEO Company in Pakistan | EmpireOne',
    description: 'EmpireOne builds websites, mobile apps and online stores for businesses in Pakistan and grows them with SEO. IT and freelancing courses in Bahawalpur.',
  },
  ...Object.entries(hubs).map(([kind, h]) => ({ type: 'hub', kind, ...h })),
  ...services.map((item) => ({ type: 'service', kind: 'services', path: `/services/${item.slug}`, title: item.title, description: item.description, item })),
  ...courses.map((item) => ({ type: 'course', kind: 'courses', path: `/courses/${item.slug}`, image: '/img/classroom.webp', title: item.title, description: item.description, item })),
  ...people.map((item) => ({ type: 'person', kind: 'team', path: `/team/${item.slug}`, title: item.title, description: item.description, image: item.photo, item })),
];
const notFound = { type: 'missing', path: null, title: 'Page not found | EmpireOne', description: 'This page does not exist.' };

export const findPage = (path) => pages.find((p) => p.path === (path.replace(/index\.html$/, '').replace(/\/+$/, '') || '/')) || notFound;

const organization = {
  '@type': ['Organization', 'ProfessionalService'], '@id': ORG, name: 'EmpireOne', legalName: company.legalName, url: `${SITE}/`, image: `${SITE}/img/meeting-room.webp`, logo: `${SITE}/logo.png`,
  telephone: '+1-505-575-3870', email: company.email, areaServed: { '@type': 'Country', name: 'Pakistan' },
  address: { '@type': 'PostalAddress', streetAddress: '8206 Louisiana Blvd NE, Ste A #11335', addressLocality: 'Albuquerque', addressRegion: 'NM', postalCode: '87113', addressCountry: 'US' },
  founder: { '@type': 'Person', name: ceo.name, jobTitle: 'CEO', url: `${SITE}/team/${ceo.slug}` },
  knowsAbout: services.map((s) => s.name),
};
// The office where the classes are. This is what local searches in Bahawalpur should find.
const bahawalpur = {
  '@type': ['EducationalOrganization', 'LocalBusiness'], '@id': `${SITE}/#bahawalpur`, name: 'EmpireOne Bahawalpur', url: `${SITE}/courses`, image: `${SITE}/img/computer-lab.webp`,
  telephone: '+92-327-2900000', parentOrganization: { '@id': ORG }, areaServed: { '@type': 'City', name: 'Bahawalpur' },
  address: { '@type': 'PostalAddress', streetAddress: 'Girls College Rd, Anwar Colony', addressLocality: 'Bahawalpur', addressRegion: 'Punjab', postalCode: '63100', addressCountry: 'PK' },
};

function schema(page) {
  const url = SITE + page.path;
  const { item } = page;
  const graph = [organization, bahawalpur];
  if (page.type === 'home') graph.push({ '@type': 'WebSite', url, name: 'EmpireOne', publisher: { '@id': ORG } });
  if (page.type === 'service') graph.push({ '@type': 'Service', name: item.name, serviceType: item.name, description: item.description, url, provider: { '@id': ORG }, areaServed: { '@type': 'Country', name: 'Pakistan' } });
  if (page.type === 'course') graph.push({ '@type': 'Course', name: item.name, description: item.description, url, contentLocation: { '@type': 'City', name: 'Bahawalpur', alternateName: 'BWP', containedInPlace: { '@type': 'Country', name: 'Pakistan' } }, provider: { '@type': 'Organization', name: 'EmpireOne', url: `${SITE}/` }, syllabusSections: item.modules.map(([name, description]) => ({ '@type': 'Syllabus', name, description })) });
  if (page.type === 'person') graph.push({ '@type': 'ProfilePage', url, mainEntity: { '@type': 'Person', name: item.name, jobTitle: item.job, description: item.description, image: SITE + item.photo, url, worksFor: { '@id': ORG }, knowsAbout: item.skillGroups.flatMap(([, list]) => list) } });
  if (page.type === 'hub') graph.push({ '@type': 'CollectionPage', name: page.heading, description: page.description, url, mainEntity: { '@type': 'ItemList', itemListElement: pages.filter((p) => p.item && p.kind === page.kind).map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.item.name, url: SITE + p.path })) } });
  const faqs = faqsOf(page);
  if (faqs.length) graph.push({ '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  if (page.type !== 'home') {
    const trail = [['Home', '/'], [hubs[page.kind].crumb, hubs[page.kind].path], ...(item ? [[item.name, page.path]] : [])];
    graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function headFor(page) {
  const meta = `<title>${esc(page.title)}</title>\n    <meta name="description" content="${esc(page.description)}" />`;
  if (page.type === 'missing') return `${meta}\n    <meta name="robots" content="noindex" />`;
  const url = SITE + page.path;
  return [
    meta,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${page.type === 'person' ? 'profile' : 'website'}" />`,
    `<meta property="og:url" content="${url}" />`,
    '<meta property="og:site_name" content="EmpireOne" />',
    '<meta property="og:locale" content="en_PK" />',
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:image" content="${SITE}/share/${page.type === 'person' ? page.item.slug : page.kind || 'home'}.jpg" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    ...(page.type === 'home' ? ['<link rel="preload" as="image" href="/img/meeting-room.webp" imagesrcset="/img/sm/meeting-room.webp 800w, /img/meeting-room.webp 1280w" imagesizes="100vw" fetchpriority="high" />'] : []),
    `<script type="application/ld+json">${JSON.stringify(schema(page)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`).join('\n')}
</urlset>
`;
