import express from 'express'
import {
  getProducts,
  getProductById,
  getProductsByProducer,
  getMyProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductVisibility,
  uploadProductImage,
} from '../controllers/productController.js'
import { protect, optionalAuth } from '../middleware/auth.js'
import { allowRoles, requireApprovedProducer } from '../middleware/roleCheck.js'
import { validate } from '../middleware/validate.js'
import {
  createProductValidationRules,
  updateProductValidationRules,
} from '../middleware/productValidation.js'
import { upload } from '../middleware/upload.js'

const router = express.Router()

// ── Public routes ──
router.get('/', optionalAuth, getProducts)
router.get('/categories', getCategories)
router.get('/producer/:producerId', getProductsByProducer)

// ── Producer-only routes (must come before /:id to avoid route collision) ──
router.get('/my', protect, allowRoles('producer'), getMyProducts)

router.post(
  '/',
  protect,
  allowRoles('producer'),
  requireApprovedProducer,
  upload.single('image'),
  createProductValidationRules,
  validate,
  createProduct
)

router.put(
  '/:id',
  protect,
  allowRoles('producer', 'admin'),
  upload.single('image'),
  updateProductValidationRules,
  validate,
  updateProduct
)

router.delete('/:id', protect, allowRoles('producer', 'admin'), deleteProduct)

router.post(
  '/:id/image',
  protect,
  allowRoles('producer', 'admin'),
  upload.single('image'),
  uploadProductImage
)

// ── Admin-only ──
router.put('/:id/visibility', protect, allowRoles('admin'), toggleProductVisibility)

// ── Public single product (must be last so it doesn't catch /my etc.) ──
router.get('/:id', getProductById)

export default router