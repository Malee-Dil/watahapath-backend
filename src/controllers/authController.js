import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'
import { success, error } from '../utils/apiResponse.js'
import { OAuth2Client } from 'google-auth-library'

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
)

/**
 * @route   POST /api/v1/auth/register
 * @access  Public
 * Creates a new user. Producers start as "pending" and need
 * admin approval before they can list products — but they can
 * still log in and see their dashboard immediately.
 */
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, address } = req.body

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return error(res, 'මෙම ඊමේල් ලිපිනය දැනටමත් ලියාපදිංචි කර ඇත', 409)
    }

    // Only allow customer/producer self-registration.
    // Admin accounts must be created manually (seed script or by another admin).
    const allowedSelfRoles = ['customer', 'producer']
    const finalRole = allowedSelfRoles.includes(role) ? role : 'customer'

    const user = await User.create({
      name,
      email,
      password,
      role: finalRole,
      phone,
      address,
    })

    const token = generateToken(user._id, user.role)

    return success(
      res,
      { token, user },
      'ලියාපදිංචිය සාර්ථකයි',
      201
    )
  } catch (err) {
    next(err)
  }
}

/**
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body

    // Explicitly select password since schema excludes it by default
    const user = await User.findOne({ email }).select('+password')

    if (!user || !(await user.matchPassword(password))) {
      return error(res, 'ඊමේල් හෝ මුරපදය වැරදිය', 401)
    }

    if (user.status === 'inactive') {
      return error(res, 'ඔබේ ගිණුම අක්‍රිය කර ඇත. admin අමතන්න.', 403)
    }

    if (user.status === 'rejected') {
      return error(res, 'ඔබේ නිෂ්පාදක ගිණුම ප්‍රතික්ෂේප කර ඇත.', 403)
    }

    const token = generateToken(user._id, user.role)

    return success(res, { token, user }, 'ප්‍රවේශය සාර්ථකයි')
  } catch (err) {
    next(err)
  }
}

/**
 * @route POST /api/v1/auth/google
 * @access Public
 */
export const googleLogin = async (req, res, next) => {
  try {
    const { token } = req.body

    if (!token) {
      return error(
        res,
        'Google token is required',
        400
      )
    }


    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    })


    const payload = ticket.getPayload()


    const {
      email,
      name,
      picture,
      sub: googleId,
    } = payload


    let user = await User.findOne({
      email,
    })


    // Existing user
    if (user) {

      // Link Google account if existing local account
      if (!user.googleId) {
        user.googleId = googleId
        user.provider = 'google'

        if (!user.avatarUrl) {
          user.avatarUrl = picture
        }

        await user.save()
      }

    } 
    // New Google user
    else {

      user = await User.create({
        name,
        email,
        googleId,
        avatarUrl: picture,
        provider: 'google',
        role: 'customer',
        status: 'active',
        profileCompleted: false,
      })

    }


    if (user.status === 'inactive') {
      return error(
        res,
        'Your account is inactive',
        403
      )
    }


    const jwtToken = generateToken(
      user._id,
      user.role
    )


    return success(
      res,
      {
        token: jwtToken,
        user,
      },
      'Google login successful'
    )


  } catch (err) {
    next(err)
  }
}

/**
 * @route   POST /api/v1/auth/logout
 * @access  Private
 * JWT is stateless, so there's nothing to invalidate server-side
 * for a basic setup — the client just deletes its stored token.
 * This endpoint exists so the frontend's logout() call has
 * somewhere to land, and gives a hook for token blacklisting later
 * if that's ever needed.
 */
export const logoutUser = async (req, res, next) => {
  try {
    return success(res, null, 'ඔබ ඉවත් විය')
  } catch (err) {
    next(err)
  }
}

/**
 * @route   GET /api/v1/auth/me
 * @access  Private (any logged-in user)
 * Used by both web and mobile on app startup to restore session
 * and re-validate that the stored token is still good.
 */
export const getMe = async (req, res, next) => {
  try {
    return success(res, req.user, '')
  } catch (err) {
    next(err)
  }
}

/**
 * @route   PUT /api/v1/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, avatarUrl } = req.body

    const user = await User.findById(req.user._id)
    if (!user) return error(res, 'User not found', 404)

    if (name) user.name = name
    if (phone !== undefined) user.phone = phone
    if (address !== undefined) user.address = address
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl

    await user.save()

    return success(res, user, 'පැතිකඩ යාවත්කාලීන කළා')
  } catch (err) {
    next(err)
  }
}

export const completeProfile = async (
  req,
  res,
  next
) => {
  try {

    const {
      phone,
      address,
    } = req.body


    const user = await User.findById(
      req.user._id
    )


    if (!user) {
      return error(
        res,
        'User not found',
        404
      )
    }


    user.phone = phone
    user.address = address
    user.profileCompleted = true


    await user.save()


    return success(
      res,
      user,
      'Profile completed successfully'
    )


  } catch(err) {
    next(err)
  }
}

/**
 * @route   PUT /api/v1/auth/change-password
 * @access  Private
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body

    const user = await User.findById(req.user._id).select('+password')

    const isMatch = await user.matchPassword(currentPassword)
    if (!isMatch) {
      return error(res, 'වර්තමාන මුරපදය වැරදිය', 401)
    }

    user.password = newPassword // pre-save hook will hash it
    await user.save()

    return success(res, null, 'මුරපදය වෙනස් කළා')
  } catch (err) {
    next(err)
  }
}

export const approveProducer = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user) return error(res, 'User not found', 404)

    if (user.role !== 'producer') {
      return error(res, 'Only producers can be approved', 400)
    }

    user.status = 'approved'
    user.approvedAt = new Date()

    await user.save()

    return success(res, user, 'Producer approved successfully')
  } catch (err) {
    next(err)
  }
}

export const rejectProducer = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user) return error(res, 'User not found', 404)

    if (user.role !== 'producer') {
      return error(res, 'Only producers can be rejected', 400)
    }

    user.status = 'rejected'
    await user.save()

    return success(res, user, 'Producer rejected')
  } catch (err) {
    next(err)
  }
}

export const getAllUsers = async (req, res) => {
  const users = await User.find().select('-password')

  res.status(200).json({
    success: true,
    data: users
  })
}

export const activateUser = async (req, res) => {
  const user = await User.findById(req.params.id)

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  user.status = 'active'
  await user.save()

  res.status(200).json({
    success: true,
    message: 'User activated'
  })
}

export const deactivateUser = async (req, res) => {
  const user = await User.findById(req.params.id)

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  user.status = 'inactive'
  await user.save()

  res.status(200).json({
    success: true,
    message: 'User deactivated'
  })
}

