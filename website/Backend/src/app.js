const express = require("express");
const cors = require("cors");
const path = require("path");
const authRoutes = require("./routes/auth");
const productsRoutes = require("./routes/products");
const ordersRoutes = require("./routes/orders");
const usersRoutes = require("./routes/users");

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  // Serve uploaded images with CORS
  app.use("/uploads", (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
  }, express.static(path.join(__dirname, "uploads")));

  // Serve frontend static files
  app.use(express.static(path.join(__dirname, "../../Frontend")));
  app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../../Frontend/index.html"));
  });
  app.get("/api/health", (req, res) => res.json({ ok: true }));

  app.use("/api/auth", authRoutes);
  app.use("/api/products", productsRoutes);
  app.use("/api/orders", ordersRoutes);
  app.use("/api/users", usersRoutes);

  app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || "Server error";
    res.status(status).json({ error: message });
  });

  return app;
}

module.exports = { createApp };
