import express from 'express'

import {
  createOrder,
  getCustomerOrders,
  getCustomerOrderById,
  cancelOrder,
  getProducerOrderItems,
  updateOrderItemStatus,
  getAllOrdersAdmin,
} from '../controllers/orderController.js'

import { protect } from '../middleware/auth.js'
import { allowRoles } from '../middleware/roleCheck.js'
import { validate } from '../middleware/validate.js'

const router = express.Router()

// ─────────────────────────────
// CUSTOMER ROUTES
// ─────────────────────────────

// Create order from cart
router.post(
  '/',
  protect,
  allowRoles('customer'),
  createOrder
)

// Get logged-in customer orders
router.get(
  '/my',
  protect,
  allowRoles('customer'),
  getCustomerOrders
)

// Get single order details
router.get(
  '/:id',
  protect,
  allowRoles('customer'),
  getCustomerOrderById
)

// Cancel order (only if not processed)
router.patch(
  '/:id/cancel',
  protect,
  allowRoles('customer'),
  cancelOrder
)


// ─────────────────────────────
// PRODUCER ROUTES
// ─────────────────────────────

// Get all order items for this producer
router.get(
  '/producer/items',
  protect,
  allowRoles('producer'),
  getProducerOrderItems
)

router.patch(
  '/item/:id/status',
  protect,
  allowRoles('producer'),
  updateOrderItemStatus
)

// ─────────────────────────────
// ADMIN ROUTES
// ─────────────────────────────

// Get all orders (admin dashboard)
router.get(
  '/admin/all',
  protect,
  allowRoles('admin'),
  getAllOrdersAdmin
)

export default router