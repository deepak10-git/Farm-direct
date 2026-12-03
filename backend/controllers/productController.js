'use strict';

const mongoose = require('mongoose');
const Product = require('../models/Product');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/products
 * Supports search, filtering by category, state, district, price, quantity, grade, and sorting.
 */
const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      state,
      district,
      minPrice,
      maxPrice,
      minQuantity,
      qualityGrade,
      sortBy,
      farmerId,
      includeHidden
    } = req.query;

    const query = {};

    // Filter by visibility/status
    if (includeHidden !== 'true') {
      query.status = 'active';
    }

    // Category filter: support 'crops' to match field crops, grains, and pulses
    if (category && category !== 'all') {
      const cat = category.toLowerCase().trim();
      if (cat === 'crops') {
        query.category = { $in: ['crops', 'grains', 'pulses'] };
      } else if (cat === 'grains') {
        query.category = { $in: ['grains', 'crops'] };
      } else {
        query.category = new RegExp(`^${escapeRegex(cat)}$`, 'i');
      }
    }

    // State filter
    if (state && state.trim()) {
      query.state = new RegExp(`^${escapeRegex(state.trim())}$`, 'i');
    }

    // District filter
    if (district && district.trim()) {
      query.district = new RegExp(escapeRegex(district.trim()), 'i');
    }

    // Price range filters
    if (minPrice !== undefined && minPrice !== '') {
      query.price = { ...query.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      query.price = { ...query.price, $lte: Number(maxPrice) };
    }

    // Minimum available quantity filter
    if (minQuantity !== undefined && minQuantity !== '') {
      query.availableQuantity = { $gte: Number(minQuantity) };
    }

    // Quality grade filter
    if (qualityGrade && qualityGrade !== 'all') {
      query.qualityGrade = qualityGrade;
    }

    const andConditions = [];

    // Farmer ID filter
    if (farmerId) {
      if (mongoose.Types.ObjectId.isValid(farmerId)) {
        andConditions.push({ $or: [{ farmer: farmerId }, { farmerId: farmerId }] });
      } else {
        query.farmerId = farmerId;
      }
    }

    // Search filter across title, cropName, variety, farmerName, location
    if (search && search.trim()) {
      const s = escapeRegex(search.trim());
      const searchRegex = new RegExp(s, 'i');
      andConditions.push({
        $or: [
          { title: searchRegex },
          { cropName: searchRegex },
          { variety: searchRegex },
          { farmerName: searchRegex },
          { location: searchRegex }
        ]
      });
    }

    if (andConditions.length === 1) {
      Object.assign(query, andConditions[0]);
    } else if (andConditions.length > 1) {
      query.$and = andConditions;
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sortBy === 'price_asc') {
      sortOption = { price: 1 };
    } else if (sortBy === 'price_desc') {
      sortOption = { price: -1 };
    } else if (sortBy === 'quantity_desc') {
      sortOption = { availableQuantity: -1 };
    }

    const products = await Product.find(query).sort(sortOption);
    return res.status(200).json(products);
  } catch (error) {
    console.error('Error in getProducts:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
      error: error.message
    });
  }
};

/**
 * GET /api/products/:id
 */
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id).populate('farmer', '-password');
    }

    if (!product) {
      product = await Product.findOne({
        $or: [{ sampleSeedCode: id }, { farmerId: id }]
      });
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Crop listing not found'
      });
    }

    return res.status(200).json(product);
  } catch (error) {
    console.error('Error in getProductById:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve product details',
      error: error.message
    });
  }
};

/**
 * POST /api/products
 */
const createProduct = async (req, res) => {
  try {
    const productData = {
      ...req.body,
      // Custom farmer listings created via API must never be treated as replaceable demo seeds.
      isSampleData: req.body?.isSampleData === true
    };

    if (!productData.title || !productData.cropName || !productData.category) {
      return res.status(400).json({
        success: false,
        message: 'Title, crop name, and category are required'
      });
    }

    if (productData.price === undefined || Number(productData.price) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid price is required'
      });
    }

    if (productData.availableQuantity === undefined || Number(productData.availableQuantity) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid available quantity is required'
      });
    }

    const product = await Product.create(productData);
    return res.status(201).json(product);
  } catch (error) {
    console.error('Error in createProduct:', error);
    return res.status(400).json({
      success: false,
      message: 'Failed to create product listing',
      error: error.message
    });
  }
};

/**
 * PUT /api/products/:id
 */
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true
      });
    } else {
      product = await Product.findOneAndUpdate(
        { $or: [{ sampleSeedCode: id }] },
        req.body,
        { new: true, runValidators: true }
      );
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Crop listing not found'
      });
    }

    return res.status(200).json(product);
  } catch (error) {
    console.error('Error in updateProduct:', error);
    return res.status(400).json({
      success: false,
      message: 'Failed to update product listing',
      error: error.message
    });
  }
};

/**
 * DELETE /api/products/:id
 */
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findByIdAndDelete(id);
    } else {
      product = await Product.findOneAndDelete({ sampleSeedCode: id });
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Crop listing not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Listing successfully deleted'
    });
  } catch (error) {
    console.error('Error in deleteProduct:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete listing',
      error: error.message
    });
  }
};

/**
 * PATCH /api/admin/crops/:id/visibility or /api/products/:id/visibility
 */
const toggleProductVisibility = async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    } else {
      product = await Product.findOne({ sampleSeedCode: id });
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Crop listing not found'
      });
    }

    product.status = product.status === 'active' ? 'hidden' : 'active';
    await product.save();

    return res.status(200).json(product);
  } catch (error) {
    console.error('Error in toggleProductVisibility:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to toggle product visibility',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductVisibility
};
