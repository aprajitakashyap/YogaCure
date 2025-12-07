const cron = require('node-cron');
const { sendRoutineReminders, sendProgressReminders } = require('../services/reminderService');
const Subscription = require('../models/Subscription');

// Run routine reminders every hour
cron.schedule('0 * * * *', async () => {
  console.log('Running routine reminders job...');
  await sendRoutineReminders();
});

// Run progress reminders daily at 9 AM
cron.schedule('0 9 * * *', async () => {
  console.log('Running progress reminders job...');
  await sendProgressReminders();
});

// Check and expire subscriptions daily at midnight
cron.schedule('0 0 * * *', async () => {
  console.log('Running subscription expiration check...');
  try {
    const expiredSubscriptions = await Subscription.find({
      status: 'active',
      endDate: { $lt: new Date() },
      plan: { $ne: 'free' },
    });

    for (const subscription of expiredSubscriptions) {
      subscription.status = 'expired';
      await subscription.save();
      console.log(`Expired subscription for user: ${subscription.user}`);
    }

    console.log(`Expired ${expiredSubscriptions.length} subscriptions`);
  } catch (error) {
    console.error('Error checking subscription expiration:', error);
  }
});

// Auto-renew subscriptions (if enabled) - run daily at 1 AM
cron.schedule('0 1 * * *', async () => {
  console.log('Running subscription auto-renewal check...');
  try {
    const subscriptionsToRenew = await Subscription.find({
      status: 'active',
      autoRenew: true,
      endDate: { $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }, // Renew 7 days before expiry
      plan: { $ne: 'free' },
    });

    // Note: In production, you would create a new payment order here
    // For now, we'll just log it
    console.log(`Found ${subscriptionsToRenew.length} subscriptions to renew`);
  } catch (error) {
    console.error('Error checking subscription renewal:', error);
  }
});

console.log('Scheduled jobs initialized');

