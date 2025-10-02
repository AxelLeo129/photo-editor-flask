/**
 * @module routes/mail
 * @description
 * Define la ruta para el envío de correos electrónicos con adjuntos.
 */

const express = require('express');
const router = express.Router();
const mailController = require('../controllers/mail.controller');

/**
 * @typedef {Object} Attachment
 * @property {string} url       - URL pública del archivo a adjuntar.
 * @property {string} name      - Nombre de archivo que se mostrará en el correo.
 * @property {string} type      - MIME type del adjunto (por ejemplo, "image/png" o "video/mp4").
 */

/**
 * @typedef {Object} SendMailRequest
 * @property {string} toEmail       - Dirección de correo destino.
 * @property {Attachment[]} media   - Array de objetos con los archivos a adjuntar.
 */

/**
 * @typedef {Object} ErrorResponse
 * @property {string} error  - Mensaje de error.
 */

/**
 * @typedef {Object} SuccessResponse
 * @property {string} message  - Mensaje de confirmación de envío.
 */

/**
 * @name POST /
 * @route {POST} /send-email
 * @summary Envía un correo electrónico con uno o varios archivos adjuntos.
 *
 * @param {Express.Request<{}, {}, SendMailRequest>} req
 *   - `toEmail`: correo del destinatario.
 *   - `media`: lista de attachments con sus propiedades.
 *
 * @param {Express.Response<SuccessResponse | ErrorResponse>} res
 * @returns {200<SuccessResponse>} Cuando el correo se envía con éxito.
 * @returns {400<ErrorResponse>} Si faltan parámetros en la petición.
 * @returns {500<ErrorResponse>} En caso de error interno al enviar el correo.
 */
router.post('/', mailController.sendMail);

module.exports = router;