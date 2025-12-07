const User = require('../models/User');
const Routine = require('../models/Routine');
const Progress = require('../models/Progress');
const { sendReminderEmail } = require('./emailService');

// Send routine reminders
const sendRoutineReminders = async () => {
  try {
    // Get users with active routines and reminder preferences enabled
    const users = await User.find({
      'reminderPreferences.routineReminders': true,
      'reminderPreferences.emailReminders': true,
      emailVerified: true,
    });

    for (const user of users) {
      // Get user's active routines with schedules
      const routines = await Routine.find({
        user: user._id,
        isActive: true,
        schedule: { $exists: true, $ne: null },
      });

      const today = new Date();
      const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });
      const currentHour = today.getHours();

      for (const routine of routines) {
        if (routine.schedule && routine.schedule.days && routine.schedule.days.includes(dayName)) {
          // Check if reminder time matches (within 1 hour window)
          if (routine.schedule.time) {
            const [hours, minutes] = routine.schedule.time.split(':').map(Number);
            const reminderHour = hours;
            
            // Send reminder 1 hour before or at the scheduled time
            if (currentHour === reminderHour || currentHour === reminderHour - 1) {
              // Check if user already logged progress today for this routine
              const todayStart = new Date(today);
              todayStart.setHours(0, 0, 0, 0);
              const todayEnd = new Date(today);
              todayEnd.setHours(23, 59, 59, 999);

              const todayProgress = await Progress.findOne({
                user: user._id,
                routine: routine._id,
                date: { $gte: todayStart, $lte: todayEnd },
              });

              // Only send if no progress logged today
              if (!todayProgress) {
                await sendReminderEmail(
                  user.email,
                  user.name,
                  'routine',
                  {
                    routineTitle: routine.title,
                    routineId: routine._id,
                  }
                );
              }
            }
          }
        }
      }
    }

    console.log('Routine reminders sent');
  } catch (error) {
    console.error('Error sending routine reminders:', error);
  }
};

// Send progress logging reminders
const sendProgressReminders = async () => {
  try {
    // Get users who haven't logged progress in 3 days
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const users = await User.find({
      'reminderPreferences.progressReminders': true,
      'reminderPreferences.emailReminders': true,
      emailVerified: true,
    });

    for (const user of users) {
      const recentProgress = await Progress.findOne({
        user: user._id,
        date: { $gte: threeDaysAgo },
      });

      // If no recent progress, send reminder
      if (!recentProgress) {
        await sendReminderEmail(
          user.email,
          user.name,
          'progress',
          {}
        );
      }
    }

    console.log('Progress reminders sent');
  } catch (error) {
    console.error('Error sending progress reminders:', error);
  }
};

// Update user reminder preferences
const updateReminderPreferences = async (userId, preferences) => {
  try {
    await User.findByIdAndUpdate(userId, {
      $set: {
        reminderPreferences: preferences,
      },
    });
    return true;
  } catch (error) {
    console.error('Error updating reminder preferences:', error);
    return false;
  }
};

module.exports = {
  sendRoutineReminders,
  sendProgressReminders,
  updateReminderPreferences,
};

