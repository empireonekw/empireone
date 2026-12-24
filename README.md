# EmpireOne website

React + Three.js + GSAP front end, Express API, MongoDB database.

## Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:5173. Without a `MONGODB_URI`, development uses a private local MongoDB (data in `server/.data`).

## Edit content

| What | File |
| --- | --- |
| Phone, email, home page text, stats, projects, job roles | `client/src/content.js` |
| Service pages | `client/src/content/services.js` |
| Course pages | `client/src/content/courses.js` |
| CEO and team pages | `client/src/content/team.js` |
| Google rating and reviews | `client/src/content/reviews.js` |
| Questions on the home, Services and Courses pages | `client/src/content/faqs.js` |

Each service, course and person is one entry with its own Google title and description. Add an entry and the page, its links and its line in the sitemap are made for you. The build stops if two pages share a title, or if a title or description is too long for Google.

Any button with `data-popup="contact"` or `data-popup="resume"` opens that form in a popup.

Pictures go in `client/public/img` as WebP. `npm run dev` and `npm run build` make the small copies phones use (`client/public/img/sm`). Visitors' browsers keep pictures for 30 days, so give a changed picture a new file name. The cards shown when a link is shared are in `client/public/share` (1200 x 630 JPG).

To add a team member: put a cutout photo (transparent PNG or WebP) in `client/public/img`, then set `name` and `photo` for that person in `team`.

## Read messages and resumes

Open `/admin` and enter the `ADMIN_TOKEN`. In development it is in `server/.env`.

## Put it online

The live site runs on our server with PM2, nginx and the server's own MongoDB, behind Cloudflare.

Commit your changes, then run this on your computer:

```bash
npm run deploy
```

It sends your commits to GitHub and updates the live site. The first run also sets up the database, the settings, nginx and the start after a reboot. If a new version does not come up, the previous one is put back.

It needs two files in this folder, which stay on your computer (git ignores them):

- `.deploy-host`: the server login, for example `root@203.0.113.5`
- `.env.local`: `ADMIN_TOKEN=...`, the password for `/admin` (16 characters or more). Without it the server makes a random one.

You can also update from a terminal on the server:

```bash
bash /www/wwwroot/empireone.pk/scripts/deploy.sh
```

In Cloudflare, point the `A` record `@` at the server's IP and the `CNAME` `www` at `empireone.pk`, both proxied (orange cloud), with SSL/TLS mode "Full".

The live settings are in `/www/wwwroot/empireone.pk/server/.env` on the server. Never commit passwords: this repository is public.

The `deploy` folder, `Dockerfile` and `compose.yml` are for a separate server with Docker. Do not use them on the live server.

## Tests

```bash
npm test
```
