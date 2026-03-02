const Product = require('../models/Product');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage }).single('image');

const uploadProduct = (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(500).json({ message: 'Image upload failed' });

    const { name, description, price, location, contact, category } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    try {
      const product = new Product({
        name, description, price, location, contact, category, image,
        seller: req.user.userId,
      });
      await product.save();
      res.json(product);
    } catch (err) {
      res.status(500).json({ message: 'Server error' });
    }
  });
};

const searchProducts = async (req, res) => {
  const { priceMin, priceMax, location, category } = req.query;
  const query = {};
  if (priceMin) query.price = { $gte: priceMin };
  if (priceMax) query.price = { ...query.price, $lte: priceMax };
  if (location) query.location = { $regex: location, $options: 'i' };
  if (category) query.category = category;

  try {
    // sort by creation time descending so newest products appear first
    const products = await Product.find(query).sort({ createdAt: -1 }).populate('seller', 'username email');
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller', 'username email contact');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { uploadProduct, searchProducts, getProduct };