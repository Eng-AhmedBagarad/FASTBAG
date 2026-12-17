const express = require("express");
const bcrypt = require("bcryptjs");
const { requireAuth, requireRole } = require("../middleware/auth");
const { User } = require("../models/User");
const { Product } = require("../models/Product");
const { Order } = require("../models/Order");

const router = express.Router();

// GET /stats - Dashboard Counts
router.get("/stats", requireAuth, requireRole(["admin", "subadmin"]), async (req, res, next) => {
    try {
        const [users, products, couriers, orders] = await Promise.all([
            User.countDocuments({ role: "user" }),
            Product.countDocuments({}),
            User.countDocuments({ role: "courier" }),
            Order.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }) // Today's orders
        ]);

        res.json({ ok: true, stats: { users, products, couriers, orders } });
    } catch (err) {
        next(err);
    }
});

// GET / - List Users
router.get("/", requireAuth, requireRole(["admin", "subadmin"]), async (req, res, next) => {
    try {
        const role = req.query.role; // optional filter
        const q = req.query.q; // optional search

        const filter = {};
        if (role) filter.role = role;
        if (q) {
            filter.$or = [
                { name: { $regex: q, $options: "i" } },
                { phone: { $regex: q, $options: "i" } }
            ];
        }

        // Admins usually want to see everyone, or filter specific roles
        const items = await User.find(filter).sort({ createdAt: -1 }).limit(100).select("-passwordHash");
        res.json({ ok: true, items });
    } catch (err) {
        next(err);
    }
});

// POST / - Create User (Admin only, e.g. for Courier/Subadmin)
router.post("/", requireAuth, requireRole(["admin"]), async (req, res, next) => {
    try {
        const name = String(req.body.name || "").trim();
        const phone = String(req.body.phone || "").replace(/\D/g, "");
        const role = String(req.body.role || "user");
        const password = String(req.body.password || "");

        if (!name || !phone) return res.status(400).json({ error: "Name and phone required" });
        if (!password) return res.status(400).json({ error: "Password is required" });
        if (!/[A-Za-z\u0600-\u06FF]/.test(password) || !/\d/.test(password)) {
            return res.status(400).json({ error: "Password must include letters and numbers" });
        }
        if (phone.length < 9) return res.status(400).json({ error: "Invalid phone" });

        // Enforce role
        if (!["subadmin", "courier", "admin", "user"].includes(role)) {
            return res.status(400).json({ error: "Invalid role" });
        }

        const existing = await User.findOne({ phone });
        if (existing) return res.status(400).json({ error: "Phone already exists" });

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            phone,
            role,
            passwordHash,
            location: "عدن" // Default
        });

        res.json({ ok: true, item: { _id: user._id, name: user.name, role: user.role, phone: user.phone } });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
