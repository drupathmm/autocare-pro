const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");
const { signAccessToken, signRefreshToken } = require("../utils/token");

// POST /api/auth/register-garage
async function registerGarage(req, res) {
  try {
    const { garageName, garageEmail, ownerName, ownerEmail, password } = req.body;

    if (!garageName || !garageEmail || !ownerName || !ownerEmail || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingGarage = await prisma.garage.findUnique({ where: { email: garageEmail } });
    if (existingGarage) {
      return res.status(409).json({ error: "Garage with this email already exists" });
    }

    const existingStaff = await prisma.staff.findUnique({ where: { email: ownerEmail } });
    if (existingStaff) {
      return res.status(409).json({ error: "Owner email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const garage = await prisma.garage.create({
      data: {
        name: garageName,
        email: garageEmail,
        status: "PENDING_VERIFICATION",
        staff: {
          create: {
            name: ownerName,
            email: ownerEmail,
            password: hashedPassword,
            role: "OWNER",
          },
        },
      },
      include: { staff: true },
    });

    return res.status(201).json({
      message: "Garage registered. Please verify your email to continue.",
      garageId: garage.id,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Registration failed" });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const staff = await prisma.staff.findUnique({ where: { email } });
    if (!staff) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const validPassword = await bcrypt.compare(password, staff.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const payload = { staffId: staff.id, garageId: staff.garageId, role: staff.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    return res.json({
      accessToken,
      refreshToken,
      staff: { id: staff.id, name: staff.name, email: staff.email, role: staff.role },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Login failed" });
  }
}

// GET /api/auth/me
async function me(req, res) {
  const staff = await prisma.staff.findUnique({
    where: { id: req.user.staffId },
    select: { id: true, name: true, email: true, role: true, garageId: true },
  });
  return res.json({ staff });
}

module.exports = { registerGarage, login, me };