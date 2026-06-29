import { validationResult } from 'express-validator'
import { error } from '../utils/apiResponse.js'

/**
 * validate — runs after express-validator rule chains and
 * returns a clean 400 response if any rule failed.
 *
 * Usage:
 *   router.post('/register', registerValidationRules, validate, registerUser)
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }))
    return error(res, 'Validation failed', 422, formatted)
  }
  next()
}
