const qs = require('qs');
const axios = require('axios');

/**
 * Envía un video por WhatsApp utilizando la API de UltraMsg.
 *
 * @param {string} phone - Número de teléfono en formato internacional.
 * @param {string} videoURL - URL pública del video a enviar.
 * @param {string} [caption] - Texto que acompaña el video. Tiene un valor por defecto.
 * @returns {Promise<any>} - Promesa que resuelve con la respuesta HTTP del servidor.
 */
async function sendWhatsappVideo(phone, videoURL, caption = '🍻⚽¡La emoción de la Champions llega con Heineken! Súmate al plan más épico del año.') {
    const data = qs.stringify({
        token: process.env.TOKEN,
        to: phone.slice(1),
        video: videoURL,
        caption,
    });

    const config = {
        method: "post",
        url: `https://api.ultramsg.com/${process.env.INSTANCE}/messages/video`,
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        data,
    };

    return await axios(config);
};

// Lista de estilos de arte disponibles
const artStyles = [
    'Graffiti style',
    'Watercolor style',
    'Acrylic painting style'
];

const shirtStyles = {
    "im": "T-shirt with blue and black vertical lines",
    "psg": "Navy blue t-shirt with a red vertical line down the middle"
}

/**
 * Genera un estilo de arte aleatorio.
 */
function getRandomArtStyle() {
    const index = Math.floor(Math.random() * artStyles.length);
    return artStyles[index];
}

module.exports = {
  sendWhatsappVideo,
  shirtStyles,
  getRandomArtStyle
};