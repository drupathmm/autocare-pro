const prisma = require("../config/prisma");

// POST /api/notifications
async function createNotification(req, res) {
  try {
    const { garageId } = req.user;
    const { type, recipient, subject, message } = req.body;

    if (!type || !recipient || !message) {
      return res.status(400).json({ error: "type, recipient, message are required" });
    }

    const notification = await prisma.notification.create({
      data: { garageId, type, recipient, subject, message, sentAt: new Date() },
    });

    return res.status(201).json({ notification });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create notification" });
  }
}

// GET /api/notifications
async function getNotifications(req, res) {
  try {
    const { garageId } = req.user;
    const notifications = await prisma.notification.findMany({
      where: { garageId },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ notifications });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch notifications" });
  }
}

module.exports = { createNotification, getNotifications };