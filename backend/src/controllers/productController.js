import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getAllProducts = asyncHandler(async (req, res) => {
  const { category, sort, limit = 10, page = 1 } = req.query;

  let query = {};
  if (category) query.category = category;

  const products = await Product.find(query)
    .populate('category')
    .sort(sort || '-createdAt')
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Product.countDocuments(query);

  res.json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit),
    products,
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category');

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const { name, sku, description, category, price, stock, images, discount } = req.body;

  if (!name || !sku || !description || !category || !price || stock === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const product = new Product({
    name,
    sku,
    description,
    category,
    price,
    stock,
    images,
    discount,
  });

  await product.save();

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { ...req.body, updatedAt: Date.now() },
    { new: true, runValidators: true }
  );

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json({
    success: true,
    message: 'Product updated successfully',
    product,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json({ success: true, message: 'Product deleted successfully' });
});

export const searchProducts = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  const products = await Product.find({
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
    ],
  });

  res.json({ success: true, count: products.length, products });
});
