const { Notification, User } = require('../models');

/**
 * Send an in-app notification to a specific user.
 * Fails silently so core business flows are never blocked by notification errors.
 */
const notifyUser = async (userId, { type, title, message, metadata = {} }) => {
  try {
    if (!userId) return null;
    return await Notification.create({
      userId,
      type,
      title,
      message,
      metadata,
    });
  } catch (err) {
    console.warn('Notification error (notifyUser):', err.message);
    return null;
  }
};

/**
 * Send an in-app notification to all admin users.
 */
const notifyAdmins = async ({ type, title, message, metadata = {} }) => {
  try {
    const admins = await User.findAll({ where: { role: 'admin' } });
    const created = [];
    for (const admin of admins) {
      const n = await Notification.create({
        userId: admin.id,
        type,
        title,
        message,
        metadata,
      });
      created.push(n);
    }
    return created;
  } catch (err) {
    console.warn('Notification error (notifyAdmins):', err.message);
    return [];
  }
};

module.exports = { notifyUser, notifyAdmins };
