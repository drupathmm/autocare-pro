const prisma = require("../config/prisma");

// GET /api/reports/revenue
async function getRevenueReport(req, res) {
  try {
    const { garageId } = req.user;

    const invoices = await prisma.invoice.findMany({
      where: { branch: { garageId } },
    });

    const totalInvoiced = invoices.reduce((sum, i) => sum + Number(i.totalAmount), 0);
    const totalCollected = invoices.reduce((sum, i) => sum + Number(i.paidAmount), 0);
    const totalOutstanding = totalInvoiced - totalCollected;

    return res.json({
      totalInvoiced,
      totalCollected,
      totalOutstanding,
      invoiceCount: invoices.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to generate revenue report" });
  }
}

// GET /api/reports/job-cards-summary
async function getJobCardsSummary(req, res) {
  try {
    const { garageId } = req.user;

    const jobCards = await prisma.jobCard.findMany({
      where: { branch: { garageId } },
    });

    const summary = {};
    for (const jc of jobCards) {
      summary[jc.status] = (summary[jc.status] || 0) + 1;
    }

    return res.json({ total: jobCards.length, byStatus: summary });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to generate job card summary" });
  }
}

module.exports = { getRevenueReport, getJobCardsSummary };