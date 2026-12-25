// PM2 process file for the production server (see DEPLOYMENT.md).
//   pm2 start ecosystem.config.cjs      first start
//   pm2 reload wedinvitation            after a new build: restarts one copy at a time
// Secrets are not here: Next.js reads them from .env.local in this folder.
module.exports = {
  apps: [
    {
      name: "wedinvitation",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      // only nginx talks to the app
      args: "start -H 127.0.0.1 -p 3000",
      // one copy per CPU core, sharing port 3000
      exec_mode: "cluster",
      instances: "max",
      // restart a copy that grows past this (a leak would otherwise eat the server)
      max_memory_restart: "600M",
      // give in-flight requests time to finish on reload
      kill_timeout: 8000,
      // don't restart-loop forever if the app can't start
      min_uptime: "20s",
      max_restarts: 10,
      exp_backoff_restart_delay: 200,
      time: true,
      env: {
        NODE_ENV: "production",
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  ],
};
