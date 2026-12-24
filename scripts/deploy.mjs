// npm run deploy: sends your commits to GitHub, then updates the live site over SSH (the first run also sets it up).
// The server address is kept in .deploy-host and the admin password in .env.local. Neither goes to GitHub.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
const REPO = 'https://github.com/empireonekw/empireone.git';
const DIR = '/www/wwwroot/empireone.pk';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
const stop = (message) => {
  console.error(message);
  process.exit(1);
};

const host = read('.deploy-host').trim();
if (!/^[\w.-]+@[\w.:-]+$/.test(host)) stop('Put the server login in a file named .deploy-host, for example: root@203.0.113.5');
if (git('branch', '--show-current') !== 'main') stop('Switch to the main branch first: the live site runs main.');
if (git('status', '--porcelain')) stop('Some changes are not committed yet. Commit them first, then run this again.');

const token = parseEnv(read('.env.local')).ADMIN_TOKEN || '';
if (/['\s]/.test(token)) stop("ADMIN_TOKEN in .env.local can't contain spaces or a ' character.");
if (token && token.length < 16) stop('ADMIN_TOKEN in .env.local is too short. Use at least 16 characters: it protects resumes and phone numbers.');

console.log('==> Sending commits to GitHub');
if (spawnSync('git', ['push', 'origin', 'main'], { stdio: 'inherit' }).status !== 0) stop('GitHub did not accept the push. Nothing was changed on the server.');

console.log(`==> Updating the live site (${token ? 'with' : 'without'} an admin password from .env.local)`);
// The password travels through the encrypted connection's input, so it never shows up in a command line.
const remote = [
  'set -e',
  'export ADMIN_TOKEN_FILE=$(mktemp)',
  "trap 'rm -f $ADMIN_TOKEN_FILE' EXIT",
  'cat > $ADMIN_TOKEN_FILE',
  `[ -d ${DIR}/.git ] || git clone ${REPO} ${DIR}`,
  `bash ${DIR}/scripts/deploy.sh < /dev/null`,
].join('\n');
const { status } = spawnSync('ssh', ['-T', '-o', 'ServerAliveInterval=20', host, remote], { input: token, stdio: ['pipe', 'inherit', 'inherit'] });
process.exit(status ?? 1);
