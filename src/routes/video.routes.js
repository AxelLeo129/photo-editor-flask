/**
 * @module routes/video
 * @description
 * Define las rutas relacionadas con la generación de vídeo mediante IA.
 */

const express = require('express');
const router = express.Router();
const generateQueue = require('../config/queue')

/**
 * @typedef {Object} GenerateVideoRequest
 * @property {string} imageUrl - URL de la imagen base para el pipeline de IA.
 * @property {string} team - Identificador del equipo (ej. 'im', 'psg') para personalizar el prompt.
 */

/**
 * @typedef {Object} EnqueueResponse
 * @property {string} message - Mensaje de confirmación de encolado.
 * @property {string|number} jobId - Identificador único del trabajo en la cola.
 */

/**
 * @name POST /
 * @route {POST} /generate-image
 * @summary Encola un trabajo para generar vídeo a partir de una imagen y devuelve inmediatamente un jobId.
 * @param {Express.Request<{}, {}, GenerateVideoRequest>} req - Objeto de petición Express con el cuerpo validado.
 * @param {Express.Response<EnqueueResponse>} res - Objeto de respuesta Express.
 * @returns {202<EnqueueResponse>} Si la tarea se encoló correctamente.
 * @returns {400<{ error: string }>} Si falta `imageUrl` o `team` en el cuerpo de la petición.
 * @throws {Error} Para cualquier fallo interno, enviado como 500 en el controlador.
 */
router.post('/', async (req, res) => {
    const { imageUrl, team, phone } = req.body;
    if (!imageUrl) return res.status(400).json({ error: "Falta imageUrl" });
    if (!team) return res.status(400).json({ error: "Falta team" });
    if (!phone) return res.status(400).json({ error: "Falta team" });

    const phoneFormated = `+502${phone}`;

    // Agrega el job y responde inmediatamente
    const job = await generateQueue.add({ imageUrl, team, phone: phoneFormated }, { delay: 4000, attempts: 3, backoff: { type: 'fixed', delay: 5000 }});
    res.status(202).json({ message: 'Tarea encolada', jobId: job.id });
});

module.exports = router;