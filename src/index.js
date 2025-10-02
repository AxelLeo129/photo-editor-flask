/**
 * @module src/index
 * @description
 * Punto de entrada de la aplicación Express que configura CORS, parseo de JSON
 * y monta las rutas para generación de vídeo y envío de correos.
 */
require('dotenv').config();
const express = require('express');
const cors = require("cors");
const videoRoutes = require('../src/routes/video.routes');
const mailRoutes = require('../src/routes/mail.routes');

const app = express();

/**
 * Configuración de CORS para permitir peticiones desde el frontend.
 * @see https://expressjs.com/es/4x/api.html#cors
 */
app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

/**
 * Middleware para parsear el cuerpo de las peticiones como JSON.
 * @see https://expressjs.com/es/4x/api.html#express.json
 */
app.use(express.json());

/**
 * Rutas dedicadas a la generación de vídeo mediante IA.
 * @route POST /generate-video
 */
app.use('/generate-video', videoRoutes);

/**
 * Rutas dedicadas al envío de correos electrónicos con adjuntos.
 * @route POST /send-email
 */
app.use('/send-email', mailRoutes);

/**
 * Arranca el servidor en el puerto definido por la variable de entorno PORT o 3000 por defecto.
 * @listens PORT
 * @example
 * // Iniciar servidor:
 * //   PORT=4000 node src/index.js
 */
app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
});
