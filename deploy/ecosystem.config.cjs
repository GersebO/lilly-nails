// Procesos PM2 de lilly.nails.05. Los lanza deploy/deploy.sh.
const path = require('path')
const root = path.resolve(__dirname, '..')

module.exports = {
  apps: [
    {
      name: 'lilly-api',
      cwd: path.join(root, 'api'), // dotenv lee la configuración de api/ desde aquí
      script: 'dist/server.js',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '700M', // procesar una foto grande de iPhone sube el consumo un momento
      kill_timeout: 30000,
    },
    {
      name: 'lilly-web',
      cwd: path.join(root, 'build', 'web'), // lo arma deploy.sh
      script: 'server.js',
      env: { NODE_ENV: 'production', HOSTNAME: '127.0.0.1', PORT: '3030' },
      max_memory_restart: '500M',
    },
  ],
}
