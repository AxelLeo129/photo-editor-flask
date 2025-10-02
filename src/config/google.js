/**
 * @module config/google
 * @description
 * Inicializa y exporta una instancia configurada de GoogleGenAI para interactuar
 * con la API de Generative AI de Google.
 */
const { GoogleGenAI } = require("@google/genai");

/**
 * Fabrica un cliente de GoogleGenAI con la clave que reciba.
 * @param {string} apiKey
 * @returns {GoogleGenAI}
 */
function createGoogleGenAI(apiKey) {
    return new GoogleGenAI({ apiKey });
}

module.exports = { createGoogleGenAI };