// src/config/queue.js
require('dotenv').config();
const { URL } = require('url');
const Queue = require('bull');

const parsed = new URL(process.env.REDIS_URL);

/**
 * Configuraciones de Redis Local
 */
const redisOpts = {
  host: parsed.hostname,
  port: Number(parsed.port),
  password: parsed.password,
  username: parsed.username,
  tls: { rejectUnauthorized: false },
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  retryStrategy(times) {
    return Math.min(times * 50, 2000);
  },
  connectTimeout: 10000,
};

/**
 * Configuraciones de Redis Producción
 */
// const redisOpts = {
//   host: parsed.hostname,
//   port: Number(parsed.port),
//   maxRetriesPerRequest: null,
//   enableReadyCheck: false,
//   retryStrategy(times) {
//     return Math.min(times * 50, 2000);
//   },
//   connectTimeout: 10000,
// };


/**
 * Cola de trabajos para generación de vídeo.
 * Se conecta a Redis con las opciones definidas.
 * @type {import('bull').Queue}
 */
const generateQueue = new Queue('generate-image', { redis: redisOpts, limiter: { max: 1, duration: 4000 }});

generateQueue.on('ready', () =>
  console.log('🟢 Queue conectada a Redis:', redisUrl)
);
generateQueue.on('error', err =>
  console.error('🔴 Queue Error:', err)
);

module.exports = generateQueue;
