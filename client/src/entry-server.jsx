import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export { headFor, pages, findPage, sitemap } from './lib/routes.js';
export const render = (path) => renderToString(<App path={path} />);
