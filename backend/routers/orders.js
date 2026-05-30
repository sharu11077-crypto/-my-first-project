const express = require('express');
const Order = require('../models/Order');
const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       required:
 *         - customerId
 *         - fuelType
 *         - quantity
 *         - pricePerLiter
 *         - totalAmount
 *         - deliveryAddress
 *         - deliveryDate
 *         - deliveryTime
 *       properties:
 *         customerId:
 *           type: string
 *           description: Customer ID
 *         fuelType:
 *           type: string
 *           enum: [petrol, diesel, cng, premium-petrol, premium-diesel]
 *         quantity:
 *           type: number
 *           minimum: 1
 *           maximum: 1000
 *         pricePerLiter:
 *           type: number
 *         totalAmount:
 *           type: number
 *         deliveryAddress:
 *           type: object
 *           properties:
 *             street:
 *               type: string
 *             city:
 *               type: string
 *             state:
 *               type: string
 *             zipCode:
 *               type: string
 *         deliveryDate:
 *           type: string
 *           format: date
 *         deliveryTime:
 *           type: string
 *           enum: [morning, afternoon, evening]
 *         status:
 *           type: string
 *           enum: [pending, confirmed, dispatched, delivered, cancelled]
 *           default: pending
 *         paymentStatus:
 *           type: string
 *           enum: [pending, paid, failed]
 *           default: pending
 *         specialInstructions:
 *           type: string
 *           maxLength: 500
 */

const fuelPrices = {
  'petrol': 95.50,
  'diesel': 87.30,
  'cng': 45.20,
  'premium-petrol': 105.80,
  'premium-diesel': 97.60
};

/**
 * @swagger
 * /api/orders/prices:
 *   get:
 *     summary: Get current fuel prices
 *     tags: [Orders]
 *     responses:
 *       200:
 *         description: Current fuel prices
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 petrol:
 *                   type: number
 *                 diesel:
 *                   type: number
 *                 cng:
 *                   type: number
 *                 premium-petrol:
 *                   type: number
 *                 premium-diesel:
 *                   type: number
 */
router.get('/prices', (req, res) => {
  res.json(fuelPrices);
});

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders for a customer
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of customer orders
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Order'
 */
router.get('/', async (req, res) => {
  try {
    const { customerId } = req.query;
    const orders = await Order.find({ customerId }).sort({ orderDate: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Order'
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 order:
 *                   $ref: '#/components/schemas/Order'
 */
router.post('/', async (req, res) => {
  try {
    const { customerId, fuelType, quantity, pricePerLiter, totalAmount, deliveryAddress, deliveryDate, deliveryTime, specialInstructions } = req.body;

    if (!pricePerLiter) {
      return res.status(400).json({ message: 'Price per liter is required' });
    }

    const order = new Order({
      customerId,
      fuelType,
      quantity,
      pricePerLiter,
      totalAmount,
      deliveryAddress,
      deliveryDate,
      deliveryTime,
      specialInstructions
    });

    await order.save();

    // Emit real-time update
    const io = req.app.get('io');
    io.to(order._id.toString()).emit('orderUpdate', {
      orderId: order._id,
      status: order.status,
      message: 'Order placed successfully'
    });

    res.status(201).json({
      message: 'Order placed successfully',
      order
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/orders/{orderId}:
 *   get:
 *     summary: Get order by ID
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 */
router.get('/:orderId', async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/orders/{orderId}/status:
 *   put:
 *     summary: Update order status
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, dispatched, delivered, cancelled]
 *     responses:
 *       200:
 *         description: Order status updated
 */
router.put('/:orderId/status', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Emit real-time update
    const io = req.app.get('io');
    io.to(order._id.toString()).emit('orderUpdate', {
      orderId: order._id,
      status: order.status,
      message: `Order status updated to ${status}`
    });

    res.json({
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/orders/{orderId}:
 *   delete:
 *     summary: Cancel an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 */
router.delete('/:orderId', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status: 'cancelled' },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Emit real-time update
    const io = req.app.get('io');
    io.to(order._id.toString()).emit('orderUpdate', {
      orderId: order._id,
      status: order.status,
      message: 'Order cancelled successfully'
    });

    res.json({ message: 'Order cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Advanced analytics endpoint
router.get('/analytics/stats', async (req, res) => {
  try {
    const { customerId } = req.query;
    
    const stats = await Order.aggregate([
      { $match: { customerId: mongoose.Types.ObjectId(customerId) } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
          avgOrderValue: { $avg: '$totalAmount' },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          }
        }
      }
    ]);

    const monthlyStats = await Order.aggregate([
      { $match: { customerId: mongoose.Types.ObjectId(customerId) } },
      {
        $group: {
          _id: {
            year: { $year: '$orderDate' },
            month: { $month: '$orderDate' }
          },
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      overall: stats[0] || {
        totalOrders: 0,
        totalSpent: 0,
        avgOrderValue: 0,
        pendingOrders: 0,
        deliveredOrders: 0
      },
      monthly: monthlyStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
