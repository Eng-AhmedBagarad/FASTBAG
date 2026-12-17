const bcrypt = require("bcryptjs");
const { User } = require("../models/User");

async function seedPrimaryAdmin() {
  const name = process.env.PRIMARY_ADMIN_NAME;
  const phone = String(process.env.PRIMARY_ADMIN_PHONE || "").replace(/\D/g, "");
  const password = process.env.PRIMARY_ADMIN_PASSWORD;

  if (!name || !phone || !password) return;

  const existing = await User.findOne({ phone });
  if (existing) return;

  const passwordHash = await bcrypt.hash(String(password), 10);
  await User.create({ name, phone, location: "عدن", role: "admin", passwordHash });
}

module.exports = { seedPrimaryAdmin };
