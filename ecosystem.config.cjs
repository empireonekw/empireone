/**
 * PM2 config for empireone.pk. Its own app name and port (PORT in server/.env, picked by scripts/server/setup.sh), so it
 * never touches the other sites on the server. Visitors reach it through Cloudflare and nginx.
 *
 *   pm2 logs empireone-pk          # live logs
 */
module.exports = {
  apps: [
    {
      name: 'empireone-pk',
      cwd: __dirname,
      script: 'server/src/index.js',
      node_args: '--max-old-space-size=512',
      exec_mode: 'fork',
      instances: 1,
      autorestart: true,
      max_memory_restart: '768M',
      exp_backoff_restart_delay: 200,
      kill_timeout: 8000,
      merge_logs: true,
      time: true,
      env: { NODE_ENV: 'production', HOST: '127.0.0.1' },
    },
  ],
};
