import { Scene } from './Scene.jsx';
import { BAR_SHAPE, E_SHAPE, MARK, O_HOLE, O_SHAPE, toPath } from '../lib/logo.js';

export const Logo = (props) => (
  <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden="true" {...props}>
    <path fill="currentColor" fillRule="evenodd" d={toPath(E_SHAPE) + toPath(O_SHAPE) + toPath(O_HOLE)} />
    <path fill="var(--blue)" d={toPath(BAR_SHAPE)} />
  </svg>
);

const paths = {
  arrow: <path d="M7 17 17 7M8.5 7H17v8.5" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  next: <path d="M5 12h14M13 6l6 6-6 6" />,
  play: <path d="M9 6.5v11l9-5.5z" fill="currentColor" stroke="none" />,
  pause: <path d="M9 7v10M15 7v10" />,
  phone: <path d="M7.500 4.500l2.300 4-1.600 1.600a11 11 0 0 0 5.700 5.700l1.600-1.600 4 2.300c-.2 2-1.700 3.200-3.600 3C10 18.700 5.300 14 4.500 8.100c-.2-1.900 1-3.400 3-3.600z" />,
  mail: <><rect x="3.500" y="5.500" width="17" height="13" rx="2.500" /><path d="M4.500 7.500l7.500 5.500 7.500-5.500" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  whatsapp: <><path d="M4.5 19.5l1.1-3.9a8 8 0 1 1 3 2.9z" /><path d="M9.2 9c0 3.2 2.6 5.8 5.8 5.8l.9-1.5-1.9-1-.9.8a4.5 4.5 0 0 1-2.2-2.2l.8-.9-1-1.9z" /></>,
  file: <path d="M7 3.5h7l4 4V20.5H7zM14 3.5v4h4M9.8 12.5h5.4M9.8 16h5.4" />,
};
export const Icon = ({ name }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths[name]}
  </svg>
);

export const Button = ({ href, children, variant = '', icon = 'arrow', ...rest }) => {
  const Tag = href ? 'a' : 'button';
  const outside = href?.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <Tag className={`btn ${variant}`} href={href} {...outside} {...rest}>
      <span>{children}</span>
      <i><Icon name={icon} /></i>
    </Tag>
  );
};

// A picture with a small copy for phones (made by images.mjs). sizes says how wide it is shown.
export const small = (src) => src.replace('/img/', '/img/sm/');
export const srcSet = (src, width, height) => `${small(src)} ${Math.min(width, width > height ? 800 : 480)}w, ${src} ${width}w`;
export const Pic = ({ src, width, height, sizes, ...rest }) => <img src={src} srcSet={srcSet(src, width, height)} sizes={sizes} width={width} height={height} {...rest} />;

// A picture card that links to a page. The drawing plays when you point at it.
export const CardLink = ({ href, scene, name, text, as: Title = 'h3' }) => (
  <li className="card-link glass">
    <Scene name={scene} />
    <Title><a href={href}>{name}</a></Title>
    <p>{text}</p>
  </li>
);
