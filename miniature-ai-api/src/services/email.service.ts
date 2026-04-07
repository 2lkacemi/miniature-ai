import nodemailer from "nodemailer";

function createTransport() {
  return nodemailer.createTransport({
    host: process.env["SMTP_HOST"],
    port: Number(process.env["SMTP_PORT"] ?? 587),
    auth: {
      user: process.env["SMTP_USER"],
      pass: process.env["SMTP_PASS"],
    },
  });
}

const FROM = process.env["EMAIL_FROM"] ?? "Miniature.ai <noreply@miniature.ai>";
const FRONTEND_URL = process.env["FRONTEND_URL"] ?? "http://localhost:3000";

export const emailService = {
  async sendWelcome(to: string, name: string): Promise<void> {
    if (!process.env["SMTP_HOST"]) return;
    const transport = createTransport();
    await transport.sendMail({
      from: FROM,
      to,
      subject: "Bienvenue sur Miniature.ai",
      html: `<p>Bonjour ${name},</p><p>Votre compte a été créé avec succès.</p>`,
    });
  },

  async sendPasswordReset(to: string, token: string): Promise<void> {
    if (!process.env["SMTP_HOST"]) return;
    const transport = createTransport();
    const link = `${FRONTEND_URL}/reset-password?token=${token}`;
    await transport.sendMail({
      from: FROM,
      to,
      subject: "Réinitialisation de mot de passe — Miniature.ai",
      html: `<p>Cliquez sur ce lien pour réinitialiser votre mot de passe (valide 1h) :</p><p><a href="${link}">${link}</a></p>`,
    });
  },
};
