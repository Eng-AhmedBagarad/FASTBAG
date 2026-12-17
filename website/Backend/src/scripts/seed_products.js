const mongoose = require('mongoose');
const path = require('path');
const { Product } = require('../models/Product');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const supermarkets = ['geant', 'dhamran-m', 'hyper-sbc', 'citysuper', 'yaqin'];

const productsData = [
    {
        name: "شاي الكبوس 250 جرام",
        category: "المشروبات",
        priceBase: 1800,
        slug: "tea-alkabous-250",
    },
    {
        name: "حليب لونا مبخر 170 جرام",
        category: "المواد الغذائية",
        priceBase: 500,
        slug: "milk-luna-170",
    },
    {
        name: "شطة كريستال 474 مل",
        category: "المواد الغذائية",
        priceBase: 1200,
        slug: "sauce-crystal",
    },
    {
        name: "فاصوليا حمراء حدائق كاليفورنيا",
        category: "المواد الغذائية",
        priceBase: 600,
        slug: "beans-red",
    },
    {
        name: "عسل سدر يمني 500 جرام",
        category: "المواد الغذائية",
        priceBase: 4500,
        slug: "honey-sidr",
    },
    {
        name: "سمن القمرية 900 جرام",
        category: "الزيوت",
        priceBase: 3200,
        slug: "ghee-kamaria",
    },
    {
        name: "أرز الشعلان 10 كيلو",
        category: "المواد الغذائية",
        priceBase: 19500,
        slug: "rice-shalan",
    },
    {
        name: "صابون تايد 2.5 كيلو",
        category: "المنظفات",
        priceBase: 2800,
        slug: "soap-tide",
    }
];

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing products
        await Product.deleteMany({ marketId: { $in: supermarkets } });
        console.log('Cleared existing products for Aden markets');

        const newProducts = [];

        for (const market of supermarkets) {
            for (const [index, p] of productsData.entries()) {
                const priceVariation = Math.floor(Math.random() * 200) - 100;

                // Set the path where the user WILL put the image
                const imagePath = `/uploads/${p.slug}.jpg`;

                const product = {
                    name: p.name,
                    marketId: market,
                    category: p.category,
                    price: p.priceBase + priceVariation,
                    stock: 50,
                    imageUrl: imagePath, // Pointing to the file user will add
                    isDeal: index % 3 === 0,
                    deliveryMin: 30 + Math.floor(Math.random() * 30),
                };
                newProducts.push(product);
            }
        }

        await Product.insertMany(newProducts);
        console.log(`Seeded ${newProducts.length} products. Waiting for manual images in uploads folder.`);

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seed();
