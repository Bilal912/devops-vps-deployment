module.exports = {
  apps: [{
    name: 'vps-demo',
    script: './app/server.mjs',
    instances: 1,
    exec_mode: 'fork',
    env: { NODE_ENV: 'production', HOST: '127.0.0.1', PORT: '3000' },
    max_memory_restart: '256M',
    kill_timeout: 10000
  }]
};
