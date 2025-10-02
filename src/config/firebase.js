/**
 * @module config/firebase
 * @description
 * Inicializa y exporta una instancia configurada de Firebase Admin SDK
 * para acceso a servicios de Firebase, especialmente Storage.
 */

const admin = require("firebase-admin");
const serviceAccount = require('../environments/serviceAccountKey.json');

/**
 * Configuración de Firebase Admin SDK.
 * @typedef {Object} FirebaseInitOptions
 * @property {import('firebase-admin').ServiceAccount} credential - Credenciales de servicio.
 * @property {string} storageBucket - Nombre del bucket de Storage en Firebase.
 */

/**
 * Inicializa la aplicación de Firebase Admin con:
 *  - Credenciales de cuenta de servicio (serviceAccountKey.json).
 *  - Bucket de almacenamiento configurado en la variable de entorno `FB_STORAGE_BUCKET`.
 * 
 * @type {import('firebase-admin').app.App}
 */

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FB_STORAGE_BUCKER
});

module.exports = admin;