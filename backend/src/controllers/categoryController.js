import Category from '../models/Category.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort('name');

  res.json({
    success: true,
    count: categories.length,
    categories,
  });
});

export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }

  res.json({ success: true, category });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Category name is required' });
  }

  const category = await Category.create({ name, description, image });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    category,
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }

  res.json({
    success: true,
    message: 'Category updated successfully',
    category,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);

  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }

  res.json({ success: true, message: 'Category deleted successfully' });
});
