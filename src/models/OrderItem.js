import mongoose from 'mongoose'
const orderItemSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    producer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
    },

    priceAtPurchase: {
      type: Number,
      required: true,
    },

    subtotal: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },

    requiredDate: {
      type: Date,
      required: true,
    },

    // snapshots (VERY IMPORTANT)
    productName: String,
    producerName: String,
    customerPhone: String,
    producerPhone: String,
  },
  { timestamps: true }
)

const OrderItem = mongoose.model('OrderItem', orderItemSchema)
export default OrderItem