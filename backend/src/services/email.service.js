
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOtpEmail(email, otp) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM || 'PrepWise AI <onboarding@resend.dev>';

    if (!apiKey) {
        throw new Error('RESEND_API_KEY is not configured.');
    }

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

    const { data, error } = await resend.emails.send({
        from,
        to: [email],
        subject: 'Your PrepWise AI verification code',
        text: `Your PrepWise AI verification code is ${otp}. It expires in 5 minutes.`,
        html,
    });

    if (error) {
        console.error('Resend OTP delivery failed:', error);
        throw new Error(`OTP email delivery failed: ${error.message}`);
    }

    console.log('OTP email accepted by Resend:', data?.id);

    return {
        success: true,
        messageId: data?.id,
    };
}
