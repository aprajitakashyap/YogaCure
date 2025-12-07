// backend/services/razorpayService.js
const Razorpay = require("razorpay");

const createClient = () => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        throw new Error("Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in env");
    }

    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
};

module.exports = {
    createClient,
};
