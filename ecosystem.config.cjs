module.exports = {
  apps: [
    {
      name: 'career-03-security',
      script: 'server.js',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'production',
        PORT: 3003,
      },
    },
  ],
};
