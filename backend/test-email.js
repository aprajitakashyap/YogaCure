require('dotenv').config();
const { sendPasswordResetEmail } = require('./src/services/emailService');

const testEmail = async () => {
    const email = process.env.SMTP_USER; // Send to self
    if (!email) {
        console.error('SMTP_USER not set, cannot test email.');
        return;
    }

    console.log(`Attempting to send test email to ${email}...`);
    const success = await sendPasswordResetEmail(email, 'test-token-123', 'Test User');

    if (success) {
        console.log('✅ Test email sent successfully!');
    } else {
        console.error('❌ Failed to send test email.');
    }
};

testEmail();
