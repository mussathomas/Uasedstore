const express = require('express');
const { uploadProduct, searchProducts, getProduct } = require('../controllers/productController');
const protect = require('../middleware/authMiddleware');
const { validateProduct } = require('../middleware/validationMiddleware');

const router = express.Router();

router.post('/upload', protect, validateProduct, uploadProduct);
router.get('/search', searchProducts);  // Public search
router.get('/:id', getProduct);

module.exports = router;