import { createHash, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import multer from 'multer';
import { Application, Message } from './models.js';
import { bucket, identify, saveResume, upload } from './resume.js';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
const digest = (s) => createHash('sha256').update(s).digest();
const str = (v) => (typeof v === 'string' ? v : undefined);
const pick = (body, keys) => Object.fromEntries(keys.map((k) => [k, str(body?.[k])]));

export function createApp({ adminToken = process.env.ADMIN_TOKEN, formLimit = 8 } = {}) {
  const app = express();
  app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1));
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'blob:'],
          'worker-src': ["'self'", 'blob:'],
          'style-src': ["'self'", "'unsafe-inline'"],
          'font-src': ["'self'", 'data:'],
        },
      },
    }),
    compression(),
    express.json({ limit: '32kb' }),
  );

  const forms = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: formLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many submissions. Please try again in 15 minutes.' },
  });
  const adminLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, message: { error: 'Too many attempts.' } });

  app.get('/api/health', (_req, res) => {
    const db = mongoose.connection.readyState === 1;
    res.status(db ? 200 : 503).json({ ok: db });
  });

  // "website" is a hidden field people never see. Bots fill it in; we accept and drop those.
  app.post('/api/contact', forms, async (req, res) => {
    if (str(req.body?.website)) return res.status(201).json({ ok: true });
    await Message.create(pick(req.body, ['name', 'email', 'phone', 'service', 'message']));
    res.status(201).json({ ok: true });
  });

  app.post('/api/careers', forms, upload.single('resume'), async (req, res) => {
    if (str(req.body?.website)) return res.status(201).json({ ok: true });
    if (!req.file) return res.status(400).json({ error: 'Attach your resume.', fields: { resume: 'Attach your resume.' } });
    const contentType = identify(req.file);
    if (!contentType) {
      const error = 'Resume must be a PDF, DOC or DOCX file.';
      return res.status(400).json({ error, fields: { resume: error } });
    }
    const application = new Application(pick(req.body, ['name', 'email', 'phone', 'role', 'portfolio', 'note']));
    // Check the text fields first so an invalid form never leaves an orphaned file behind.
    await application.validate({ pathsToSkip: ['resume.fileId', 'resume.filename', 'resume.contentType'] });
    application.resume = await saveResume(req.file, contentType);
    try {
      await application.save();
    } catch (err) {
      await bucket().delete(application.resume.fileId).catch(() => {});
      throw err;
    }
    res.status(201).json({ ok: true });
  });

  const admin = express.Router();
  admin.use(adminLimit, (req, res, next) => {
    if (!adminToken) return res.status(503).json({ error: 'Set ADMIN_TOKEN on the server to use the inbox.' });
    const given = (req.get('authorization') || '').replace(/^Bearer /, '');
    if (!timingSafeEqual(digest(given), digest(adminToken))) return res.status(401).json({ error: 'Wrong admin token.' });
    res.set('Cache-Control', 'no-store');
    next();
  });
  admin.get('/inbox', async (_req, res) => {
    const [messages, applications] = await Promise.all([
      Message.find().sort('-createdAt').limit(200).lean(),
      Application.find().sort('-createdAt').limit(200).lean(),
    ]);
    res.json({ messages, applications });
  });
  admin.get('/resume/:id', async (req, res) => {
    const found = mongoose.isValidObjectId(req.params.id) && (await Application.findById(req.params.id).lean());
    if (!found) return res.status(404).json({ error: 'Resume not found.' });
    res.type(found.resume.contentType).attachment(found.resume.filename);
    bucket()
      .openDownloadStream(found.resume.fileId)
      .on('error', (err) => res.destroy(err))
      .pipe(res);
  });
  app.use('/api/admin', admin);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  if (fs.existsSync(DIST)) {
    app.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.get(['/admin', '/admin.html'], (_req, res) => res.set('X-Robots-Tag', 'noindex').sendFile(path.join(DIST, 'admin.html')));
    // Each page is a finished HTML file: /services/seo is dist/services/seo.html. One address per page, without a slash at the end.
    app.get(/^\/[a-z0-9-]+(\/[a-z0-9-]+)?\/?$/, (req, res, next) => {
      const page = req.path.replace(/\/$/, '');
      if (page === '/404' || !fs.existsSync(path.join(DIST, `${page}.html`))) return next();
      if (page !== req.path) return res.redirect(301, page);
      res.sendFile(`${page.slice(1)}.html`, { root: DIST });
    });
    app.use('/img', express.static(path.join(DIST, 'img'), { maxAge: '30d', fallthrough: true }));
    app.use(express.static(DIST, { maxAge: '1h', redirect: false }));
    app.use((_req, res) => res.status(404).sendFile(path.join(DIST, '404.html')));
  }

  app.use((err, _req, res, _next) => {
    if (err instanceof mongoose.Error.ValidationError) {
      const fields = Object.fromEntries(
        Object.entries(err.errors).map(([k, e]) => [k, e.kind === 'required' ? 'This field is required.' : e.message]),
      );
      return res.status(400).json({ error: 'Please check the highlighted fields.', fields });
    }
    if (err instanceof multer.MulterError) {
      const error = err.code === 'LIMIT_FILE_SIZE' ? 'Resume must be smaller than 5 MB.' : 'That upload was not accepted.';
      return res.status(400).json({ error, fields: { resume: error } });
    }
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Something went wrong on our side. Please try again.' : 'Bad request' });
  });
  return app;
}
