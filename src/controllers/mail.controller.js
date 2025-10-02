const nodemailer = require("nodemailer");

/**
 * Endpoint HTTP para enviar un correo electrónico con adjuntos.
 * 
 * Esta función espera un cuerpo con la dirección de correo (`toEmail`) y un arreglo de medios (`media`)
 * que contengan archivos ya disponibles públicamente (URL).
 * 
 * Método: POST
 * Endpoint: /send-email
 */
exports.sendMail = async (req, res) => {
    try {

        const { toEmail, media } = req.body;
        if (!toEmail || !media) {
            return res.status(400).json({ error: "Faltan parámetros requeridos" });
        }

        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            secure: false,
            auth: {
                user: process.env.FROM_EMAIL,
                pass: process.env.EMAIL_PASSWORD,
            },
        });

        const mailOptions = {
            from: "finalheineken@gmail.com",
            to: toEmail,
            subject: "Vive La Final con Heineken 🎉",
            text: `¡Gracias por registrarte! Adjuntamos tu invitación.`,
            attachments: media.map((item) => ({
                path: item.url,
                filename: item.name,
                contentType: item.type,
            })),
        };

        await transporter.sendMail(mailOptions);

        return res.status(200).json({ message: "Email enviado con éxito" });
    } catch (err) {
        console.log(err);
        console.error("🔥 Error enviando el email:", err.message || err);
        return res.status(500).json({ error: err.message || "Error interno" });
    }
};