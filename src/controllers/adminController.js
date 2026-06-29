import User from '../models/User.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'

export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalProducers,
      totalCustomers,
      totalProducts,
      totalOrders,
      pendingApprovals,
      totalRevenue,
      recentOrders,
      pendingProducersList
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'producer' }),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments({ role: 'producer', status: 'pending' }),

      Order.aggregate([
        { $group: { _id: null, total: { $sum: "$totalAmount" } } }
      ]),

      Order.find()
        .populate('customer', 'name')
        .populate('items.product', 'name')
        .sort({ createdAt: -1 })
        .limit(5),

      User.find({ role: 'producer', status: 'pending' }).limit(5)
    ])

    return res.json({
      success: true,
      data: {
        totalUsers,
        totalProducers,
        totalCustomers,
        totalProducts,
        totalOrders,
        pendingApprovals,
        totalRevenue: totalRevenue[0]?.total || 0,
        recentOrders: recentOrders.map(o => ({
          _id: o._id,
          buyer: o.customer?.name,
          product: o.items?.[0]?.product?.name,
          total: o.totalAmount,
          status: o.status,
          createdAt: o.createdAt
        })),
        pendingProducersList
      }
    })

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    })
  }
}