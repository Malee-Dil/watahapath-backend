import Order from '../models/Order.js'
import OrderItem from '../models/OrderItem.js'
import Product from '../models/Product.js'
import { success, error } from '../utils/apiResponse.js'

/* ─────────────────────────────
   CREATE ORDER (CART → ORDER)
───────────────────────────── */
export const createOrder = async (req, res, next) => {
  try {
    const { items, requiredDate } = req.body

    if (!items || items.length === 0) {
      return error(res, 'Cart is empty', 400)
    }

    let totalAmount = 0

    // create empty order first
    const order = await Order.create({
      customer: req.user._id,
      requiredDate,
      totalAmount: 0,
      status: 'pending',
    })

    const orderItems = []

    for (const item of items) {
      const product = await Product.findById(item.productId).populate('producer')

      if (!product) continue

      if (product.stock < item.quantity) {
        return error(
          res,
          `Insufficient stock for ${product.name}`,
          400
        )
      }

      const subtotal = product.price * item.quantity
      totalAmount += subtotal

      const orderItem = await OrderItem.create({
        order: order._id,
        customer: req.user._id,
        producer: product.producer._id,
        product: product._id,

        quantity: item.quantity,
        priceAtPurchase: product.price,
        subtotal,

        requiredDate,

        productName: product.name,
        producerName: product.producer.name,
        customerPhone: req.user.phone,
        producerPhone: product.producer.phone,
      })

      orderItems.push(orderItem._id)

      // 🚨 2. REDUCE STOCK (ADD THIS)
      product.stock -= item.quantity
      await product.save()
    }

    order.items = orderItems
    order.totalAmount = totalAmount
    await order.save()

    return success(res, order, 'Order placed successfully', 201)
  } catch (err) {
    next(err)
  }
}

/* ─────────────────────────────
   CUSTOMER: GET MY ORDERS
───────────────────────────── */
export const getCustomerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate({
        path: 'items',
        populate: {
          path: 'product producer',
        },
      })
      .sort({ createdAt: -1 })

    return success(res, orders)
  } catch (err) {
    next(err)
  }
}

/* ─────────────────────────────
   CUSTOMER: GET SINGLE ORDER
───────────────────────────── */
export const getCustomerOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate({
        path: 'items',
        populate: {
          path: 'product producer',
        },
      })

    if (!order) return error(res, 'Order not found', 404)

    if (order.customer.toString() !== req.user._id.toString()) {
      return error(res, 'Not authorized', 403)
    }

    return success(res, order)
  } catch (err) {
    next(err)
  }
}

/* ─────────────────────────────
   CUSTOMER: CANCEL ORDER
───────────────────────────── */
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)

    if (!order) return error(res, 'Order not found', 404)

    if (order.customer.toString() !== req.user._id.toString()) {
      return error(res, 'Not authorized', 403)
    }

    if (order.status !== 'pending') {
      return error(res, 'Order cannot be cancelled', 400)
    }

    const items = await OrderItem.find({ order: order._id })

    // restore stock
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity } }
      )
    }

    await OrderItem.updateMany(
      { order: order._id },
      { status: 'cancelled' }
    )

    order.status = 'cancelled'
    await order.save()

    return success(res, order, 'Order cancelled and stock restored')
  } catch (err) {
    next(err)
  }
}

/* ─────────────────────────────
   PRODUCER: GET MY ORDER ITEMS
───────────────────────────── */
export const getProducerOrderItems = async (req, res, next) => {
  try {
    const items = await OrderItem.find({
      producer: req.user._id,
    })
      .populate('product order customer')
      .sort({ createdAt: -1 })

    return success(res, items)
  } catch (err) {
    next(err)
  }
}

/* ─────────────────────────────
   PRODUCER: ACCEPT / REJECT ITEM
───────────────────────────── */
export const updateOrderItemStatus = async (req, res, next) => {
  try {
    const { status } = req.body // 'accepted' | 'rejected'

    const item = await OrderItem.findById(req.params.id)

    if (!item) return error(res, 'Item not found', 404)

    if (item.producer.toString() !== req.user._id.toString()) {
      return error(res, 'Not authorized', 403)
    }

    if (!['accepted', 'rejected'].includes(status)) {
      return error(res, 'Invalid status', 400)
    }

    item.status = status
    await item.save()

    // update parent order status automatically
    await updateOrderStatus(item.order)

    return success(res, item, 'Item status updated')
  } catch (err) {
    next(err)
  }
}

/* ─────────────────────────────
   AUTO ORDER STATUS LOGIC
───────────────────────────── */
const updateOrderStatus = async (orderId) => {
  const items = await OrderItem.find({ order: orderId })

  const hasPending = items.some(i => i.status === 'pending')
  const hasAccepted = items.some(i => i.status === 'accepted')
  const hasRejected = items.some(i => i.status === 'rejected')

  let status = 'pending'

  if (hasAccepted || hasRejected) {
    status = 'processing'
  }

  if (items.every(i => i.status === 'accepted')) {
    status = 'completed'
  }

  if (hasRejected && hasAccepted) {
    status = 'partially_fulfilled'
  }

  await Order.findByIdAndUpdate(orderId, { status })
}

/* ─────────────────────────────
   ADMIN: GET ALL ORDERS
───────────────────────────── */
export const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('customer')
      .populate({
        path: 'items',
        populate: {
          path: 'product producer',
        },
      })
      .sort({ createdAt: -1 })

    return success(res, orders)
  } catch (err) {
    next(err)
  }
}