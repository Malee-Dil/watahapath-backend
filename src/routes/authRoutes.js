import express from 'express'
import {
  registerUser,
  loginUser,
  googleLogin,
  logoutUser,
  getMe,
  updateProfile,
  changePassword,
  approveProducer,
  rejectProducer,
  getAllUsers,
  activateUser,
  deactivateUser,
  completeProfile
} from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { allowRoles } from '../middleware/roleCheck.js'
import {
  registerValidationRules,
  loginValidationRules,
  changePasswordValidationRules,
  completeProfileValidationRules,
} from '../middleware/authValidation.js'

const router = express.Router()

router.post('/register', registerValidationRules, validate, registerUser)
router.post('/login', loginValidationRules, validate, loginUser)
router.post('/google', googleLogin)
router.post('/logout', protect, logoutUser)
router.get('/me', protect, getMe)
router.put('/profile', protect, updateProfile)
router.put('/change-password', protect, changePasswordValidationRules, validate, changePassword)
router.put('/producer/:id/approve', protect, allowRoles('admin'), approveProducer)
router.put('/producer/:id/reject', protect, allowRoles('admin'), rejectProducer)
router.get(
  '/users',
  protect,
  allowRoles('admin'),
  getAllUsers
)

router.put(
  '/users/:id/activate',
  protect,
  allowRoles('admin'),
  activateUser
)

router.put(
  '/users/:id/deactivate',
  protect,
  allowRoles('admin'),
  deactivateUser
)

router.put(
 '/complete-profile',
 protect,
 completeProfileValidationRules,
 validate,
 completeProfile
)


export default router
