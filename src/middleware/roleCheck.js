import { error } from '../utils/apiResponse.js'

/**
 * allowRoles — restricts a route to specific user roles.
 * Must be used AFTER the `protect` middleware (needs req.user).
 *
 * Usage:
 *   router.post('/products', protect, allowRoles('producer'), createProduct)
 *   router.get('/users', protect, allowRoles('admin'), getAllUsers)
 */
export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 'Not authorized', 401)
    }
    if (!roles.includes(req.user.role)) {
      return error(res, 'You do not have permission to perform this action', 403)
    }
    next()
  }
}

/**
 * requireApprovedProducer — extra guard specifically for producers.
 * Blocks pending/rejected producers from creating or managing products,
 * even though they're allowed to log in and see their own dashboard.
 */
export const requireApprovedProducer = (req, res, next) => {
  if (req.user.role !== 'producer') return next()

  if (req.user.status !== 'approved' && req.user.status !== 'active') {
    return error(
      res,
      'ඔබේ නිෂ්පාදක ගිණුම තවම අනුමත කර නැත. කරුණාකර admin අනුමත කිරීම සඳහා රැඳී සිටින්න.',
      403
    )
  }
  next()
}
