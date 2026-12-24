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

## Put it online (Contabo VPS)

You need a Contabo VPS or VDS running Ubuntu or Debian, and its IP address and root password from Contabo's email.

First set up MongoDB on the server with [deploy/DATABASE.md](deploy/DATABASE.md). Then run this from your computer:

```bash
./deploy/deploy.sh root@YOUR_SERVER_IP
```

The first run asks for the MongoDB connection string and saves it in `/opt/empireone/.env` on the server. It installs Docker if needed and starts the site. It does not touch other sites or databases on the server. Run the same command again to publish changes.

Then, in Cloudflare, point the `A` records for `empireone.pk` and `www` at the server's IP, set to "DNS only".

The live inbox password is `ADMIN_TOKEN` in `/opt/empireone/.env` on the server.

## Tests

```bash
npm test
```
