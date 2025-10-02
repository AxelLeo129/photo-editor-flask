/**
 * @file Worker para procesamiento de la cola "generate-image"
 * @description
 * Este módulo inicializa el consumidor de la cola Bull y procesa cada job
 * invocando el servicio de generación y subida de vídeo mediante IA.
 */

require('dotenv').config();

const generateQueue = require('../config/queue');
const { generateAndUploadVideo } = require('../services/videoService');

console.log('🚀 Worker iniciado, a la escucha de jobs en generate-image');

const googleKeys = process.env.GOOGLE_API_KEYS.split(',');
const openaiKeys = (process.env.OPEN_AI_API_KEYS || '').split(',');

/**
 * Función que procesa cada trabajo encolado.
 * 
 * @async
 * @function
 * @param {import('bull').Job<Object>} job - Objeto de trabajo de Bull que contiene los datos para procesar.
 * @param {Object} job.data - Datos enviados al encolar el job.
 * @param {string} job.data.imageUrl - URL de la imagen base para generar el vídeo.
 * @param {string} job.data.team - Identificador del equipo para personalizar el prompt de IA.
 * @param {string} [job.data.phone] - Número de teléfono para envío por WhatsApp (opcional).
 * @returns {Promise<string>} URL pública del vídeo subido a Firebase Storage.
 * @throws Lanzará una excepción si falla cualquiera de los pasos del pipeline,
 *        lo cual marcará el job como 'failed' en la cola.
 */
generateQueue.process(async (job) => {
    console.log(`🔄 Procesando job ${job.id}`, job.data);
    try {
        const gIdx = Number(job.id) % googleKeys.length;
        const googleApiKey = googleKeys[gIdx];

        const oIdx = Number(job.id) % openaiKeys.length;
        const openaiApiKey = openaiKeys[oIdx];

        const videoUrl = await generateAndUploadVideo(job.data.imageUrl, job.data.team, job.data.phone, job.id, googleApiKey, openaiApiKey);
        console.log(`✅ Job ${job.id} completado:`, videoUrl);
        return videoUrl;
    } catch (err) {
        console.error(`❌ Job ${job.id} falló:`, err);
        throw err;
    }
});