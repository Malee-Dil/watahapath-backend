import { body } from 'express-validator'

const VALID_CATEGORIES = ['exprayAthu', 'normalAthu', 'rendaAthu', 'thalakolaAthu', 'ribbonAthu']
const VALID_UNITS = ['kg', 'gram', 'liter', 'piece', 'packet']

export const createProductValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required')
    .isLength({ max: 150 }).withMessage('Product name too long'),

  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }).withMessage('Description too long'),

  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),

  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(VALID_CATEGORIES).withMessage('Invalid category'),

  body('stock')
    .notEmpty().withMessage('Stock is required')
    .isInt({ min: 0 }).withMessage('Stock must be a non-negative whole number'),
]

export const updateProductValidationRules = [
  body('name').optional().trim().isLength({ max: 150 }).withMessage('Product name too long'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 1000 }).withMessage('Description too long'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category').optional().isIn(VALID_CATEGORIES).withMessage('Invalid category'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative whole number'),
  body('unit').optional().isIn(VALID_UNITS).withMessage('Invalid unit'),
  body('visible').optional().isBoolean().withMessage('Visible must be true or false'),
]