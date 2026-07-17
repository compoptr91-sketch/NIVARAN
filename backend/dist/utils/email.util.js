import { Resend } from 'resend';
import { config } from '../config/env.js';
let resend = null;
try {
    if (config.RESEND_API_KEY && config.RESEND_API_KEY !== 're_dummy-resend-key') {
        resend = new Resend(config.RESEND_API_KEY);
    }
}
catch (error) {
    console.warn('⚠️ Resend failed to initialize. Falling back to Console Logger.');
}
export const sendOtpEmail = async (email, otp, purpose) => {
    const subject = purpose === 'signup'
        ? 'Verify Your NIVARAN Account'
        : 'Reset Your NIVARAN Password';
    const textContent = `Your 6-digit OTP code for NIVARAN is: ${otp}. It is valid for 5 minutes.`;
    console.log(`✉️ [OTP OUTBOX] To: ${email} | Subject: ${subject} | Code: ${otp}`);
    if (resend) {
        try {
            await resend.emails.send({
                from: config.EMAIL_FROM,
                to: email,
                subject: subject,
                text: textContent,
            });
            console.log(`✅ Email successfully queued with Resend to ${email}`);
        }
        catch (error) {
            console.error('❌ Failed to send email via Resend API:', error);
        }
    }
};
