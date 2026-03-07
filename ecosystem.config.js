module.exports = [
  {
    name: "echogoats",
    script: "node_modules/next/dist/bin/next",
    args: "start -p 3000 -H 0.0.0.0",
    cwd: "/var/www/echogoats.com",
    exec_mode: "cluster",
    instances: 4,
    autorestart: true,
    watch: false,
    max_memory_restart: "500M",
    env_file: ".env.production",
    error_file: "/home/echogoats/.pm2/echogoats-error.log",
    out_file: "/home/echogoats/.pm2/echogoats-out.log",
    log_date_format: "YYYY-MM-DD HH:mm:ss Z",
    merge_logs: true,
  },
];
