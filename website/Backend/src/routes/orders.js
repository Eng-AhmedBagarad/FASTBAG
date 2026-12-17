const express = require("express");
const mongoose = require("mongoose");

const { requireAuth, requireRole } = require("../middleware/auth");
const { Order } = require("../models/Order");
const { User } = require("../models/User");

const router = express.Router();

const ALLOWED_STATUSES = ["new", "preparing", "assigned", "out_for_delivery", "delivered", "canceled"];

function normalizeStatus(s) {
  return String(s || "").trim();
}

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const paymentMethod = String(req.body?.paymentMethod || "cod");
    const deliveryAddress = String(req.body?.deliveryAddress || "").trim();

    if (!items.length) return res.status(400).json({ error: "items required" });

    const normalized = items.map((i) => ({
      productId: i.productId || undefined,
      name: String(i.name || "").trim(),
      price: Number(i.price),
      qty: Number(i.qty || 1),
      marketId: String(i.marketId || "").trim(),
    }));

    if (normalized.some((i) => !i.name || !Number.isFinite(i.price) || i.price < 0 || !Number.isFinite(i.qty) || i.qty < 1)) {
      return res.status(400).json({ error: "invalid items" });
    }

    const subtotal = normalized.reduce((s, i) => s + i.price * i.qty, 0);
    const deliveryFee = subtotal > 0 ? 500 : 0;
    const total = subtotal + deliveryFee;

    const order = await Order.create({
      userId: req.user._id,
      status: "new",
      paymentMethod,
      deliveryAddress,
      items: normalized,
      subtotal,
      deliveryFee,
      total,
    });

    res.json({ ok: true, item: order });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const items = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(200).populate("userId", "name phone");
    res.json({ ok: true, items });
  } catch (err) {
    next(err);
  }
});

router.get("/courier/me", requireAuth, requireRole(["courier"]), async (req, res, next) => {
  try {
    const items = await Order.find({ courierId: req.user._id }).sort({ createdAt: -1 }).limit(300).populate("userId", "name phone");
    res.json({ ok: true, items });
  } catch (err) {
    next(err);
  }
});

router.get("/", requireAuth, requireRole(["admin", "subadmin"]), async (req, res, next) => {
  try {
    const status = String(req.query?.status || "").trim();
    const courierId = String(req.query?.courierId || "").trim();
    const userId = String(req.query?.userId || "").trim();

    const filter = {};
    if (status) filter.status = status;
    if (courierId && mongoose.isValidObjectId(courierId)) filter.courierId = courierId;
    if (userId && mongoose.isValidObjectId(userId)) filter.userId = userId;

    const items = await Order.find(filter).sort({ createdAt: -1 }).limit(500).populate("userId", "name phone");
    res.json({ ok: true, items });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/assign", requireAuth, requireRole(["admin", "subadmin"]), async (req, res, next) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: "invalid id" });

    const courierId = String(req.body?.courierId || "").trim();
    if (!mongoose.isValidObjectId(courierId)) return res.status(400).json({ error: "courierId is invalid" });

    const courier = await User.findById(courierId);
    if (!courier || courier.role !== "courier") return res.status(400).json({ error: "courierId is invalid" });

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ error: "not found" });

    order.courierId = courier._id;
    order.assignedAt = new Date();
    if (order.status === "new" || order.status === "preparing") order.status = "assigned";
    await order.save();

    return res.json({ ok: true, item: order });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", requireAuth, async (req, res, next) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: "invalid id" });

    const status = normalizeStatus(req.body?.status);
    if (!ALLOWED_STATUSES.includes(status)) return res.status(400).json({ error: "status is invalid" });

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ error: "not found" });

    const role = req.user?.role;
    const isAdmin = role === "admin" || role === "subadmin";
    const isCourierOnThis = role === "courier" && order.courierId && String(order.courierId) === String(req.user._id);
    if (!isAdmin && !isCourierOnThis) return res.status(403).json({ error: "Forbidden" });

    order.status = status;
    if (status === "delivered") order.deliveredAt = new Date();
    await order.save();

    return res.json({ ok: true, item: order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
