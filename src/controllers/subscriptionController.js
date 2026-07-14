const prisma = require("../config/prisma");

// POST /api/subscriptions
async function createSubscription(req, res) {
  try {
    const { garageId } = req.user;
    const { plan, durationDays } = req.body;

    if (!plan) return res.status(400).json({ error: "plan is required" });

    const days = durationDays || 30;
    const endsAt = new Date();
    endsAt.setDate(endsAt.getDate() + days);

    const subscription = await prisma.subscription.create({
      data: { garageId, plan, status: "ACTIVE", endsAt },
    });

    // activate the garage once a real subscription starts
    await prisma.garage.update({
      where: { id: garageId },
      data: { status: "ACTIVE" },
    });

    return res.status(201).json({ subscription });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create subscription" });
  }
}

// GET /api/subscriptions
async function getSubscriptions(req, res) {
  try {
    const { garageId } = req.user;
    const subscriptions = await prisma.subscription.findMany({
      where: { garageId },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ subscriptions });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch subscriptions" });
  }
}

module.exports = { createSubscription, getSubscriptions };