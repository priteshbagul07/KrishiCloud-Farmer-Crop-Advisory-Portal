// Name: Pritesh Bagul (123B1D038)
// PM2 process manager config — run on AWS EC2 with: pm2 start ecosystem.config.js

module.exports = {
  apps: [
    {
      name:        'krishicloud-api',
      script:      'server.js',
      instances:   2,           // use 2 CPU cores — supports load balancing
      exec_mode:   'cluster',
      env: {
        NODE_ENV: 'production',
        PORT:     5000,
      },
      error_file:    './logs/error.log',
      out_file:      './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      restart_delay: 5000,
      max_restarts:  10,
      watch:         false,
    },
  ],
};
