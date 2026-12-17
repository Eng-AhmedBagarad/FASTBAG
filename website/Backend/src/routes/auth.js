const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { User } = require("../models/User");

const router = express.Router();

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function passwordHasLettersAndNumbers(pw) {
  const s = String(pw || "");
  const hasNumber = /\d/.test(s);
  const hasLetter = /[A-Za-z\u0600-\u06FF]/.test(s);
  return hasNumber && hasLetter;
}

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    const phone = normalizePhone(req.body?.phone);
    const location = String(req.body?.location || "").trim();
    const password = String(req.body?.password || "");

    if (!name) return res.status(400).json({ error: "name is required" });
    if (!phone) return res.status(400).json({ error: "phone is required" });
    if (!location) return res.status(400).json({ error: "location is required" });
    if (!password) return res.status(400).json({ error: "password is required" });
    if (!passwordHasLettersAndNumbers(password)) return res.status(400).json({ error: "password must include letters and numbers" });

    const exists = await User.findOne({ phone });
    if (exists) return res.status(409).json({ error: "phone already registered" });

    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ name, phone, location, role: "user", passwordHash });

    return res.json({ ok: true, message: "registered" });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    const password = String(req.body?.password || "");

    if (!phone) return res.status(400).json({ error: "phone is required" });
    if (!password) return res.status(400).json({ error: "password is required" });

    const user = await User.findOne({ phone });
    if (!user) return res.status(401).json({ error: "invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "invalid credentials" });

    const secret = process.env.JWT_SECRET || "";
    if (!secret) return res.status(500).json({ error: "JWT_SECRET is required" });

    const token = jwt.sign({ sub: user._id.toString(), role: user.role }, secret, { expiresIn: "7d" });

    return res.json({
      ok: true,
      token,
      user: { id: user._id.toString(), name: user.name, phone: user.phone, location: user.location, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
