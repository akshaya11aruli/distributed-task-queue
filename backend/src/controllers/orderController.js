import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { createQueue } from '../config/queue.js';
import { asyncHandler } from '../middleware/errorHandler.js';

let queue;

const getQueue = () => {
  if (!queue) {
    queue = createQueue();
  }

  return queue;
};

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain items' });
  }

  let totalAmount = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) {
      return res.status(404).json({ error: `Product ${item.productId} not found` });
    }

    if (product.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
    }

    orderItems.push({
      product: product._id,
      quantity: item.quantity,
      price: product.price,
    });

    totalAmount += product.price * item.quantity;

    // Update stock
    product.stock -= item.quantity;
    await product.save();
  }

  const discount = totalAmount * 0.1; // 10% discount
  const tax = totalAmount * 0.18; // 18% tax
  const finalAmount = totalAmount - discount + tax;

  const orderId = `ORD-${Date.now()}`;
  const order = new Order({
    orderId,
    user: req.userId,
    items: orderItems,
    totalAmount,
    discount,
    tax,
    finalAmount,
    shippingAddress,
    paymentMethod,
  });

  await order.save();

  // Queue email task when Redis is available
  try {
    await getQueue().add('sendOrderConfirmation', {
      orderId: order._id,
      userId: req.userId,
      email: req.body.email,
      amount: finalAmount,
    });
  } catch (queueError) {
    console.warn('Queue unavailable, skipping order confirmation task:', queueError.message);
  }

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    order,
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items.product user');

  if (!order || (order.user?._id?.toString() !== req.userId && req.user?.role !== 'admin')) {
    return res.status(404).json({ error: 'Order not found' });
  }

  res.json({ success: true, order });
});

export const getUserOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.userId }).sort('-createdAt');

  res.json({ success: true, count: orders.length, orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status, updatedAt: Date.now() },
    { new: true }
  );

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  // Queue status update notification when Redis is available
  try {
    await getQueue().add('sendOrderStatusUpdate', {
      orderId: order._id,
      userId: order.user,
      status,
    });
  } catch (queueError) {
    console.warn('Queue unavailable, skipping status update task:', queueError.message);
  }

  res.json({ success: true, message: 'Order status updated', order });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, startDate, endDate } = req.query;

  let query = {};
  if (status) query.status = status;
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const orders = await Order.find(query).populate('user').sort('-createdAt');

  res.json({ success: true, count: orders.length, orders });
});
