import { Resend } from 'resend';
import { config } from './index.js';

const resend = new Resend(config.mail.resendApiKey);

export const sendMail = async ({ to, subject, html, attachments }) => {
    try {
        const data = await resend.emails.send({
            from: config.mail.from,
            to: Array.isArray(to) ? to : [to],
            subject,
            html,
            attachments: attachments?.map(att => ({
                filename: att.filename,
                content: att.content,
            })),
        });
        return data;
    } catch (error) {
        console.error('Resend error:', error);
        throw error;
    }
};
