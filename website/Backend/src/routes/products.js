const express = require("express");
const mongoose = require("mongoose");

const { Product } = require("../models/Product");
const { requireAuth, requireRole } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const marketId = String(req.query?.marketId || "").trim();
    const category = String(req.query?.category || "").trim();
    const q = String(req.query?.q || "").trim();

    const filter = {};
    if (marketId) filter.marketId = marketId;
    if (category) filter.category = category;
    if (q) filter.name = { $regex: q, $options: "i" };

    const items = await Product.find(filter).sort({ createdAt: -1 }).limit(500);
    res.json({ ok: true, items });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: "invalid id" });

    const item = await Product.findById(id);
    if (!item) return res.status(404).json({ error: "not found" });
    return res.json({ ok: true, item });
  } catch (err) {
    next(err);
  }
});

router.post("/upload", requireAuth, requireRole(["admin", "subadmin"]), upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "image file is required" });

    const imageUrl = `/uploads/${req.file.filename}`;
    return res.json({ ok: true, imageUrl });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, requireRole(["admin", "subadmin"]), async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    const marketId = String(req.body?.marketId || "").trim();
    const category = String(req.body?.category || "").trim();
    const price = Number(req.body?.price);
    const stock = Number(req.body?.stock || 0);
    const imageUrl = String(req.body?.imageUrl || "").trim();
    const isDeal = Boolean(req.body?.isDeal);
    const deliveryMin = Number(req.body?.deliveryMin || 35);

    if (!name) return res.status(400).json({ error: "name is required" });
    if (!Number.isFinite(price) || price < 0) return res.status(400).json({ error: "price is invalid" });
    if (!Number.isFinite(stock) || stock < 0) return res.status(400).json({ error: "stock is invalid" });

    const product = await Product.create({ name, marketId, category, price, stock, imageUrl, isDeal, deliveryMin });
    return res.json({ ok: true, item: product });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", requireAuth, requireRole(["admin", "subadmin"]), async (req, res, next) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: "invalid id" });

    const update = {};

    if (req.body?.name !== undefined) update.name = String(req.body.name || "").trim();
    if (req.body?.marketId !== undefined) update.marketId = String(req.body.marketId || "").trim();
    if (req.body?.category !== undefined) update.category = String(req.body.category || "").trim();
    if (req.body?.imageUrl !== undefined) update.imageUrl = String(req.body.imageUrl || "").trim();
    if (req.body?.isDeal !== undefined) update.isDeal = Boolean(req.body.isDeal);

    if (req.body?.price !== undefined) {
      const price = Number(req.body.price);
      if (!Number.isFinite(price) || price < 0) return res.status(400).json({ error: "price is invalid" });
      update.price = price;
    }

    if (req.body?.stock !== undefined) {
      const stock = Number(req.body.stock);
      if (!Number.isFinite(stock) || stock < 0) return res.status(400).json({ error: "stock is invalid" });
      update.stock = stock;
    }

    if (req.body?.deliveryMin !== undefined) {
      const deliveryMin = Number(req.body.deliveryMin);
      if (!Number.isFinite(deliveryMin) || deliveryMin <= 0) return res.status(400).json({ error: "deliveryMin is invalid" });
      update.deliveryMin = deliveryMin;
    }

    if (update.name !== undefined && !update.name) return res.status(400).json({ error: "name is required" });

    const item = await Product.findByIdAndUpdate(id, update, { new: true });
    if (!item) return res.status(404).json({ error: "not found" });
    return res.json({ ok: true, item });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, requireRole(["admin", "subadmin"]), async (req, res, next) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: "invalid id" });

    const item = await Product.findByIdAndDelete(id);
    if (!item) return res.status(404).json({ error: "not found" });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
