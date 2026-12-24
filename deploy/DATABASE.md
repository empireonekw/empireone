# MongoDB for the EmpireOne site

For whoever sets up the database on the Contabo server. The site needs one database and one user.

## 1. MongoDB on the server

Use MongoDB 7 or 8. Create your own admin user first. Then, in `/etc/mongod.conf`, keep MongoDB private to the server and make it ask for a password:

```yaml
net:
  port: 27017
  bindIp: 127.0.0.1
security:
  authorization: enabled
```

```bash
sudo systemctl restart mongod
```

Do not open port 27017 in the firewall. The site runs on the same server and connects through `127.0.0.1`.

## 2. A user for the site

Make a password from letters and numbers only, so it works inside a connection string:

```bash
openssl rand -hex 24
```

Sign in with `mongosh` as your admin user, then run:

```js
use empireone
db.createUser({ user: 'empireone', pwd: passwordPrompt(), roles: [{ role: 'readWrite', db: 'empireone' }] })
```

This user can only read and write the `empireone` database. The site creates its collections by itself.

## 3. The connection string

```
mongodb://empireone:PASSWORD@127.0.0.1:27017/empireone
```

The first `./deploy/deploy.sh root@SERVER_IP` asks for it and saves it in `/opt/empireone/.env` on the server. To change it later, edit `MONGODB_URI` in that file and run the deploy command again. Do not send it in chat or put it in the code.

If MongoDB is on another server or on Atlas, use that connection string instead. It must use TLS, and only the site's server should be allowed to connect.

## What is stored

| Collection | Content |
| --- | --- |
| `messages` | Contact form messages |
| `applications` | Job applications |
| `resumes.files`, `resumes.chunks` | The resume files, up to 5 MB each |

These hold names, phone numbers and resumes, so back up the `empireone` database every day and keep a copy away from this server:

```bash
mongodump --uri="CONNECTION_STRING" --gzip --archive=empireone-backup.gz
```
