import emailjs from '@emailjs/browser';

// ⚠️ SUBSTITUA PELAS SUAS CHAVES DO EMAILJS AQUI:
const SERVICE_ID = 'service_cxy1m5h'; // Ex: service_x9s8d7f
const TEMPLATE_ID = 'template_b59fjfo'; // Ex: template_k3j4h5g
const PUBLIC_KEY = 'QSihNgebvle4IQuSK'; // Ex: W8s7d6f5g4h_KEY

export const sendNotification = async (toName, toEmail, subject, message) => {
  try {
    const templateParams = {
      to_name: toName,
      to_email: toEmail, // O EmailJS precisa que você ative o envio para destinatário dinâmico no painel, ou ele manda só pra você.
      subject: subject,
      message: message,
    };

    const response = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
    console.log('E-mail enviado com sucesso!', response.status, response.text);
    return true;
  } catch (error) {
    console.error('Falha ao enviar e-mail:', error);
    return false; // Não trava o app se o email falhar, só avisa no console
  }
};