import { body } from 'express-validator'

export const registerValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name too long'),

  body('email')
    .trim()
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  body('role')
    .optional()
    .isIn(['customer', 'producer']).withMessage('Invalid role'),

  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s]*$/).withMessage('Invalid phone number format'),
]

export const loginValidationRules = [
  body('email')
    .trim()
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),
]

export const changePasswordValidationRules = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),

  body('newPassword')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
]

export const completeProfileValidationRules = [
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9+\-\s]*$/)
    .withMessage('Invalid phone number format'),

  body('address')
    .trim()
    .notEmpty()
    .withMessage('Address is required')
]