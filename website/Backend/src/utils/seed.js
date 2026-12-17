const bcrypt = require("bcryptjs");
const { User } = require("../models/User");

async function seedPrimaryAdmin() {
  const name = process.env.PRIMARY_ADMIN_NAME;
  const phone = String(process.env.PRIMARY_ADMIN_PHONE || "").replace(/\D/g, "");
  const password = process.env.PRIMARY_ADMIN_PASSWORD;

  if (!name || !phone || !password) return;

  const passwordHash = await bcrypt.hash(String(password), 10);

  const existing = await User.findOne({ phone });
  if (!existing) {
    await User.create({ name, phone, location: "عدن", role: "admin", passwordHash });
    return;
  }

  existing.name = name;
  existing.role = "admin";
  existing.passwordHash = passwordHash;
  if (!existing.location) existing.location = "عدن";
  await existing.save();
}

module.exports = { seedPrimaryAdmin };
