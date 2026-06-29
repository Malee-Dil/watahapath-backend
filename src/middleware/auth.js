import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { error } from '../utils/apiResponse.js'

/**
 * protect — verifies the JWT sent in the Authorization header.
 * Works identically for web (localStorage token) and mobile
 * (SecureStore token) — both just send:
 *   Authorization: Bearer <token>
 */
export const protect = async (req, res, next) => {
  let token

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return error(res, 'Not authorized, no token provided', 401)
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Fetch fresh user data — ensures role/status changes
    // (e.g. admin deactivating a user) take effect immediately,
    // even if the old token is still technically valid.
    const user = await User.findById(decoded.id)

    if (!user) {
      return error(res, 'User no longer exists', 401)
    }

    if (user.status === 'inactive' || user.status === 'rejected') {
      return error(res, 'Your account has been deactivated', 403)
    }

    req.user = user
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 'Session expired, please log in again', 401)
    }
    return error(res, 'Invalid token', 401)
  }
}

/**
 * Optional auth — attaches user if token is valid, but doesn't
 * block the request if there's no token. Useful for public
 * endpoints that behave slightly differently for logged-in users.
 */
export const optionalAuth = async (req, res, next) => {
  let token
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }
  if (!token) return next()

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.id)
  } catch {
    // silently ignore invalid token for optional auth
  }
  next()
}
