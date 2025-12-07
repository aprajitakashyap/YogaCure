require('dotenv').config();

const requiredKeys = [
    'SMTP_HOST',
    'SMTP_PORT',
    'SMTP_USER',
    'SMTP_PASS',
    'FRONTEND_URL',
    'MONGO_URI',
    'JWT_SECRET'
];

console.log('--- Environment Variable Verification ---');
let missing = false;

requiredKeys.forEach(key => {
    if (!process.env[key]) {
        console.error(`❌ Missing: ${key}`);
        missing = true;
    } else {
        if (key.includes('PASS') || key.includes('SECRET')) {
            console.log(`✅ ${key}: [REDACTED]`);
        } else {
            console.log(`✅ ${key}: ${process.env[key]}`);
        }
    }
});

if (missing) {
    console.error('\n⚠️ Some environment variables are missing. Please check your .env file.');
    process.exit(1);
} else {
    console.log('\n✅ All required environment variables are present.');
    process.exit(0);
}
