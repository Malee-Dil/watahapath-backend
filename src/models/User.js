import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      minlength: 6,
      select: false, // never return password by default in queries
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin', 'producer', 'customer'],
      default: 'customer',
      required: true,
    },
    // Producers need admin approval before they can list products.
    // Customers and admins are auto-approved on creation.
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'active', 'inactive'],
      default: function () {
        return this.role === 'producer' ? 'pending' : 'active'
      },
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    googleId: {
    type: String,
    default: null,
    },

    provider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    // Track when a producer was approved, useful for analytics later
    approvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

// Hash password before saving — only runs if password field was modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next()
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// Instance method to compare plaintext password against the stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password)
}

// Strip password and __v from any JSON response automatically
userSchema.methods.toJSON = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.__v
  return obj
}

const User = mongoose.model('User', userSchema)

export default User
