const axios = require("axios");
const FormData = require("form-data");
const { Readable } = require("stream");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const { createGoogleGenAI } = require("../config/google");
const admin = require("../config/firebase");
const { getRandomArtStyle, shirtStyles, sendWhatsappVideo } = require("../utils/utilities");

/**
 * Ejecuta todo el pipeline de generación de imagen + vídeo y lo sube a Firebase.
 * @param {string} imageUrl URL de la imagen base
 * @param {string} team Identificador de equipo para prompt
 * @param {string|number} jobId Identificador del job (opcional para logging)
 * @returns {Promise<string>} URL pública del vídeo subido a Firebase
 */
async function generateAndUploadVideo(imageUrl, team, phone, jobId, googleApiKey, openaiApiKey) {
    // 1️⃣ Descarga imagen base y overlay
    console.log("1️⃣ Descarga imagen base y overlay " + jobId)
    const [respImg, overlay] = await Promise.all([
        axios.get(imageUrl, { responseType: "arraybuffer" }),
        fs.promises.readFile(path.join(__dirname, "../assets/logo.png"))
    ]);
    const mimeType = respImg.headers["content-type"];
    const imgBuf = Buffer.from(respImg.data, "binary");
    const imgStream = Readable.from(imgBuf);

    // 2️⃣ Construye prompt y FormData para OpenAI Images Edits
    console.log("2️⃣ Construye prompt y FormData para OpenAI Images Edits " + jobId)
    const artStyle = getRandomArtStyle();
    const shirtStyle = shirtStyles[team];
    const prompt = `${artStyle} football player with ${shirtStyle} lifting the Champions League trophy, stadium lights and crowd in the background. Remember to keep the features of your face, hair and accessories as close as possible and avoid displaying Champions League logos.`;
    console.log(prompt);
    const formData = new FormData();
    formData.append("image", imgStream, { filename: "image.png", contentType: mimeType });
    formData.append("prompt", prompt);
    formData.append("model", "gpt-image-1");

    const aiResp = await axios.post(
        "https://api.openai.com/v1/images/edits",
        formData,
        {
            headers: { ...formData.getHeaders(), Authorization: `Bearer ${openaiApiKey}` },
            maxBodyLength: Infinity
        }
    );
    const b64 = aiResp.data.data?.[0]?.b64_json;
    if (!b64) throw new Error('No se recibió imagen en base64 desde OpenAI');

    // 3️⃣ Superponer logo con Sharp
    console.log("3️⃣ Superponer logo con Sharp " + jobId)
    const outBuf = Buffer.from(b64, "base64");
    const meta = await sharp(outBuf).metadata();
    const overlayMeta = await sharp(overlay).metadata();
    const top = meta.height - overlayMeta.height;
    const left = Math.round((meta.width - overlayMeta.width) / 2);
    const compBuf = await sharp(outBuf)
        .composite([{ input: overlay, top, left }])
        .png()
        .toBuffer();

    // 4️⃣ Generar vídeo con Google GenAI
    console.log("4️⃣ Generar vídeo con Google GenAI " + jobId)
    const aiClient = createGoogleGenAI(googleApiKey);
    let op = await aiClient.models.generateVideos({
        model: 'veo-2.0-generate-001',
        prompt: 'Gentle organic motion within the frame; static camera, no zoom or pan.',
        image: { imageBytes: compBuf.toString('base64'), mimeType: 'image/png' },
        config: { aspectRatio: '9:16', numberOfVideos: 1 },
        negativePrompt: 'zoom, pan, tracking shot, close-up, dolly in, modify person'
    });
    // polling
    let delay = 10000;
    while (!op.done) {
        await new Promise(r => setTimeout(r, delay));
        op = await aiClient.operations.getVideosOperation({ operation: op });
        delay = Math.min(delay * 1.5, 30000);
    }
    if (!op.response?.generatedVideos?.length) throw new Error('No se generó video');

    const videoUri = op.response.generatedVideos[0].video.uri + `&key=${googleApiKey}`;
    const videoResponse = await axios.get(videoUri, { responseType: 'arraybuffer' });
    const videoBuffer = Buffer.from(videoResponse.data, 'binary');

    // 5️⃣ Subir video a Firebase Storage
    console.log("5️⃣ Subir video a Firebase Storage " + jobId)
    const bucket = admin.storage().bucket();
    const fileName = `videos/${Date.now()}-${jobId}.mp4`;
    const file = bucket.file(fileName);
    await file.save(videoBuffer, { metadata: { contentType: 'video/mp4' } });
    await file.makePublic();

    const video = `https://storage.googleapis.com/${bucket.name}/${fileName}`;

    //Enviar video por Whatsapp
    console.log('Enviar video por Whatsapp ' + jobId);
    sendWhatsappVideo(phone, `https://storage.googleapis.com/${bucket.name}/${fileName}`);

    return video;
}

module.exports = { generateAndUploadVideo };