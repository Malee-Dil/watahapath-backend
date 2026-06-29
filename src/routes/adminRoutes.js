import express from 'express'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { allowRoles } from '../middleware/roleCheck.js'
import { getAdminDashboard } from '../controllers/adminController.js'

const router = express.Router()

router.get(
  '/dashboard',
  protect,
  allowRoles('admin'),
  getAdminDashboard
)

export default router