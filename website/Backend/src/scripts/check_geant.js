const mongoose = require('mongoose');
const { Product } = require('../models/Product');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const products = await Product.find({ marketId: 'geant' }).limit(3);
    console.log(JSON.stringify(products, null, 2));
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
