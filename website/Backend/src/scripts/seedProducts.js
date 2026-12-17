const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });
const mongoose = require("mongoose");
const { Product } = require("../models/Product");
const { connectDb } = require("../utils/db");

// Mock Data Configuration (matches main.js)
const supermarkets = [
    { id: "geant", name: "جيان هايبر ماركت" },
    { id: "hyper-sbc", name: "هايبر أس بي سي" },
    { id: "citysuper", name: "ستي سوبر ماركت" },
    { id: "slim", name: "سليم ماركت" },
    { id: "life", name: "سوبر ماركت الحياة" },
    { id: "dhamran-m", name: "ظمران سوبر ماركت" },
    { id: "dhamran-s", name: "ظمران سوبر ماركت" },
    { id: "yaqin", name: "أسواق اليقين" },
    { id: "rashid", name: "سوبر ماركت الراشد" },
    { id: "gulf", name: "سوبر ماركت خليج عدن" },
    { id: "gaza", name: "سوبر ماركت غزة" },
    { id: "orbit", name: "ميني ماركت المدار" },
    { id: "hull", name: "هول مرت ماركت" },
    { id: "mihdhar", name: "ميني ماركت المحضار" },
    { id: "highpark", name: "هاي بارك سوبر ماركت" },
    { id: "khairat", name: "سوبر ماركت الخيرات" },
];

const productTemplates = [
    { name: "حليب طويل الأجل", category: "الألبان", price: 1200 },
    { name: "جبن شرائح", category: "الألبان", price: 1650 },
    { name: "عصير مانجو", category: "المشروبات", price: 950 },
    { name: "مياه 1.5L", category: "المشروبات", price: 350 },
    { name: "تونة معلبة", category: "المعلبات", price: 1100 },
    { name: "فول معلب", category: "المعلبات", price: 650 },
    { name: "خبز توست", category: "المخبوزات", price: 700 },
    { name: "كروسان", category: "المخبوزات", price: 900 },
    { name: "تفاح أحمر", category: "الخضار والفواكه", price: 1400 },
    { name: "موز", category: "الخضار والفواكه", price: 1050 },
    { name: "شامبو", category: "العناية الشخصية", price: 2300 },
    { name: "معجون أسنان", category: "العناية الشخصية", price: 850 },
    { name: "منظف أرضيات", category: "المنظفات", price: 1600 },
    { name: "سائل جلي", category: "المنظفات", price: 900 },
];

async function seed() {
    console.log("Connecting to DB...");
    await connectDb(process.env.MONGODB_URI);

    console.log("Clearing existing products...");
    await Product.deleteMany({});

    console.log("Generating products...");
    const products = [];

    supermarkets.forEach((m, mi) => {
        productTemplates.forEach((t, ti) => {
            products.push({
                name: t.name,
                marketId: m.id,
                category: t.category,
                price: t.price + mi * 35 + (ti % 3) * 20,
                deliveryMin: 25 + (mi % 5) * 5 + (ti % 3) * 5,
                isDeal: ti % 4 === 0 || mi % 6 === 0,
                stock: 50,
            });
        });
    });

    console.log(`Inserting ${products.length} products...`);
    await Product.insertMany(products);

    console.log("Done!");
    process.exit(0);
}

seed().catch((err) => {
    console.error(err);
    process.exit(1);
});
