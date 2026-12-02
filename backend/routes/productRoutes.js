'use strict';

const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductVisibility
} = require('../controllers/productController');

// GET /api/products - list and filter products
router.get('/', getProducts);

// GET /api/products/:id - retrieve single product details
router.get('/:id', getProductById);

// POST /api/products - create a product listing
router.post('/', createProduct);

// PUT /api/products/:id - update a product listing
router.put('/:id', updateProduct);

// DELETE /api/products/:id - delete a product listing
router.delete('/:id', deleteProduct);

// PATCH /api/products/:id/visibility - toggle status between active and hidden
router.patch('/:id/visibility', toggleProductVisibility);

module.exports = router;
