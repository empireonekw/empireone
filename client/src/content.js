// Home page text and contact details. Service, course and team pages are in src/content/.
import { rating } from './content/reviews.js';
import { services } from './content/services.js';

export { serviceFaqs, services } from './content/services.js';
export { courses, courseFaqs } from './content/courses.js';
export { coursesFaqs, homeFaqs, servicesFaqs } from './content/faqs.js';
export { ceo, team } from './content/team.js';
export { rating, reviews } from './content/reviews.js';

export const company = {
  legalName: 'Empire One Innovations LLC',
  email: 'adminn@empireone.pro',
  phone: '+1 505 575 3870',
  tel: 'tel:+15055753870',
  whatsappNumber: '0327 2900000',
  whatsapp: 'https://wa.me/923272900000',
  address: '8206 Louisiana Blvd NE, Ste A #11335, Albuquerque, New Mexico 87113, US',
  office: 'Girls College Rd, Anwar Colony, Bahawalpur 63100', // classes and visits
};

export const stats = [
  { value: String(rating.stars), label: 'Google rating' },
  { value: String(rating.count), label: 'Reviews' },
  { value: '4', label: 'Live products' },
];

export const slides = [
  {
    image: '/img/meeting-room.webp',
    size: [1280, 720],
    alt: 'Meeting room at the EmpireOne office in Bahawalpur',
    lines: ['Software', 'that gets', 'found'],
    title: 'EmpireOne',
    text: 'We build websites and apps for businesses across Pakistan, then bring them customers through search.',
    cta: ['Start a project', '/#contact'],
  },
  {
    image: '/img/code-on-screen.webp',
    size: [1350, 840],
    alt: 'Code for one of our web apps on a laptop screen',
    lines: ['Web and', 'mobile apps', 'that ship'],
    title: 'Web, Android, iOS',
    text: 'We pick the technology that fits the job, and we run four products of our own on it.',
    cta: ['See our work', '/#work'],
  },
  {
    image: '/img/training-room.webp',
    size: [1198, 674],
    alt: 'Rows of laptops in the EmpireOne training room',
    lines: ['Etsy SEO', 'from the', 'toolmakers'],
    title: 'RankKW is ours',
    text: 'We built an Etsy keyword and product research platform. Your shop gets the people behind it.',
    cta: ['See services', '/services'],
  },
  {
    image: '/img/computer-lab.webp',
    size: [1180, 664],
    alt: 'Computer lab at the EmpireOne office',
    lines: ['Skills that', 'turn into', 'income'],
    title: 'Courses in Bahawalpur',
    text: 'Zafar Ali and the team teach SEO, Etsy and freelancing to rooms full of students.',
    cta: ['See the courses', '/courses'],
  },
];

export const projects = [
  {
    name: 'RankKW',
    url: 'https://rankkw.com',
    image: '/img/rankkw.webp',
    dark: '/img/rankkw-dark.webp', // the same page in dark mode, shown on hover
    kind: 'Etsy SEO platform',
    text: 'Our flagship. Etsy sellers use it for keyword research, product research, listing optimization and competitor analysis, all measured from live data.',
    tint: '#d9480f',
  },
  {
    name: 'GuestPosting.live',
    url: 'https://guestposting.live',
    image: '/img/guestposting.webp',
    dark: '/img/guestposting-dark.webp', // the same page in dark mode, shown on hover
    kind: 'Link building marketplace',
    text: 'Buyers compare real publisher sites by niche, country, authority and traffic, then order guest posts and link insertions.',
    tint: '#2f9e6e',
  },
  {
    name: 'Sellpify',
    url: 'https://sellpify.com',
    image: '/img/sellpify.webp',
    dark: '/img/sellpify-dark.webp', // the same page in dark mode, shown on hover
    kind: 'Online marketplace',
    text: 'Independent creators sell templates, printables, e-books and design files that buyers download at once, next to physical products that ship worldwide.',
    tint: '#b7791f',
  },
  {
    name: 'Flip Baz',
    url: 'https://flipbaz.com',
    image: '/img/flipbaz.webp',
    dark: '/img/flipbaz-dark.webp', // the same page in dark mode, shown on hover
    kind: 'Dropshipping supply',
    text: 'Sellers list products from makers around the world without holding stock. Flip Baz checks, packs and ships each order.',
    tint: '#c08a16',
  },
];

export const journey = [
  ['2017', 'First steps in search', 'Zafar starts working in SEO, digital marketing and e-commerce.'],
  ['2019', 'Into the marketplaces', 'The work expands to Etsy, Amazon and Fiverr.'],
  ['2020', 'Etsy becomes the specialty', 'Product research, listing optimization and ranking strategy.'],
  ['2021', 'Consulting and training', 'Practical SEO training for students and business owners.'],
  ['2023', 'Thousands of students', 'Mentorship programs grow across digital marketing and e-commerce.'],
  ['2024', 'From advice to software', 'Development starts on SEO tools and SaaS products.'],
  ['2026', 'RankKW launches', 'An Etsy SEO, product research and listing platform for sellers.'],
];

export const roles = ['Web developer', 'Android or iOS developer', 'SEO specialist', 'Etsy or e-commerce specialist', 'Designer', 'Digital marketer', 'Internship', 'Other'];
export const enquiryTypes = [...services.map((s) => s.name), 'Courses', 'Something else'];
