
export async function sendOtpEmail(email, otp) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || 'PrepWise AI';

  if (!apiKey || !senderEmail) {
    throw new Error('Brevo email configuration is missing.');
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: [{ email }],
      subject: 'Your PrepWise AI verification code',
      textContent: `Your PrepWise AI verification code is ${otp}. It expires in 5 minutes.`,
      htmlContent: `
        <div style="font-family:Arial,sans-serif;padding:24px">
          <h2>PrepWise AI</h2>
          <p>Your email verification code is:</p>
          <h1 style="letter-spacing:8px">${otp}</h1>
          <p>This code expires in 5 minutes.</p>
          <p>If you did not request this code, ignore this email.</p>
        </div>
      `,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    console.error('Brevo email error:', result);
    throw new Error(
      result.message || 'Failed to send verification email.'
    );
  }

  return {
    success: true,
    messageId: result.messageId,
  };
}
