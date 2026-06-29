import jwt from 'jsonwebtoken'

/**
 * Generates a JWT containing the user's id and role.
 * Same token format is used by web (localStorage) and mobile
 * (SecureStore/Keychain) — the backend doesn't care which client
 * is calling, only that the token is valid.
 */
const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  )
}

export default generateToken
