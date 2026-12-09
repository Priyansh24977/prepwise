
import nodemailer from 'nodemailer';

let cachedTransporter;
let cachedSignature;

function getTransporter() {
    const host = process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com';
    const port = Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 587);
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

    if (!host || !user || !pass) {
        const error = new Error(
            'Email is not configured. Add SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS.'
        );
        error.code = 'EMAIL_NOT_CONFIGURED';
        throw error;
    }

    const signature = `${host}:${port}:${user}`;

    if (!cachedTransporter || cachedSignature !== signature) {
        cachedTransporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            family: 4, // Prefer IPv4 instead of IPv6
            auth: {
                user,
                pass,
            },
            connectionTimeout: 20000,
            greetingTimeout: 20000,
            socketTimeout: 30000,
        });

        cachedSignature = signature;
    }

    return cachedTransporter;
}

export async function sendOtpEmail(email, otp) {
    const transporter = getTransporter();

    const from =
        process.env.SMTP_FROM ||
        process.env.EMAIL_FROM ||
        process.env.SMTP_USER ||
        process.env.EMAIL_USER;

    const html = `
      <div style="margin:0;background:#f3f0e8;padding:32px 16px;font-family:Arial,sans-serif;color:#202c2b">
        <div style="max-width:520px;margin:0 auto;background:#fffdf7;border:1px solid #d9d6cc;border-radius:16px;padding:32px">
          <p style="margin:0 0 8px;color:#647c68;font-size:12px;font-weight:bold;letter-spacing:2px">PREPWISE AI</p>
          <h1 style="margin:0 0 12px;font-size:25px">Confirm your email</h1>
          <p style="color:#586461;line-height:1.6">Use this one-time verification code to finish creating your PrepWise account.</p>
          <div style="margin:24px 0;padding:20px;background:#f3f0e8;border-radius:12px;text-align:center;font-size:34px;font-weight:700;letter-spacing:9px;color:#b94e35">${otp}</div>
          <p style="font-size:13px;color:#68736f">This code expires in 5 minutes. If you did not request it, you can ignore this email.</p>
        </div>
      </div>`;

    // Verify SMTP connectivity before sending.
    await transporter.verify();

    const result = await transporter.sendMail({
        from: `PrepWise AI <${from}>`,
        to: email,
        subject: 'Your PrepWise AI verification code',
        text: `Your PrepWise AI verification code is ${otp}. It expires in 5 minutes.`,
        html,
    });

    if (!result.accepted?.length) {
        throw new Error(
            'The email provider did not accept the verification email. Check your SMTP settings.'
        );
    }

    console.log('OTP email sent successfully:', result.messageId);

    return {
        success: true,
        messageId: result.messageId,
    };
}
